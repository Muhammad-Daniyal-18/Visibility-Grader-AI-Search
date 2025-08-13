import { Question, FormSubmission, VisibilityReport, QueryTemplate, DatabaseConfig } from '../../types';
import { LocalDatabase } from './local';

// Database interface that can be implemented by different database types
export interface Database {
  // Question operations
  getQuestions(): Promise<Question[]>;
  getAllQuestions(): Promise<Question[]>;
  getQuestionById(id: string): Promise<Question | null>;
  createQuestion(question: Omit<Question, 'id' | 'createdAt' | 'updatedAt'>): Promise<Question>;
  updateQuestion(id: string, updates: Partial<Omit<Question, 'id' | 'createdAt'>>): Promise<Question | null>;
  deleteQuestion(id: string): Promise<boolean>;

  // Submission operations
  createSubmission(submission: Omit<FormSubmission, 'id' | 'submittedAt'>): Promise<FormSubmission>;
  getAllSubmissions(): Promise<FormSubmission[]>;

  // Report operations
  createReport(report: Omit<VisibilityReport, 'id' | 'generatedAt'>): Promise<VisibilityReport>;
  getReportById(id: string): Promise<VisibilityReport | null>;
  updateReport(id: string, updates: Partial<Omit<VisibilityReport, 'id' | 'generatedAt'>>): Promise<VisibilityReport | null>;
  getAllReports(): Promise<VisibilityReport[]>;

  // Query template operations
  getQueryTemplates(platform?: string): Promise<QueryTemplate[]>;
  getAllQueryTemplates(): Promise<QueryTemplate[]>;
  getQueryTemplateById(id: string): Promise<QueryTemplate | null>;
  createQueryTemplate(template: Omit<QueryTemplate, 'id' | 'createdAt' | 'updatedAt'>): Promise<QueryTemplate>;
  updateQueryTemplate(id: string, updates: Partial<Omit<QueryTemplate, 'id' | 'createdAt'>>): Promise<QueryTemplate | null>;
  deleteQueryTemplate(id: string): Promise<boolean>;
}

// DynamoDB implementation (placeholder for future implementation)
export class DynamoDatabase implements Database {
  constructor(private config: DatabaseConfig['dynamoConfig']) {
    // TODO: Initialize DynamoDB client
  }

  async getQuestions(): Promise<Question[]> {
    // TODO: Implement DynamoDB query
    throw new Error('DynamoDB implementation not yet available');
  }

  async getAllQuestions(): Promise<Question[]> {
    // TODO: Implement DynamoDB scan
    throw new Error('DynamoDB implementation not yet available');
  }

  async getQuestionById(id: string): Promise<Question | null> {
    // TODO: Implement DynamoDB get item
    throw new Error('DynamoDB implementation not yet available');
  }

  async createQuestion(question: Omit<Question, 'id' | 'createdAt' | 'updatedAt'>): Promise<Question> {
    // TODO: Implement DynamoDB put item
    throw new Error('DynamoDB implementation not yet available');
  }

  async updateQuestion(id: string, updates: Partial<Omit<Question, 'id' | 'createdAt'>>): Promise<Question | null> {
    // TODO: Implement DynamoDB update item
    throw new Error('DynamoDB implementation not yet available');
  }

  async deleteQuestion(id: string): Promise<boolean> {
    // TODO: Implement DynamoDB delete item
    throw new Error('DynamoDB implementation not yet available');
  }

  async createSubmission(submission: Omit<FormSubmission, 'id' | 'submittedAt'>): Promise<FormSubmission> {
    // TODO: Implement DynamoDB put item
    throw new Error('DynamoDB implementation not yet available');
  }

  async getAllSubmissions(): Promise<FormSubmission[]> {
    // TODO: Implement DynamoDB scan
    throw new Error('DynamoDB implementation not yet available');
  }

  async createReport(report: Omit<VisibilityReport, 'id' | 'generatedAt'>): Promise<VisibilityReport> {
    // TODO: Implement DynamoDB put item
    throw new Error('DynamoDB implementation not yet available');
  }

  async getReportById(id: string): Promise<VisibilityReport | null> {
    // TODO: Implement DynamoDB get item
    throw new Error('DynamoDB implementation not yet available');
  }

  async updateReport(id: string, updates: Partial<Omit<VisibilityReport, 'id' | 'generatedAt'>>): Promise<VisibilityReport | null> {
    // TODO: Implement DynamoDB update item
    throw new Error('DynamoDB implementation not yet available');
  }

  async getAllReports(): Promise<VisibilityReport[]> {
    // TODO: Implement DynamoDB scan
    throw new Error('DynamoDB implementation not yet available');
  }

  async getQueryTemplates(platform?: string): Promise<QueryTemplate[]> {
    // TODO: Implement DynamoDB query/scan
    throw new Error('DynamoDB implementation not yet available');
  }

  async getAllQueryTemplates(): Promise<QueryTemplate[]> {
    // TODO: Implement DynamoDB scan
    throw new Error('DynamoDB implementation not yet available');
  }

  async getQueryTemplateById(id: string): Promise<QueryTemplate | null> {
    // TODO: Implement DynamoDB get item
    throw new Error('DynamoDB implementation not yet available');
  }

  async createQueryTemplate(template: Omit<QueryTemplate, 'id' | 'createdAt' | 'updatedAt'>): Promise<QueryTemplate> {
    // TODO: Implement DynamoDB put item
    throw new Error('DynamoDB implementation not yet available');
  }

  async updateQueryTemplate(id: string, updates: Partial<Omit<QueryTemplate, 'id' | 'createdAt'>>): Promise<QueryTemplate | null> {
    // TODO: Implement DynamoDB update item
    throw new Error('DynamoDB implementation not yet available');
  }

  async deleteQueryTemplate(id: string): Promise<boolean> {
    // TODO: Implement DynamoDB delete item
    throw new Error('DynamoDB implementation not yet available');
  }
}

// Database factory
export function createDatabase(config: DatabaseConfig): Database {
  switch (config.type) {
    case 'local':
      return new LocalDatabase(config.localConfig?.dataPath);
    case 'dynamodb':
      return new DynamoDatabase(config.dynamoConfig);
    default:
      throw new Error(`Unsupported database type: ${(config as any).type}`);
  }
}

// Default database instance
const defaultConfig: DatabaseConfig = {
  type: 'local',
  localConfig: {
    dataPath: './data'
  }
};

export const db = createDatabase(defaultConfig);