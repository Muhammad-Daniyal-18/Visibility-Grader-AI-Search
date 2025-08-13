import fs from 'fs';
import path from 'path';
import { Question, FormSubmission, VisibilityReport, QueryTemplate } from '../../types';

// Local JSON database implementation
export class LocalDatabase {
  private questionsPath: string;
  private submissionsPath: string;
  private reportsPath: string;
  private queryTemplatesPath: string;

  constructor(dataPath: string = './data') {
    this.questionsPath = path.join(dataPath, 'questions.json');
    this.submissionsPath = path.join(dataPath, 'submissions.json');
    this.reportsPath = path.join(dataPath, 'reports.json');
    this.queryTemplatesPath = path.join(dataPath, 'query-templates.json');
  }

  // Question operations
  async getQuestions(): Promise<Question[]> {
    try {
      const data = await fs.promises.readFile(this.questionsPath, 'utf-8');
      const questions: Question[] = JSON.parse(data);
      return questions.filter(q => q.isActive).sort((a, b) => a.order - b.order);
    } catch (error) {
      console.error('Error reading questions:', error);
      return [];
    }
  }

  async getAllQuestions(): Promise<Question[]> {
    try {
      const data = await fs.promises.readFile(this.questionsPath, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Error reading all questions:', error);
      return [];
    }
  }

  async getQuestionById(id: string): Promise<Question | null> {
    try {
      const questions = await this.getAllQuestions();
      return questions.find(q => q.id === id) || null;
    } catch (error) {
      console.error('Error getting question by ID:', error);
      return null;
    }
  }

  async createQuestion(question: Omit<Question, 'id' | 'createdAt' | 'updatedAt'>): Promise<Question> {
    try {
      const questions = await this.getAllQuestions();
      const now = new Date().toISOString();
      const newQuestion: Question = {
        ...question,
        id: this.generateId(),
        createdAt: now,
        updatedAt: now,
      };
      
      questions.push(newQuestion);
      await this.saveQuestions(questions);
      return newQuestion;
    } catch (error) {
      console.error('Error creating question:', error);
      throw error;
    }
  }

  async updateQuestion(id: string, updates: Partial<Omit<Question, 'id' | 'createdAt'>>): Promise<Question | null> {
    try {
      const questions = await this.getAllQuestions();
      const index = questions.findIndex(q => q.id === id);
      
      if (index === -1) {
        return null;
      }

      questions[index] = {
        ...questions[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      await this.saveQuestions(questions);
      return questions[index];
    } catch (error) {
      console.error('Error updating question:', error);
      throw error;
    }
  }

  async deleteQuestion(id: string): Promise<boolean> {
    try {
      const questions = await this.getAllQuestions();
      const filteredQuestions = questions.filter(q => q.id !== id);
      
      if (filteredQuestions.length === questions.length) {
        return false; // Question not found
      }

      await this.saveQuestions(filteredQuestions);
      return true;
    } catch (error) {
      console.error('Error deleting question:', error);
      throw error;
    }
  }

  // Form submission operations
  async createSubmission(submission: Omit<FormSubmission, 'id' | 'submittedAt'>): Promise<FormSubmission> {
    try {
      const submissions = await this.getAllSubmissions();
      const newSubmission: FormSubmission = {
        ...submission,
        id: this.generateId(),
        submittedAt: new Date().toISOString(),
      };

      submissions.push(newSubmission);
      await this.saveSubmissions(submissions);
      return newSubmission;
    } catch (error) {
      console.error('Error creating submission:', error);
      throw error;
    }
  }

  async getAllSubmissions(): Promise<FormSubmission[]> {
    try {
      const data = await fs.promises.readFile(this.submissionsPath, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Error reading submissions:', error);
      return [];
    }
  }

  // Visibility report operations
  async createReport(report: Omit<VisibilityReport, 'id' | 'generatedAt'>): Promise<VisibilityReport> {
    try {
      const reports = await this.getAllReports();
      const newReport: VisibilityReport = {
        ...report,
        id: this.generateId(),
        generatedAt: new Date().toISOString(),
      };

      reports.push(newReport);
      await this.saveReports(reports);
      return newReport;
    } catch (error) {
      console.error('Error creating report:', error);
      throw error;
    }
  }

  async getReportById(id: string): Promise<VisibilityReport | null> {
    try {
      const reports = await this.getAllReports();
      return reports.find(r => r.id === id) || null;
    } catch (error) {
      console.error('Error getting report by ID:', error);
      return null;
    }
  }

  async updateReport(id: string, updates: Partial<Omit<VisibilityReport, 'id' | 'generatedAt'>>): Promise<VisibilityReport | null> {
    try {
      const reports = await this.getAllReports();
      const index = reports.findIndex(r => r.id === id);
      
      if (index === -1) {
        return null;
      }

      reports[index] = {
        ...reports[index],
        ...updates,
      };

      await this.saveReports(reports);
      return reports[index];
    } catch (error) {
      console.error('Error updating report:', error);
      throw error;
    }
  }

  async getAllReports(): Promise<VisibilityReport[]> {
    try {
      const data = await fs.promises.readFile(this.reportsPath, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Error reading reports:', error);
      return [];
    }
  }

  // Query template operations
  async getQueryTemplates(platform?: string): Promise<QueryTemplate[]> {
    try {
      const data = await fs.promises.readFile(this.queryTemplatesPath, 'utf-8');
      const templates: QueryTemplate[] = JSON.parse(data);
      
      if (platform) {
        return templates.filter(t => t.platform === platform && t.isActive).sort((a, b) => a.order - b.order);
      }
      
      return templates.filter(t => t.isActive).sort((a, b) => a.order - b.order);
    } catch (error) {
      console.error('Error reading query templates:', error);
      return [];
    }
  }

  async getAllQueryTemplates(): Promise<QueryTemplate[]> {
    try {
      const data = await fs.promises.readFile(this.queryTemplatesPath, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Error reading all query templates:', error);
      return [];
    }
  }

  async getQueryTemplateById(id: string): Promise<QueryTemplate | null> {
    try {
      const templates = await this.getAllQueryTemplates();
      return templates.find(t => t.id === id) || null;
    } catch (error) {
      console.error('Error getting query template by ID:', error);
      return null;
    }
  }

  async createQueryTemplate(template: Omit<QueryTemplate, 'id' | 'createdAt' | 'updatedAt'>): Promise<QueryTemplate> {
    try {
      const templates = await this.getAllQueryTemplates();
      const now = new Date().toISOString();
      const newTemplate: QueryTemplate = {
        ...template,
        id: this.generateId(),
        createdAt: now,
        updatedAt: now,
      };
      
      templates.push(newTemplate);
      await this.saveQueryTemplates(templates);
      return newTemplate;
    } catch (error) {
      console.error('Error creating query template:', error);
      throw error;
    }
  }

  async updateQueryTemplate(id: string, updates: Partial<Omit<QueryTemplate, 'id' | 'createdAt'>>): Promise<QueryTemplate | null> {
    try {
      const templates = await this.getAllQueryTemplates();
      const index = templates.findIndex(t => t.id === id);
      
      if (index === -1) {
        return null;
      }

      templates[index] = {
        ...templates[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      await this.saveQueryTemplates(templates);
      return templates[index];
    } catch (error) {
      console.error('Error updating query template:', error);
      throw error;
    }
  }

  async deleteQueryTemplate(id: string): Promise<boolean> {
    try {
      const templates = await this.getAllQueryTemplates();
      const filteredTemplates = templates.filter(t => t.id !== id);
      
      if (filteredTemplates.length === templates.length) {
        return false; // Template not found
      }

      await this.saveQueryTemplates(filteredTemplates);
      return true;
    } catch (error) {
      console.error('Error deleting query template:', error);
      throw error;
    }
  }

  // Private helper methods
  private async saveQuestions(questions: Question[]): Promise<void> {
    await fs.promises.writeFile(this.questionsPath, JSON.stringify(questions, null, 2));
  }

  private async saveSubmissions(submissions: FormSubmission[]): Promise<void> {
    await fs.promises.writeFile(this.submissionsPath, JSON.stringify(submissions, null, 2));
  }

  private async saveReports(reports: VisibilityReport[]): Promise<void> {
    await fs.promises.writeFile(this.reportsPath, JSON.stringify(reports, null, 2));
  }

  private async saveQueryTemplates(templates: QueryTemplate[]): Promise<void> {
    await fs.promises.writeFile(this.queryTemplatesPath, JSON.stringify(templates, null, 2));
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}