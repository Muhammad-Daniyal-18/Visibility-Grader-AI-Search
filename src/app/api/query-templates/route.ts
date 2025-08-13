import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../lib/db';
import { QueryTemplatesResponse, QueryTemplateResponse } from '../../../../types';

// GET /api/query-templates - Get query templates (optionally filtered by platform)
export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const platform = url.searchParams.get('platform');
    const includeInactive = url.searchParams.get('includeInactive') === 'true';
    
    let templates;
    if (includeInactive) {
      templates = await db.getAllQueryTemplates();
      if (platform) {
        templates = templates.filter(t => t.platform === platform);
      }
    } else {
      templates = await db.getQueryTemplates(platform || undefined);
    }
    
    // Sort by platform, then by order
    const sortedTemplates = templates.sort((a, b) => {
      if (a.platform !== b.platform) {
        return a.platform.localeCompare(b.platform);
      }
      return a.order - b.order;
    });

    const response: QueryTemplatesResponse = {
      success: true,
      data: sortedTemplates
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching query templates:', error);
    
    const response: QueryTemplatesResponse = {
      success: false,
      error: 'Failed to fetch query templates'
    };

    return NextResponse.json(response, { status: 500 });
  }
}

// POST /api/query-templates - Create a new query template
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    if (!body.platform || !body.type || !body.title || !body.template) {
      const response: QueryTemplateResponse = {
        success: false,
        error: 'Missing required fields: platform, type, title, and template'
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Validate platform
    const validPlatforms = ['chatgpt', 'perplexity', 'grok'];
    if (!validPlatforms.includes(body.platform)) {
      const response: QueryTemplateResponse = {
        success: false,
        error: 'Invalid platform. Must be one of: ' + validPlatforms.join(', ')
      };
      return NextResponse.json(response, { status: 400 });
    }

    const template = await db.createQueryTemplate({
      platform: body.platform,
      type: body.type,
      title: body.title,
      template: body.template,
      isActive: body.isActive !== false, // Default to true
      order: body.order || 0
    });

    const response: QueryTemplateResponse = {
      success: true,
      data: template,
      message: 'Query template created successfully'
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error('Error creating query template:', error);
    
    const response: QueryTemplateResponse = {
      success: false,
      error: 'Failed to create query template'
    };

    return NextResponse.json(response, { status: 500 });
  }
}