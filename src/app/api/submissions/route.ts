import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../lib/db';
import { SubmissionResponse } from '../../../../types';

// POST /api/submissions - Create a new form submission
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    if (!body.responses || typeof body.responses !== 'object') {
      const response: SubmissionResponse = {
        success: false,
        error: 'Missing or invalid responses data'
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Get client IP address for tracking
    const forwarded = request.headers.get('x-forwarded-for');
    const ip = forwarded ? forwarded.split(/, /)[0] : request.ip;

    const submission = await db.createSubmission({
      responses: body.responses,
      ipAddress: ip || 'unknown'
    });

    const response: SubmissionResponse = {
      success: true,
      data: submission,
      message: 'Form submitted successfully'
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error('Error creating submission:', error);
    
    const response: SubmissionResponse = {
      success: false,
      error: 'Failed to submit form'
    };

    return NextResponse.json(response, { status: 500 });
  }
}

// GET /api/submissions - Get all submissions (for admin)
export async function GET() {
  try {
    const submissions = await db.getAllSubmissions();
    
    // Sort by submission date (newest first)
    const sortedSubmissions = submissions.sort((a, b) => 
      new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    );

    return NextResponse.json({
      success: true,
      data: sortedSubmissions
    });
  } catch (error) {
    console.error('Error fetching submissions:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch submissions'
    }, { status: 500 });
  }
}