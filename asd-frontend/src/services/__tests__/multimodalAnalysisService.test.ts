import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MultimodalAnalysisService } from '../multimodalAnalysisService';
import type { MultimodalAnalysisRequest } from '../multimodalAnalysisService';

// Mock fetch
global.fetch = vi.fn();

describe('MultimodalAnalysisService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('submitAnalysis', () => {
    it('successfully submits analysis request', async () => {
      const mockRequest: MultimodalAnalysisRequest = {
        fileIds: ['file-1', 'file-2'],
        contextInfo: {
          childAge: '5',
          childGender: 'male',
          observationContext: 'home',
          behaviorConcerns: 'social interaction',
        },
      };

      const mockResponse = {
        analysisId: 'analysis-123',
        status: 'submitted',
        estimatedCompletionTime: '2023-01-01T00:05:00Z',
      };

      (global.fetch as any).mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue(mockResponse),
      });

      const result = await MultimodalAnalysisService.submitAnalysis(mockRequest);

      expect(result).toEqual(mockResponse);
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/v1/multimodal-analysis',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(mockRequest),
        })
      );
    });

    it('validates file IDs are provided', async () => {
      const invalidRequest: MultimodalAnalysisRequest = {
        fileIds: [],
        contextInfo: {},
      };

      await expect(MultimodalAnalysisService.submitAnalysis(invalidRequest))
        .rejects
        .toThrow('At least one file ID is required');
    });

    it('validates file ID format', async () => {
      const invalidRequest: MultimodalAnalysisRequest = {
        fileIds: ['', 'valid-id'],
        contextInfo: {},
      };

      await expect(MultimodalAnalysisService.submitAnalysis(invalidRequest))
        .rejects
        .toThrow('Invalid file ID format');
    });

    it('handles submission errors', async () => {
      const mockRequest: MultimodalAnalysisRequest = {
        fileIds: ['file-1'],
        contextInfo: {},
      };

      (global.fetch as any).mockResolvedValue({
        ok: false,
        status: 400,
        text: vi.fn().mockResolvedValue('Invalid request'),
      });

      await expect(MultimodalAnalysisService.submitAnalysis(mockRequest))
        .rejects
        .toThrow('Analysis submission failed: Invalid request');
    });

    it('handles network errors', async () => {
      const mockRequest: MultimodalAnalysisRequest = {
        fileIds: ['file-1'],
        contextInfo: {},
      };

      (global.fetch as any).mockRejectedValue(new Error('Network error'));

      await expect(MultimodalAnalysisService.submitAnalysis(mockRequest))
        .rejects
        .toThrow('Analysis submission failed: Network error');
    });
  });

  describe('getAnalysisResult', () => {
    it('successfully retrieves analysis result', async () => {
      const mockResult = {
        id: 'analysis-123',
        status: 'completed',
        submittedAt: '2023-01-01T00:00:00Z',
        completedAt: '2023-01-01T00:05:00Z',
        result: {
          confidence: 85,
          overallAssessment: 'Analysis shows typical development patterns',
          behaviorAnalysis: {
            socialInteraction: {
              score: 80,
              observations: ['Good eye contact', 'Responds to name'],
              keyMoments: [
                { timestamp: 30, description: 'Child makes eye contact', significance: 'high' as const },
              ],
            },
            communication: {
              score: 75,
              observations: ['Uses gestures', 'Limited verbal communication'],
              keyMoments: [],
            },
            restrictedBehaviors: {
              score: 70,
              observations: ['Some repetitive movements'],
              keyMoments: [],
            },
          },
          dsmCriteria: [
            { criterion: 'Social Communication', score: 80, confidence: 85 },
            { criterion: 'Restricted Behaviors', score: 70, confidence: 80 },
          ],
          recommendations: ['Continue monitoring social development'],
          nextSteps: ['Follow up with specialist'],
        },
      };

      (global.fetch as any).mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue(mockResult),
      });

      const result = await MultimodalAnalysisService.getAnalysisResult('analysis-123');

      expect(result).toEqual(mockResult);
      expect(global.fetch).toHaveBeenCalledWith('/api/v1/multimodal-analysis/analysis-123');
    });

    it('handles not found error', async () => {
      (global.fetch as any).mockResolvedValue({
        ok: false,
        status: 404,
        text: vi.fn().mockResolvedValue('Analysis not found'),
      });

      await expect(MultimodalAnalysisService.getAnalysisResult('analysis-123'))
        .rejects
        .toThrow('Failed to get analysis result: Analysis not found');
    });

    it('validates analysis ID format', async () => {
      await expect(MultimodalAnalysisService.getAnalysisResult(''))
        .rejects
        .toThrow('Invalid analysis ID');
    });
  });

  describe('getAnalysisStatus', () => {
    it('successfully retrieves analysis status', async () => {
      const mockStatus = {
        analysisId: 'analysis-123',
        status: 'processing',
        progress: 60,
        message: 'Processing video data',
        estimatedTimeRemaining: 120,
        currentStep: 'video_analysis',
      };

      (global.fetch as any).mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue(mockStatus),
      });

      const result = await MultimodalAnalysisService.getAnalysisStatus('analysis-123');

      expect(result).toEqual(mockStatus);
      expect(global.fetch).toHaveBeenCalledWith('/api/v1/multimodal-analysis/analysis-123/status');
    });

    it('handles status check errors', async () => {
      (global.fetch as any).mockResolvedValue({
        ok: false,
        status: 500,
        text: vi.fn().mockResolvedValue('Server error'),
      });

      await expect(MultimodalAnalysisService.getAnalysisStatus('analysis-123'))
        .rejects
        .toThrow('Failed to get analysis status: Server error');
    });
  });

  describe('cancelAnalysis', () => {
    it('successfully cancels analysis', async () => {
      (global.fetch as any).mockResolvedValue({
        ok: true,
      });

      await MultimodalAnalysisService.cancelAnalysis('analysis-123');

      expect(global.fetch).toHaveBeenCalledWith(
        '/api/v1/multimodal-analysis/analysis-123/cancel',
        { method: 'POST' }
      );
    });

    it('handles cancellation errors', async () => {
      (global.fetch as any).mockResolvedValue({
        ok: false,
        status: 400,
        text: vi.fn().mockResolvedValue('Cannot cancel completed analysis'),
      });

      await expect(MultimodalAnalysisService.cancelAnalysis('analysis-123'))
        .rejects
        .toThrow('Failed to cancel analysis: Cannot cancel completed analysis');
    });
  });

  describe('validation methods', () => {
    describe('validateAnalysisRequest', () => {
      it('passes validation for valid request', () => {
        const validRequest: MultimodalAnalysisRequest = {
          fileIds: ['file-1', 'file-2'],
          contextInfo: {
            childAge: '5',
            childGender: 'male',
          },
        };

        expect(() => MultimodalAnalysisService.validateAnalysisRequest(validRequest)).not.toThrow();
      });

      it('throws for empty file IDs', () => {
        const invalidRequest: MultimodalAnalysisRequest = {
          fileIds: [],
          contextInfo: {},
        };

        expect(() => MultimodalAnalysisService.validateAnalysisRequest(invalidRequest))
          .toThrow('At least one file ID is required');
      });

      it('throws for invalid file ID format', () => {
        const invalidRequest: MultimodalAnalysisRequest = {
          fileIds: ['', 'valid-id'],
          contextInfo: {},
        };

        expect(() => MultimodalAnalysisService.validateAnalysisRequest(invalidRequest))
          .toThrow('Invalid file ID format');
      });

      it('throws for invalid child age format', () => {
        const invalidRequest: MultimodalAnalysisRequest = {
          fileIds: ['file-1'],
          contextInfo: {
            childAge: 'invalid',
          },
        };

        expect(() => MultimodalAnalysisService.validateAnalysisRequest(invalidRequest))
          .toThrow('Invalid child age format');
      });

      it('throws for invalid child gender', () => {
        const invalidRequest: MultimodalAnalysisRequest = {
          fileIds: ['file-1'],
          contextInfo: {
            childGender: 'invalid' as any,
          },
        };

        expect(() => MultimodalAnalysisService.validateAnalysisRequest(invalidRequest))
          .toThrow('Invalid child gender');
      });
    });

    describe('validateContextInfo', () => {
      it('passes validation for valid context info', () => {
        const validContext = {
          childAge: '5',
          childGender: 'male' as const,
          observationContext: 'home',
          behaviorConcerns: 'social interaction',
        };

        expect(() => MultimodalAnalysisService.validateContextInfo(validContext)).not.toThrow();
      });

      it('handles empty context info', () => {
        expect(() => MultimodalAnalysisService.validateContextInfo({})).not.toThrow();
      });

      it('throws for text that is too long', () => {
        const invalidContext = {
          behaviorConcerns: 'x'.repeat(1001),
        };

        expect(() => MultimodalAnalysisService.validateContextInfo(invalidContext))
          .toThrow('Text field exceeds maximum length');
      });
    });

    describe('isValidFileId', () => {
      it('validates correct file ID format', () => {
        expect(MultimodalAnalysisService.isValidFileId('file-123')).toBe(true);
        expect(MultimodalAnalysisService.isValidFileId('file_abc_456')).toBe(true);
        expect(MultimodalAnalysisService.isValidFileId('FILE-123')).toBe(true);
      });

      it('rejects invalid file ID format', () => {
        expect(MultimodalAnalysisService.isValidFileId('')).toBe(false);
        expect(MultimodalAnalysisService.isValidFileId('a')).toBe(false);
        expect(MultimodalAnalysisService.isValidFileId('file with spaces')).toBe(false);
        expect(MultimodalAnalysisService.isValidFileId('file@123')).toBe(false);
      });
    });

    describe('isValidAnalysisId', () => {
      it('validates correct analysis ID format', () => {
        expect(MultimodalAnalysisService.isValidAnalysisId('analysis-123')).toBe(true);
        expect(MultimodalAnalysisService.isValidAnalysisId('ANALYSIS_456')).toBe(true);
        expect(MultimodalAnalysisService.isValidAnalysisId('123-abc-456')).toBe(true);
      });

      it('rejects invalid analysis ID format', () => {
        expect(MultimodalAnalysisService.isValidAnalysisId('')).toBe(false);
        expect(MultimodalAnalysisService.isValidAnalysisId('a')).toBe(false);
        expect(MultimodalAnalysisService.isValidAnalysisId('analysis with spaces')).toBe(false);
        expect(MultimodalAnalysisService.isValidAnalysisId('analysis@123')).toBe(false);
      });
    });
  });

  describe('error handling', () => {
    it('provides meaningful error messages for different status codes', async () => {
      const testCases = [
        { status: 400, expected: 'Bad request' },
        { status: 401, expected: 'Unauthorized' },
        { status: 403, expected: 'Forbidden' },
        { status: 404, expected: 'Not found' },
        { status: 500, expected: 'Internal server error' },
      ];

      for (const testCase of testCases) {
        (global.fetch as any).mockResolvedValue({
          ok: false,
          status: testCase.status,
          text: vi.fn().mockResolvedValue(testCase.expected),
        });

        await expect(MultimodalAnalysisService.getAnalysisResult('analysis-123'))
          .rejects
          .toThrow(`Failed to get analysis result: ${testCase.expected}`);
      }
    });

    it('handles JSON parsing errors', async () => {
      (global.fetch as any).mockResolvedValue({
        ok: true,
        json: vi.fn().mockRejectedValue(new Error('Invalid JSON')),
      });

      await expect(MultimodalAnalysisService.getAnalysisResult('analysis-123'))
        .rejects
        .toThrow('Failed to parse response');
    });
  });
});