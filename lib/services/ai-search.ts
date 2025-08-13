import { PlatformResult, VisibilityReport, SearchResult } from '../../types';
import { OpenAISearchService } from './openai';
import { PerplexitySearchService } from './perplexity';
import { GrokSearchService } from './grok';

export class AISearchService {
  private openaiService: OpenAISearchService;
  private perplexityService: PerplexitySearchService;
  private grokService: GrokSearchService;

  constructor() {
    this.openaiService = new OpenAISearchService();
    this.perplexityService = new PerplexitySearchService();
    this.grokService = new GrokSearchService();
  }

  // Execute searches across all available AI platforms
  async executeAllPlatforms(businessName: string, service: string, location: string): Promise<PlatformResult[]> {
    const results: PlatformResult[] = [];
    const platforms = this.getAvailablePlatforms();

    // Execute searches in parallel for better performance
    const platformPromises = platforms.map(async (platform) => {
      try {
        switch (platform) {
          case 'chatgpt':
            return await this.openaiService.executeAllQueries(businessName, service, location);
          case 'perplexity':
            return await this.perplexityService.executeAllQueries(businessName, service, location);
          case 'grok':
            return await this.grokService.executeAllQueries(businessName, service, location);
          default:
            throw new Error(`Unknown platform: ${platform}`);
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error(`Error executing ${platform} queries:`, errorMessage);
        
        // Log specific error types for debugging
        if (errorMessage.includes('API key not configured')) {
          console.warn(`⚠️  ${platform.toUpperCase()} API key not configured. Skipping this platform.`);
        } else if (errorMessage.includes('403')) {
          console.warn(`⚠️  ${platform.toUpperCase()} API authentication failed. Check your API key.`);
        } else if (errorMessage.includes('400')) {
          console.warn(`⚠️  ${platform.toUpperCase()} API request format issue. Check API documentation.`);
        }
        
        // Return error result for this platform
        return {
          platform: platform as any,
          overallFound: false,
          score: 0,
          queries: [{
            queryId: 'error',
            query: 'Platform unavailable',
            response: `${platform.toUpperCase()} analysis failed: ${errorMessage}`,
            found: false,
            confidence: 0,
            businessMentions: []
          }]
        };
      }
    });

    // Wait for all platforms to complete
    const platformResults = await Promise.allSettled(platformPromises);
    
    // Process results
    platformResults.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        results.push(result.value);
      } else {
        const platform = platforms[index];
        console.error(`Platform ${platform} failed:`, result.reason);
        // Add failed platform result
        results.push({
          platform: platform as any,
          overallFound: false,
          score: 0,
          queries: [{
            queryId: 'error',
            query: 'Platform failed',
            response: `Platform ${platform} failed to execute: ${result.reason}`,
            found: false,
            confidence: 0,
            businessMentions: []
          }]
        });
      }
    });

    return results;
  }

  // Execute searches with real-time updates
  async executeAllPlatformsWithUpdates(
    businessName: string, 
    service: string, 
    location: string,
    onPlatformComplete?: (result: PlatformResult) => Promise<void>,
    onQueryUpdate?: (platform: string, queryResult: SearchResult) => Promise<void>
  ): Promise<PlatformResult[]> {
    const platforms = this.getAvailablePlatforms();
    const results: PlatformResult[] = [];

    // Execute each platform sequentially to get real-time updates
    for (const platform of platforms) {
      try {
        let platformResult: PlatformResult;
        
        // Create query update callback for this platform
        const queryUpdateCallback = onQueryUpdate ? 
          async (queryResult: SearchResult, platformStatus: string) => {
            await onQueryUpdate(platform, queryResult);
          } : undefined;
        
        switch (platform) {
          case 'chatgpt':
            platformResult = await this.openaiService.executeAllQueriesWithCallback(
              businessName, service, location, queryUpdateCallback
            );
            break;
          case 'perplexity':
            platformResult = await this.perplexityService.executeAllQueriesWithCallback(
              businessName, service, location, queryUpdateCallback
            );
            break;
          case 'grok':
            platformResult = await this.grokService.executeAllQueriesWithCallback(
              businessName, service, location, queryUpdateCallback
            );
            break;
          default:
            throw new Error(`Unknown platform: ${platform}`);
        }

        results.push(platformResult);
        
        // Call the callback with the completed platform result
        if (onPlatformComplete) {
          await onPlatformComplete(platformResult);
        }
        
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error(`Error executing ${platform} queries:`, errorMessage);
        
        // Log specific error types for debugging
        if (errorMessage.includes('API key not configured')) {
          console.warn(`⚠️  ${platform.toUpperCase()} API key not configured. Skipping this platform.`);
        } else if (errorMessage.includes('403')) {
          console.warn(`⚠️  ${platform.toUpperCase()} API authentication failed. Check your API key.`);
        } else if (errorMessage.includes('400')) {
          console.warn(`⚠️  ${platform.toUpperCase()} API request format issue. Check API documentation.`);
        }
        
        // Create error result for this platform
        const errorResult: PlatformResult = {
          platform: platform as any,
          overallFound: false,
          score: 0,
          queries: [{
            queryId: 'error',
            query: 'Platform unavailable',
            response: `${platform.toUpperCase()} analysis failed: ${errorMessage}`,
            found: false,
            confidence: 0,
            businessMentions: [],
            status: 'failed'
          }],
          status: 'failed'
        };

        results.push(errorResult);
        
        // Call the callback with the error result
        if (onPlatformComplete) {
          await onPlatformComplete(errorResult);
        }
      }
    }

    return results;
  }

  // Calculate overall score across all platforms
  calculateOverallScore(platformResults: PlatformResult[]): number {
    if (platformResults.length === 0) return 0;

    // Weight platforms differently if needed
    const platformWeights: Record<string, number> = {
      chatgpt: 1.0,
      perplexity: 1.0,
      grok: 1.0
    };

    let totalWeightedScore = 0;
    let totalWeight = 0;

    platformResults.forEach(result => {
      const weight = platformWeights[result.platform] || 1.0;
      totalWeightedScore += result.score * weight;
      totalWeight += weight;
    });

    return totalWeight > 0 ? Math.round(totalWeightedScore / totalWeight) : 0;
  }

  // Get list of available platforms based on API key configuration
  getAvailablePlatforms(): string[] {
    const platforms: string[] = [];

    if (process.env.OPENAI_API_KEY) {
      platforms.push('chatgpt');
    }



    if (process.env.PERPLEXITY_API_KEY) {
      platforms.push('perplexity');
    }

    if (process.env.GROK_API_KEY) {
      platforms.push('grok');
    }

    // Always include at least ChatGPT if no platforms are configured (for development)
    if (platforms.length === 0) {
      platforms.push('chatgpt');
    }

    return platforms;
  }

  // Test connections to all platforms
  async testAllConnections(): Promise<Record<string, boolean>> {
    const results: Record<string, boolean> = {};
    
    const tests = [
      { platform: 'chatgpt', service: this.openaiService },
      { platform: 'perplexity', service: this.perplexityService },
      { platform: 'grok', service: this.grokService }
    ];

    for (const { platform, service } of tests) {
      try {
        results[platform] = await service.testConnection();
      } catch (error) {
        console.error(`${platform} connection test failed:`, error);
        results[platform] = false;
      }
    }

    return results;
  }

  // Get platform status information
  getPlatformStatus(): Record<string, { configured: boolean; available: boolean }> {
    return {
      chatgpt: {
        configured: !!process.env.OPENAI_API_KEY,
        available: true
      },
      perplexity: {
        configured: !!process.env.PERPLEXITY_API_KEY,
        available: true
      },
      grok: {
        configured: !!process.env.GROK_API_KEY,
        available: true
      }
    };
  }
}