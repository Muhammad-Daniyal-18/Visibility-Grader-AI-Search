import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../../lib/db';
import { QuestionsResponse } from '../../../../../types';

// GET /api/questions/admin - Get all questions (including inactive) for admin interface
export async function GET() {
  try {
    const questions = await db.getAllQuestions();
    
    // Sort by order, then by creation date
    const sortedQuestions = questions.sort((a, b) => {
      if (a.order !== b.order) {
        return a.order - b.order;
      }
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });

    const response: QuestionsResponse = {
      success: true,
      data: sortedQuestions
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching admin questions:', error);
    
    const response: QuestionsResponse = {
      success: false,
      error: 'Failed to fetch questions'
    };

    return NextResponse.json(response, { status: 500 });
  }
}