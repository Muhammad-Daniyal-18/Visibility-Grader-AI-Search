// Question types
export interface Question {
  id: string;
  type: 'dropdown' | 'text' | 'email' | 'url';
  label: string;
  placeholder?: string;
  helpText?: string;
  required: boolean;
  options?: string[]; // For dropdown questions
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Form submission types
export interface FormSubmission {
  id: string;
  responses: Record<string, string>; // questionId -> answer
  submittedAt: string;
  ipAddress?: string;
}

// API response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface QuestionsResponse extends ApiResponse<Question[]> {}
export interface QuestionResponse extends ApiResponse<Question> {}
export interface SubmissionResponse extends ApiResponse<FormSubmission> {}

// Database configuration
export interface DatabaseConfig {
  type: 'local' | 'dynamodb';
  localConfig?: {
    dataPath: string;
  };
  dynamoConfig?: {
    region: string;
    tableName: string;
  };
}

// AI Search types
export interface SearchQuery {
  id: string;
  type: 'direct_recommendation' | 'best_options' | 'location_based' | 'top_rated' | 'local_search';
  query: string;
  confidence: number;
}

export interface SearchResult {
  queryId: string;
  query: string;
  response: string;
  found: boolean;
  confidence: number;
  businessMentions: string[];
  position?: number; // Position in list if found
  status?: 'pending' | 'processing' | 'completed' | 'failed'; // Query execution status
  startedAt?: string; // When query processing started
  completedAt?: string; // When query processing completed
}

export interface PlatformResult {
  platform: 'chatgpt' | 'perplexity' | 'grok';
  overallFound: boolean;
  score: number; // 0-100
  queries: SearchResult[];
  status?: 'pending' | 'processing' | 'completed' | 'failed'; // Platform execution status
  startedAt?: string; // When platform processing started
  completedAt?: string; // When platform processing completed
}

export interface VisibilityReport {
  id: string;
  businessName: string;
  service: string;
  location: string;
  website: string;
  email: string;
  overallScore: number; // 0-100
  status: 'processing' | 'completed' | 'failed';
  platforms: PlatformResult[];
  generatedAt: string;
  completedAt?: string;
}

export interface VisibilityReportResponse extends ApiResponse<VisibilityReport> {}

// Query Template types for admin management
export interface QueryTemplate {
  id: string;
  platform: 'chatgpt' | 'perplexity' | 'grok';
  type: string; // e.g., 'direct_recommendation', 'best_options', etc.
  title: string; // Display name for admin interface
  template: string; // Query template with placeholders like {service}, {location}
  isActive: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface QueryTemplateResponse extends ApiResponse<QueryTemplate> {}
export interface QueryTemplatesResponse extends ApiResponse<QueryTemplate[]> {}