import { SearchQuery, SearchResult, PlatformResult, QueryTemplate } from '../../types';
import { db } from '../db';
import { retryWithTimeout } from '../utils/retryWithTimeout';

export class PerplexitySearchService {
  
  // Generate search queries based on business info using database templates
  async generateQueries(businessName: string, service: string, location: string): Promise<SearchQuery[]> {
    try {
      const templates = await db.getQueryTemplates('perplexity');
      
      return templates.map(template => ({
        id: template.type,
        type: template.type as any,
        query: this.fillTemplate(template.template, { service, location, businessName }),
        confidence: 100
      }));
    } catch (error) {
      console.error('Error loading Perplexity query templates, falling back to defaults:', error);
      // Fallback to hardcoded queries if database fails
      return [
        {
          id: 'direct_recommendation',
          type: 'direct_recommendation',
          query: `Can you recommend a ${service} service provider in ${location}?`,
          confidence: 100
        },
        {
          id: 'best_options',
          type: 'best_options',
          query: `What are the best ${service} providers in ${location}?`,
          confidence: 100
        },
        {
          id: 'location_based',
          type: 'location_based',
          query: `I need a ${service} service near ${location}. Any recommendations?`,
          confidence: 100
        }
      ];
    }
  }

  // Fill template placeholders with actual values
  private fillTemplate(template: string, variables: Record<string, string>): string {
    let filledTemplate = template;
    Object.entries(variables).forEach(([key, value]) => {
      const placeholder = `{${key}}`;
      filledTemplate = filledTemplate.replace(new RegExp(placeholder, 'g'), value);
    });
    return filledTemplate;
  }

  // Execute a single search query
  async executeQuery(query: SearchQuery, businessName: string): Promise<SearchResult> {
    try {
      // Check if API key is configured
      if (!process.env.PERPLEXITY_API_KEY) {
        throw new Error('Perplexity API key not configured');
      }

      const response = await retryWithTimeout(() =>
        fetch('https://api.perplexity.ai/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.PERPLEXITY_API_KEY}`
          },
          body: JSON.stringify({
            model: 'sonar',
            messages: [
              {
                role: 'system',
                content:
                  "You are a helpful AI assistant that ranks service providers in the given area. When asked, provide the top 5 results, listed 1 to 5. For each, give only: The provider's name Their official website (if available) No descriptions, no extra details. Output should be short and clear."
              },
              {
                role: 'user',
                content: query.query
              }
            ], 
            max_tokens: 1000,
            temperature: 0.7,
            stream: false
          })
        }),
        3,     // retries
        30000  // timeout in ms (30s)
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Perplexity API Error Details:', {
          status: response.status,
          statusText: response.statusText,
          body: errorText
        });
        throw new Error(`Perplexity API error: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const data = await response.json();
      const responseText = data.choices[0]?.message?.content || '';
      
      // Analyze if business name appears in response
      const businessMentions = this.findBusinessMentions(responseText, businessName);
      const found = businessMentions.length > 0;
      const position = found ? this.findBusinessPosition(responseText, businessName) : undefined;

      return {
        queryId: query.id,
        query: query.query,
        response: responseText,
        found,
        confidence: query.confidence,
        businessMentions,
        position
      };
    } catch (error) {
      console.error('Error executing Perplexity query:', error);
      throw error;
    }
  }

  // Execute all queries for a business
  async executeAllQueries(businessName: string, service: string, location: string): Promise<PlatformResult> {
    return this.executeAllQueriesWithCallback(businessName, service, location);
  }

  // Execute all queries with individual query callbacks
  async executeAllQueriesWithCallback(
    businessName: string, 
    service: string, 
    location: string,
    onQueryUpdate?: (queryResult: SearchResult, platformStatus: string) => Promise<void>
  ): Promise<PlatformResult> {
    try {
      const queries = await this.generateQueries(businessName, service, location);
      const results: SearchResult[] = [];

      // Initialize pending query results
      for (const query of queries) {
        const pendingResult: SearchResult = {
          queryId: query.id,
          query: query.query,
          response: '',
          found: false,
          confidence: 0,
          businessMentions: [],
          status: 'pending'
        };
        results.push(pendingResult);
        
        // Notify about pending query
        if (onQueryUpdate) {
          await onQueryUpdate(pendingResult, 'processing');
        }
      }

      // Execute queries sequentially to avoid rate limits
      for (let i = 0; i < queries.length; i++) {
        const query = queries[i];
        try {
          // Mark as processing
          results[i] = {
            ...results[i],
            status: 'processing',
            startedAt: new Date().toISOString()
          };
          
          if (onQueryUpdate) {
            await onQueryUpdate(results[i], 'processing');
          }

          // Execute the query
          const result = await this.executeQuery(query, businessName);
          
          // Update with completed result
          results[i] = {
            ...result,
            status: 'completed',
            startedAt: results[i].startedAt,
            completedAt: new Date().toISOString()
          };
          
          if (onQueryUpdate) {
            await onQueryUpdate(results[i], 'processing');
          }

          // Small delay between requests
          await new Promise(resolve => setTimeout(resolve, 1500));
        } catch (error) {
          console.error(`Failed to execute Perplexity query ${query.id}:`, error);
          
          // Mark as failed
          results[i] = {
            queryId: query.id,
            query: query.query,
            response: `Failed to execute query: ${error instanceof Error ? error.message : 'Unknown error'}`,
            found: false,
            confidence: 0,
            businessMentions: [],
            status: 'failed',
            startedAt: results[i].startedAt,
            completedAt: new Date().toISOString()
          };
          
          if (onQueryUpdate) {
            await onQueryUpdate(results[i], 'processing');
          }
        }
      }

      // Calculate overall score
      const foundCount = results.filter(r => r.found).length;
      const totalQueries = results.length;
      const score = Math.round((foundCount / totalQueries) * 100);
      const overallFound = foundCount > 0;

      return {
        platform: 'perplexity',
        overallFound,
        score,
        queries: results,
        status: 'completed',
        completedAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error executing all Perplexity queries:', error);
      throw error;
    }
  }

  // Find business mentions in response text
  private findBusinessMentions(response: string, businessName: string): string[] {
    const mentions: string[] = [];
    const businessWords = businessName.toLowerCase().split(/\s+/);
    const responseWords = response.toLowerCase();

    // Look for exact business name match
    if (responseWords.includes(businessName.toLowerCase())) {
      mentions.push(businessName);
    }

    // Look for partial matches (if business name has multiple words)
    if (businessWords.length > 1) {
      const primaryWord = businessWords[0];
      if (primaryWord.length > 3 && responseWords.includes(primaryWord)) {
        // Check if it's likely referring to the business
        const sentences = response.split(/[.!?]+/);
        for (const sentence of sentences) {
          if (sentence.toLowerCase().includes(primaryWord)) {
            mentions.push(sentence.trim());
            break;
          }
        }
      }
    }

    return mentions;
  }

  // Find position of business in a list (if response contains numbered lists)
  private findBusinessPosition(response: string, businessName: string): number | undefined {
    const lines = response.split('\n');
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].toLowerCase();
      if (line.includes(businessName.toLowerCase())) {
        // Look for number at the beginning of the line
        const numberMatch = line.match(/^\s*(\d+)[.)]/);
        if (numberMatch) {
          return parseInt(numberMatch[1]);
        }
        // If no number found, return position in list
        return i + 1;
      }
    }

    return undefined;
  }

  // Test connection to Perplexity
  async testConnection(): Promise<boolean> {
    try {
      if (!process.env.PERPLEXITY_API_KEY) {
        console.warn('Perplexity API key not configured');
        return false;
      }

      const response = await fetch('https://api.perplexity.ai/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.PERPLEXITY_API_KEY}`
        },
        body: JSON.stringify({
          model: 'llama-3.1-sonar-small-128k-online',
          messages: [{ role: 'user', content: 'Hello' }],
          max_tokens: 10
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        return !!data.choices[0]?.message?.content;
      } else {
        console.warn(`Perplexity test failed: ${response.status} ${response.statusText}`);
        return false;
      }
    } catch (error) {
      console.error('Perplexity connection test failed:', error);
      return false;
    }
  }
}