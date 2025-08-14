import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useMultimodalAnalysisStore } from '../multimodalAnalysisStore';
import type { AnalysisFile } from '../multimodalAnalysisStore';

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

describe('MultimodalAnalysisStore', () => {
  beforeEach(() => {
    // Clear all mocks
    vi.clearAllMocks();
    
    // Reset store state
    useMultimodalAnalysisStore.getState().clearAll();
  });

  describe('initial state', () => {
    it('has correct initial state', () => {
      const store = useMultimodalAnalysisStore.getState();
      
      expect(store.currentAnalysisId).toBe(null);
      expect(store.uploadedFiles).toEqual([]);
      expect(store.selectedFiles).toEqual([]);
      expect(store.contextInfo).toEqual({});
      expect(store.isAnalyzing).toBe(false);
      expect(store.analysisProgress).toEqual([]);
      expect(store.currentResult).toBe(null);
      expect(store.analysisHistory).toEqual([]);
      expect(store.isSubmitting).toBe(false);
      expect(store.error).toBe(null);
    });
  });

  describe('setCurrentAnalysisId', () => {
    it('sets the current analysis ID', () => {
      const store = useMultimodalAnalysisStore.getState();
      
      store.setCurrentAnalysisId('analysis-123');
      
      expect(useMultimodalAnalysisStore.getState().currentAnalysisId).toBe('analysis-123');
    });

    it('clears the current analysis ID when null', () => {
      const store = useMultimodalAnalysisStore.getState();
      
      store.setCurrentAnalysisId('analysis-123');
      store.setCurrentAnalysisId(null);
      
      expect(useMultimodalAnalysisStore.getState().currentAnalysisId).toBe(null);
    });
  });

  describe('file management', () => {
    const mockFile: AnalysisFile = {
      id: 'file-1',
      name: 'test.jpg',
      type: 'photo',
      url: 'https://example.com/test.jpg',
      size: 1024,
      uploadedAt: '2023-01-01T00:00:00Z',
    };

    describe('addUploadedFile', () => {
      it('adds a file to uploaded files list', () => {
        const store = useMultimodalAnalysisStore.getState();
        
        store.addUploadedFile(mockFile);
        
        expect(useMultimodalAnalysisStore.getState().uploadedFiles).toContain(mockFile);
      });

      it('allows multiple files to be added', () => {
        const store = useMultimodalAnalysisStore.getState();
        const mockFile2: AnalysisFile = { ...mockFile, id: 'file-2', name: 'test2.jpg' };
        
        store.addUploadedFile(mockFile);
        store.addUploadedFile(mockFile2);
        
        const { uploadedFiles } = useMultimodalAnalysisStore.getState();
        expect(uploadedFiles).toHaveLength(2);
        expect(uploadedFiles).toContain(mockFile);
        expect(uploadedFiles).toContain(mockFile2);
      });
    });

    describe('removeUploadedFile', () => {
      beforeEach(() => {
        const store = useMultimodalAnalysisStore.getState();
        store.addUploadedFile(mockFile);
        store.setSelectedFiles(['file-1']);
      });

      it('removes file from uploaded files list', () => {
        const store = useMultimodalAnalysisStore.getState();
        
        store.removeUploadedFile('file-1');
        
        expect(useMultimodalAnalysisStore.getState().uploadedFiles).not.toContain(mockFile);
      });

      it('removes file from selected files list', () => {
        const store = useMultimodalAnalysisStore.getState();
        
        store.removeUploadedFile('file-1');
        
        expect(useMultimodalAnalysisStore.getState().selectedFiles).not.toContain('file-1');
      });

      it('does nothing if file ID does not exist', () => {
        const store = useMultimodalAnalysisStore.getState();
        const initialFiles = [...useMultimodalAnalysisStore.getState().uploadedFiles];
        
        store.removeUploadedFile('nonexistent-file');
        
        expect(useMultimodalAnalysisStore.getState().uploadedFiles).toEqual(initialFiles);
      });
    });

    describe('clearUploadedFiles', () => {
      beforeEach(() => {
        const store = useMultimodalAnalysisStore.getState();
        store.addUploadedFile(mockFile);
        store.setSelectedFiles(['file-1']);
      });

      it('clears all uploaded files', () => {
        const store = useMultimodalAnalysisStore.getState();
        
        store.clearUploadedFiles();
        
        expect(useMultimodalAnalysisStore.getState().uploadedFiles).toEqual([]);
      });

      it('clears selected files', () => {
        const store = useMultimodalAnalysisStore.getState();
        
        store.clearUploadedFiles();
        
        expect(useMultimodalAnalysisStore.getState().selectedFiles).toEqual([]);
      });
    });

    describe('setSelectedFiles', () => {
      it('sets selected file IDs', () => {
        const store = useMultimodalAnalysisStore.getState();
        
        store.setSelectedFiles(['file-1', 'file-2']);
        
        expect(useMultimodalAnalysisStore.getState().selectedFiles).toEqual(['file-1', 'file-2']);
      });

      it('replaces previous selections', () => {
        const store = useMultimodalAnalysisStore.getState();
        
        store.setSelectedFiles(['file-1']);
        store.setSelectedFiles(['file-2', 'file-3']);
        
        expect(useMultimodalAnalysisStore.getState().selectedFiles).toEqual(['file-2', 'file-3']);
      });
    });
  });

  describe('context info management', () => {
    describe('updateContextInfo', () => {
      it('updates context information', () => {
        const store = useMultimodalAnalysisStore.getState();
        const contextInfo = {
          childAge: '5',
          childGender: 'male',
        };
        
        store.updateContextInfo(contextInfo);
        
        expect(useMultimodalAnalysisStore.getState().contextInfo).toEqual(contextInfo);
      });

      it('merges with existing context info', () => {
        const store = useMultimodalAnalysisStore.getState();
        
        store.updateContextInfo({ childAge: '5' });
        store.updateContextInfo({ childGender: 'male' });
        
        expect(useMultimodalAnalysisStore.getState().contextInfo).toEqual({
          childAge: '5',
          childGender: 'male',
        });
      });

      it('overwrites existing values', () => {
        const store = useMultimodalAnalysisStore.getState();
        
        store.updateContextInfo({ childAge: '5' });
        store.updateContextInfo({ childAge: '6' });
        
        expect(useMultimodalAnalysisStore.getState().contextInfo.childAge).toBe('6');
      });
    });

    describe('clearContextInfo', () => {
      it('clears all context information', () => {
        const store = useMultimodalAnalysisStore.getState();
        
        store.updateContextInfo({ childAge: '5', childGender: 'male' });
        store.clearContextInfo();
        
        expect(useMultimodalAnalysisStore.getState().contextInfo).toEqual({});
      });
    });
  });

  describe('analysis state management', () => {
    describe('setAnalyzing', () => {
      it('sets analyzing state', () => {
        const store = useMultimodalAnalysisStore.getState();
        
        store.setAnalyzing(true);
        
        expect(useMultimodalAnalysisStore.getState().isAnalyzing).toBe(true);
      });
    });

    describe('updateAnalysisProgress', () => {
      it('updates analysis progress', () => {
        const store = useMultimodalAnalysisStore.getState();
        const progress = [
          {
            step: 'upload',
            status: 'completed' as const,
            message: 'Files uploaded',
            progress: 100,
          },
          {
            step: 'analysis',
            status: 'in_progress' as const,
            message: 'Analyzing data',
            progress: 50,
          },
        ];
        
        store.updateAnalysisProgress(progress);
        
        expect(useMultimodalAnalysisStore.getState().analysisProgress).toEqual(progress);
      });
    });

    describe('setSubmitting', () => {
      it('sets submitting state', () => {
        const store = useMultimodalAnalysisStore.getState();
        
        store.setSubmitting(true);
        
        expect(useMultimodalAnalysisStore.getState().isSubmitting).toBe(true);
      });
    });

    describe('setError', () => {
      it('sets error message', () => {
        const store = useMultimodalAnalysisStore.getState();
        const error = 'Something went wrong';
        
        store.setError(error);
        
        expect(useMultimodalAnalysisStore.getState().error).toBe(error);
      });

      it('clears error when null', () => {
        const store = useMultimodalAnalysisStore.getState();
        
        store.setError('Error');
        store.setError(null);
        
        expect(useMultimodalAnalysisStore.getState().error).toBe(null);
      });
    });
  });

  describe('results management', () => {
    const mockResult = {
      id: 'analysis-123',
      status: 'completed' as const,
      submittedAt: '2023-01-01T00:00:00Z',
      completedAt: '2023-01-01T00:05:00Z',
      result: {
        confidence: 85,
        overallAssessment: 'Test assessment',
        behaviorAnalysis: {
          socialInteraction: { score: 80, observations: [], keyMoments: [] },
          communication: { score: 75, observations: [], keyMoments: [] },
          restrictedBehaviors: { score: 70, observations: [], keyMoments: [] },
        },
        dsmCriteria: [],
        recommendations: [],
        nextSteps: [],
      },
    };

    describe('setCurrentResult', () => {
      it('sets current result', () => {
        const store = useMultimodalAnalysisStore.getState();
        
        store.setCurrentResult(mockResult);
        
        expect(useMultimodalAnalysisStore.getState().currentResult).toEqual(mockResult);
      });
    });

    describe('addToHistory', () => {
      it('adds result to history', () => {
        const store = useMultimodalAnalysisStore.getState();
        
        store.addToHistory(mockResult);
        
        expect(useMultimodalAnalysisStore.getState().analysisHistory).toContain(mockResult);
      });

      it('allows multiple results in history', () => {
        const store = useMultimodalAnalysisStore.getState();
        const mockResult2 = { ...mockResult, id: 'analysis-456' };
        
        store.addToHistory(mockResult);
        store.addToHistory(mockResult2);
        
        const { analysisHistory } = useMultimodalAnalysisStore.getState();
        expect(analysisHistory).toHaveLength(2);
        expect(analysisHistory).toContain(mockResult);
        expect(analysisHistory).toContain(mockResult2);
      });
    });
  });

  describe('reset and clear operations', () => {
    const setupStore = () => {
      const store = useMultimodalAnalysisStore.getState();
      const mockFile: AnalysisFile = {
        id: 'file-1',
        name: 'test.jpg',
        type: 'photo',
        url: 'https://example.com/test.jpg',
        size: 1024,
        uploadedAt: '2023-01-01T00:00:00Z',
      };
      
      store.setCurrentAnalysisId('analysis-123');
      store.addUploadedFile(mockFile);
      store.updateContextInfo({ childAge: '5' });
      store.setAnalyzing(true);
      store.setSubmitting(true);
      store.setError('Test error');
      
      return store;
    };

    describe('resetCurrentSession', () => {
      it('resets current session data but keeps history', () => {
        const store = setupStore();
        const mockResult = {
          id: 'analysis-123',
          status: 'completed' as const,
          submittedAt: '2023-01-01T00:00:00Z',
          completedAt: '2023-01-01T00:05:00Z',
          result: {
            confidence: 85,
            overallAssessment: 'Test',
            behaviorAnalysis: {
              socialInteraction: { score: 80, observations: [], keyMoments: [] },
              communication: { score: 75, observations: [], keyMoments: [] },
              restrictedBehaviors: { score: 70, observations: [], keyMoments: [] },
            },
            dsmCriteria: [],
            recommendations: [],
            nextSteps: [],
          },
        };
        store.addToHistory(mockResult);
        
        store.resetCurrentSession();
        
        const state = useMultimodalAnalysisStore.getState();
        expect(state.currentAnalysisId).toBe(null);
        expect(state.uploadedFiles).toEqual([]);
        expect(state.selectedFiles).toEqual([]);
        expect(state.contextInfo).toEqual({});
        expect(state.isAnalyzing).toBe(false);
        expect(state.analysisProgress).toEqual([]);
        expect(state.currentResult).toBe(null);
        expect(state.isSubmitting).toBe(false);
        expect(state.error).toBe(null);
        
        // History should be preserved
        expect(state.analysisHistory).toContain(mockResult);
      });
    });

    describe('clearAll', () => {
      it('clears all store data including history', () => {
        const store = setupStore();
        const mockResult = {
          id: 'analysis-123',
          status: 'completed' as const,
          submittedAt: '2023-01-01T00:00:00Z',
          completedAt: '2023-01-01T00:05:00Z',
          result: {
            confidence: 85,
            overallAssessment: 'Test',
            behaviorAnalysis: {
              socialInteraction: { score: 80, observations: [], keyMoments: [] },
              communication: { score: 75, observations: [], keyMoments: [] },
              restrictedBehaviors: { score: 70, observations: [], keyMoments: [] },
            },
            dsmCriteria: [],
            recommendations: [],
            nextSteps: [],
          },
        };
        store.addToHistory(mockResult);
        
        store.clearAll();
        
        const state = useMultimodalAnalysisStore.getState();
        expect(state.currentAnalysisId).toBe(null);
        expect(state.uploadedFiles).toEqual([]);
        expect(state.selectedFiles).toEqual([]);
        expect(state.contextInfo).toEqual({});
        expect(state.isAnalyzing).toBe(false);
        expect(state.analysisProgress).toEqual([]);
        expect(state.currentResult).toBe(null);
        expect(state.analysisHistory).toEqual([]);
        expect(state.isSubmitting).toBe(false);
        expect(state.error).toBe(null);
      });
    });
  });
});