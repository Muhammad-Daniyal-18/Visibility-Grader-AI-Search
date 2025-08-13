import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../lib/db';
import { QuestionsResponse, QuestionResponse } from '../../../../types';

// GET /api/questions - Get all active questions
export async function GET() {
  try {
    const questions = await db.getQuestions();
    
    const response: QuestionsResponse = {
      success: true,
      data: questions
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching questions:', error);
    
    const response: QuestionsResponse = {
      success: false,
      error: 'Failed to fetch questions'
    };

    return NextResponse.json(response, { status: 500 });
  }
}

// POST /api/questions - Create a new question
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    if (!body.type || !body.label) {
      const response: QuestionResponse = {
        success: false,
        error: 'Missing required fields: type and label'
      };
      return NextResponse.json(response, { status: 400 });
    }

    const question = await db.createQuestion({
      type: body.type,
      label: body.label,
      placeholder: body.placeholder || '',
      helpText: body.helpText || '',
      required: body.required !== false, // Default to true
      options: body.options || undefined,
      order: body.order || 0,
      isActive: body.isActive !== false // Default to true
    });

    const response: QuestionResponse = {
      success: true,
      data: question,
      message: 'Question created successfully'
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error('Error creating question:', error);
    
    const response: QuestionResponse = {
      success: false,
      error: 'Failed to create question'
    };

    return NextResponse.json(response, { status: 500 });
  }
}