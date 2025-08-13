import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../../lib/db';
import { VisibilityReportResponse } from '../../../../../types';

// GET /api/reports/[id] - Get a specific report
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const report = await db.getReportById(id);
    
    if (!report) {
      const response: VisibilityReportResponse = {
        success: false,
        error: 'Report not found'
      };
      return NextResponse.json(response, { status: 404 });
    }

    const response: VisibilityReportResponse = {
      success: true,
      data: report
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching report:', error);
    
    const response: VisibilityReportResponse = {
      success: false,
      error: 'Failed to fetch report'
    };

    return NextResponse.json(response, { status: 500 });
  }
}