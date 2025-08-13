import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../../lib/db';
import { QuestionResponse } from '../../../../../types';

// GET /api/questions/[id] - Get a specific question
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const question = await db.getQuestionById(id);
    
    if (!question) {
      const response: QuestionResponse = {
        success: false,
        error: 'Question not found'
      };
      return NextResponse.json(response, { status: 404 });
    }

    const response: QuestionResponse = {
      success: true,
      data: question
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching question:', error);
    
    const response: QuestionResponse = {
      success: false,
      error: 'Failed to fetch question'
    };

    return NextResponse.json(response, { status: 500 });
  }
}

// PUT /api/questions/[id] - Update a question
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    const question = await db.updateQuestion(id, body);
    
    if (!question) {
      const response: QuestionResponse = {
        success: false,
        error: 'Question not found'
      };
      return NextResponse.json(response, { status: 404 });
    }

    const response: QuestionResponse = {
      success: true,
      data: question,
      message: 'Question updated successfully'
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error updating question:', error);
    
    const response: QuestionResponse = {
      success: false,
      error: 'Failed to update question'
    };

    return NextResponse.json(response, { status: 500 });
  }
}

// DELETE /api/questions/[id] - Delete a question
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const deleted = await db.deleteQuestion(id);
    
    if (!deleted) {
      const response: QuestionResponse = {
        success: false,
        error: 'Question not found'
      };
      return NextResponse.json(response, { status: 404 });
    }

    const response: QuestionResponse = {
      success: true,
      message: 'Question deleted successfully'
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error deleting question:', error);
    
    const response: QuestionResponse = {
      success: false,
      error: 'Failed to delete question'
    };

    return NextResponse.json(response, { status: 500 });
  }
}