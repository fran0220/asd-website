import type { ContextInfo } from '@/components/features/ContextInfoForm';

interface MultimodalAnalysisRequest {
  childProfileId: string;
  fileUrl: string;
  contextInfo?: ContextInfo;
}

interface MultimodalAnalysisResponse {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt: string;
  estimatedCompletionTime?: string;
}

interface MultimodalAnalysisResult {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  result?: {
    overallAssessment: string;
    dsmCriteria: Array<{
      criterion: string;
      score: number;
      evidence: string[];
      confidence: number;
    }>;
    behaviorAnalysis: {
      socialInteraction: {
        score: number;
        observations: string[];
        keyMoments: Array<{
          timestamp: number;
          description: string;
          significance: string;
        }>;
      };
      communication: {
        score: number;
        observations: string[];
        keyMoments: Array<{
          timestamp: number;
          description: string;
          significance: string;
        }>;
      };
      restrictedBehaviors: {
        score: number;
        observations: string[];
        keyMoments: Array<{
          timestamp: number;
          description: string;
          significance: string;
        }>;
      };
    };
    recommendations: string[];
    nextSteps: string[];
    confidence: number;
  };
  error?: string;
  createdAt: string;
  completedAt?: string;
}

class MultimodalAnalysisService {
  private static baseUrl = '/api/v1/functions/multimodal-analysis';

  static async submitAnalysis(request: MultimodalAnalysisRequest): Promise<MultimodalAnalysisResponse> {
    try {
      const response = await fetch(`${this.baseUrl}`, {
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
      console.error('Multimodal analysis service error:', error);
      throw error;
    }
  }

  static async getAnalysisResult(analysisId: string): Promise<MultimodalAnalysisResult> {
    try {
      const response = await fetch(`${this.baseUrl}/${analysisId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch analysis result: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return this.validateAnalysisResult(data);
    } catch (error) {
      console.error('Failed to fetch analysis result:', error);
      throw error;
    }
  }

  static async getAnalysisHistory(childProfileId?: string): Promise<MultimodalAnalysisResult[]> {
    try {
      const url = childProfileId ? 
        `${this.baseUrl}/history?childProfileId=${childProfileId}` : 
        `${this.baseUrl}/history`;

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

  private static validateAnalysisResponse(data: unknown): MultimodalAnalysisResponse {
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid analysis response format');
    }

    const response = data as Record<string, unknown>;
    const { id, status, createdAt } = response;

    if (typeof id !== 'string' || !id.trim()) {
      throw new Error('Invalid analysis ID in response');
    }

    if (!['pending', 'processing', 'completed', 'failed'].includes(status as string)) {
      throw new Error('Invalid status in analysis response');
    }

    if (typeof createdAt !== 'string' || !createdAt.trim()) {
      throw new Error('Invalid creation time in response');
    }

    return {
      id: id.trim(),
      status: status as MultimodalAnalysisResponse['status'],
      createdAt: createdAt.trim(),
      estimatedCompletionTime: typeof response.estimatedCompletionTime === 'string' 
        ? response.estimatedCompletionTime.trim() 
        : undefined
    };
  }

  private static validateAnalysisResult(data: unknown): MultimodalAnalysisResult {
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid analysis result format');
    }

    const result = data as Record<string, unknown>;
    const { id, status, createdAt } = result;

    if (typeof id !== 'string' || !id.trim()) {
      throw new Error('Invalid analysis ID in result');
    }

    if (!['pending', 'processing', 'completed', 'failed'].includes(status as string)) {
      throw new Error('Invalid status in analysis result');
    }

    if (typeof createdAt !== 'string' || !createdAt.trim()) {
      throw new Error('Invalid creation time in result');
    }

    return {
      id: id.trim(),
      status: status as MultimodalAnalysisResult['status'],
      result: result.result ? result.result as MultimodalAnalysisResult['result'] : undefined,
      error: typeof result.error === 'string' ? result.error : undefined,
      createdAt: createdAt.trim(),
      completedAt: typeof result.completedAt === 'string' ? result.completedAt.trim() : undefined
    };
  }

  static getEstimatedProcessingTime(fileSize: number): number {
    // Estimate processing time based on file size
    // Base time: 2 minutes, + 30 seconds per MB
    const baseMins = 2;
    const fileSizeMB = fileSize / (1024 * 1024);
    const additionalMins = Math.ceil(fileSizeMB * 0.5);
    return baseMins + additionalMins;
  }

  static formatAnalysisStatus(status: MultimodalAnalysisResult['status']): string {
    switch (status) {
      case 'pending':
        return '排队等待分析';
      case 'processing':
        return 'AI分析中';
      case 'completed':
        return '分析完成';
      case 'failed':
        return '分析失败';
      default:
        return '状态未知';
    }
  }

  static generateMockAnalysisId(): string {
    return `analysis_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

export { MultimodalAnalysisService };
export type { 
  MultimodalAnalysisRequest, 
  MultimodalAnalysisResponse, 
  MultimodalAnalysisResult 
};