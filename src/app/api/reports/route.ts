import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../lib/db';
import { AISearchService } from '../../../../lib/services/ai-search';
import { VisibilityReportResponse, PlatformResult, SearchResult } from '../../../../types';

// POST /api/reports - Generate a new visibility report
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    if (!body.businessName || !body.service || !body.location) {
      const response: VisibilityReportResponse = {
        success: false,
        error: 'Missing required fields: businessName, service, and location'
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Check if at least one AI platform is configured
    const aiService = new AISearchService();
    const availablePlatforms = aiService.getAvailablePlatforms();
    
    if (availablePlatforms.length === 0) {
      const response: VisibilityReportResponse = {
        success: false,
        error: 'No AI platforms configured. Please set up API keys for at least one platform.'
      };
      return NextResponse.json(response, { status: 500 });
    }

    // Create initial report with processing status
    const initialReport = await db.createReport({
      businessName: body.businessName,
      service: body.service,
      location: body.location,
      website: body.website || '',
      email: body.email || '',
      overallScore: 0,
      status: 'processing',
      platforms: []
    });

    // Return report ID immediately, process in background
    const response: VisibilityReportResponse = {
      success: true,
      data: initialReport,
      message: 'Report generation started'
    };

    // Start background processing
    processReportInBackground(initialReport.id, body);

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error('Error creating report:', error);
    
    const response: VisibilityReportResponse = {
      success: false,
      error: 'Failed to generate report'
    };

    return NextResponse.json(response, { status: 500 });
  }
}

// Background processing function with real-time updates
async function processReportInBackground(reportId: string, data: any) {
  try {
    const aiService = new AISearchService();
    const platformResults: PlatformResult[] = [];
    
    // Execute searches with real-time updates
    await aiService.executeAllPlatformsWithUpdates(
      data.businessName,
      data.service,
      data.location,
      // Callback function called when each platform completes
      async (completedPlatform: PlatformResult) => {
        platformResults.push(completedPlatform);
        
        // Calculate current overall score
        const currentScore = aiService.calculateOverallScore(platformResults);
        
        // Update report with partial results
        await db.updateReport(reportId, {
          overallScore: currentScore,
          platforms: platformResults,
          status: 'processing' // Still processing until all platforms complete
        });
        
        console.log(`Platform ${completedPlatform.platform} completed for report ${reportId}. Current score: ${currentScore}`);
      },
      // Callback function called when each individual query updates
      async (platform: string, queryResult: SearchResult) => {
        console.log(`Query ${queryResult.queryId} for ${platform} updated: ${queryResult.status}`);
        
        // Find or create platform in results
        let platformIndex = platformResults.findIndex(p => p.platform === platform);
        if (platformIndex === -1) {
          // Create new platform entry
          platformResults.push({
            platform: platform as any,
            overallFound: false,
            score: 0,
            queries: [],
            status: 'processing'
          });
          platformIndex = platformResults.length - 1;
        }
        
        // Update or add the query result
        const queryIndex = platformResults[platformIndex].queries.findIndex(q => q.queryId === queryResult.queryId);
        if (queryIndex === -1) {
          platformResults[platformIndex].queries.push(queryResult);
        } else {
          platformResults[platformIndex].queries[queryIndex] = queryResult;
        }
        
        // Recalculate this platform's score and overall found status
        const platformQueries = platformResults[platformIndex].queries;
        const foundCount = platformQueries.filter(q => q.found).length;
        const totalQueries = platformQueries.length;
        platformResults[platformIndex].score = totalQueries > 0 ? Math.round((foundCount / totalQueries) * 100) : 0;
        platformResults[platformIndex].overallFound = foundCount > 0;
        
        // Calculate current overall score
        const currentScore = aiService.calculateOverallScore(platformResults);
        
        // Update report with query-level results
        await db.updateReport(reportId, {
          overallScore: currentScore,
          platforms: platformResults,
          status: 'processing'
        });
      }
    );

    // Final update - mark as completed
    const finalScore = aiService.calculateOverallScore(platformResults);
    await db.updateReport(reportId, {
      overallScore: finalScore,
      status: 'completed',
      platforms: platformResults,
      completedAt: new Date().toISOString()
    });

    console.log(`Report ${reportId} completed with final score: ${finalScore} across ${platformResults.length} platforms`);
  } catch (error) {
    console.error(`Error processing report ${reportId}:`, error);
    
    // Mark report as failed
    await db.updateReport(reportId, {
      status: 'failed',
      completedAt: new Date().toISOString()
    });
  }
}

// GET /api/reports - Get all reports (for admin)
export async function GET() {
  try {
    const reports = await db.getAllReports();
    
    // Sort by generation date (newest first)
    const sortedReports = reports.sort((a, b) => 
      new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime()
    );

    return NextResponse.json({
      success: true,
      data: sortedReports
    });
  } catch (error) {
    console.error('Error fetching reports:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch reports'
    }, { status: 500 });
  }
}