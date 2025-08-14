import type { ScaleResponse } from '@/data/scales/types';

interface ScaleAnalysisRequest {
  scaleType: string;
  responses: ScaleResponse[];
}

interface ScaleAnalysisResponse {
  analysis: string;
  recommendations: string[];
  riskLevel: string;
  keyFindings?: string[];
  confidence?: number;
}

class ScaleAnalysisService {
  private static baseUrl = '/api/functions/scale-analysis';

  static async submitAnalysis(request: ScaleAnalysisRequest): Promise<ScaleAnalysisResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/analyses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request)
      });

      if (!response.ok) {
        throw new Error(`Analysis request failed: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return this.validateAnalysisResponse(data);
    } catch (error) {
      console.error('Scale analysis service error:', error);
      throw error;
    }
  }

  private static validateAnalysisResponse(data: any): ScaleAnalysisResponse {
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid analysis response format');
    }

    const { analysis, recommendations, riskLevel } = data;

    if (typeof analysis !== 'string' || !analysis.trim()) {
      throw new Error('Invalid analysis text in response');
    }

    if (!Array.isArray(recommendations) || recommendations.length === 0) {
      throw new Error('Invalid recommendations in response');
    }

    if (!['low', 'medium', 'high'].includes(riskLevel)) {
      throw new Error('Invalid risk level in response');
    }

    return {
      analysis: analysis.trim(),
      recommendations: recommendations.filter((rec: any) => 
        typeof rec === 'string' && rec.trim()
      ),
      riskLevel,
      keyFindings: Array.isArray(data.keyFindings) ? 
        data.keyFindings.filter((finding: any) => 
          typeof finding === 'string' && finding.trim()
        ) : undefined,
      confidence: typeof data.confidence === 'number' ? data.confidence : undefined
    };
  }

  static async getAnalysisHistory(userId?: string): Promise<ScaleAnalysisResponse[]> {
    try {
      const url = userId ? 
        `${this.baseUrl}/analyses/history?userId=${userId}` : 
        `${this.baseUrl}/analyses/history`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch analysis history: ${response.status}`);
      }

      const data = await response.json();
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('Failed to fetch analysis history:', error);
      return [];
    }
  }
}

export { ScaleAnalysisService };
export type { ScaleAnalysisRequest, ScaleAnalysisResponse };