import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../../lib/db';
import { QueryTemplateResponse } from '../../../../../types';

// GET /api/query-templates/[id] - Get a specific query template
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const template = await db.getQueryTemplateById(id);
    
    if (!template) {
      const response: QueryTemplateResponse = {
        success: false,
        error: 'Query template not found'
      };
      return NextResponse.json(response, { status: 404 });
    }

    const response: QueryTemplateResponse = {
      success: true,
      data: template
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching query template:', error);
    
    const response: QueryTemplateResponse = {
      success: false,
      error: 'Failed to fetch query template'
    };

    return NextResponse.json(response, { status: 500 });
  }
}

// PUT /api/query-templates/[id] - Update a query template
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    // Validate platform if provided
    if (body.platform) {
      const validPlatforms = ['chatgpt', 'perplexity', 'grok'];
      if (!validPlatforms.includes(body.platform)) {
        const response: QueryTemplateResponse = {
          success: false,
          error: 'Invalid platform. Must be one of: ' + validPlatforms.join(', ')
        };
        return NextResponse.json(response, { status: 400 });
      }
    }
    
    const template = await db.updateQueryTemplate(id, body);
    
    if (!template) {
      const response: QueryTemplateResponse = {
        success: false,
        error: 'Query template not found'
      };
      return NextResponse.json(response, { status: 404 });
    }

    const response: QueryTemplateResponse = {
      success: true,
      data: template,
      message: 'Query template updated successfully'
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error updating query template:', error);
    
    const response: QueryTemplateResponse = {
      success: false,
      error: 'Failed to update query template'
    };

    return NextResponse.json(response, { status: 500 });
  }
}

// DELETE /api/query-templates/[id] - Delete a query template
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const deleted = await db.deleteQueryTemplate(id);
    
    if (!deleted) {
      const response: QueryTemplateResponse = {
        success: false,
        error: 'Query template not found'
      };
      return NextResponse.json(response, { status: 404 });
    }

    const response: QueryTemplateResponse = {
      success: true,
      message: 'Query template deleted successfully'
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error deleting query template:', error);
    
    const response: QueryTemplateResponse = {
      success: false,
      error: 'Failed to delete query template'
    };

    return NextResponse.json(response, { status: 500 });
  }
}