import { Question, FormSubmission, ApiResponse, QuestionsResponse, QuestionResponse, SubmissionResponse } from '../../types';

// Base API client configuration
const API_BASE_URL = '/api';

// Generic API call function
async function apiCall<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    const data = await response.json();
    
    if (!response.ok) {
      return {
        success: false,
        error: data.error || `HTTP ${response.status}`,
      };
    }

    return data;
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Network error',
    };
  }
}

// Question API calls
export const questionApi = {
  // Get all active questions for the main form
  getQuestions: async (): Promise<QuestionsResponse> => {
    return apiCall<Question[]>('/questions');
  },

  // Get all questions (including inactive) for admin
  getAllQuestions: async (): Promise<QuestionsResponse> => {
    return apiCall<Question[]>('/questions/admin');
  },

  // Get a specific question by ID
  getQuestion: async (id: string): Promise<QuestionResponse> => {
    return apiCall<Question>(`/questions/${id}`);
  },

  // Create a new question
  createQuestion: async (question: Omit<Question, 'id' | 'createdAt' | 'updatedAt'>): Promise<QuestionResponse> => {
    return apiCall<Question>('/questions', {
      method: 'POST',
      body: JSON.stringify(question),
    });
  },

  // Update an existing question
  updateQuestion: async (id: string, updates: Partial<Omit<Question, 'id' | 'createdAt'>>): Promise<QuestionResponse> => {
    return apiCall<Question>(`/questions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  // Delete a question
  deleteQuestion: async (id: string): Promise<QuestionResponse> => {
    return apiCall<Question>(`/questions/${id}`, {
      method: 'DELETE',
    });
  },
};

// Submission API calls
export const submissionApi = {
  // Submit a form
  submitForm: async (responses: Record<string, string>): Promise<SubmissionResponse> => {
    return apiCall<FormSubmission>('/submissions', {
      method: 'POST',
      body: JSON.stringify({ responses }),
    });
  },

  // Get all submissions (for admin)
  getAllSubmissions: async (): Promise<ApiResponse<FormSubmission[]>> => {
    return apiCall<FormSubmission[]>('/submissions');
  },
};

// Export combined API client
export const api = {
  questions: questionApi,
  submissions: submissionApi,
};