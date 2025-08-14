import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';
import type { 
  MultimodalAnalysisRequest, 
  MultimodalAnalysisResponse, 
  MultimodalAnalysisResult 
} from '@/services/multimodalAnalysisService';

interface AnalysisFile {
  id: string;
  name: string;
  type: 'photo' | 'video' | 'audio';
  url: string;
  size: number;
  uploadedAt: string;
}

interface AnalysisProgress {
  step: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  message: string;
  progress: number;
  estimatedTimeRemaining?: number;
}

interface MultimodalAnalysisState {
  // Current analysis session
  currentAnalysisId: string | null;
  
  // File management
  uploadedFiles: AnalysisFile[];
  selectedFiles: string[];
  
  // Context information
  contextInfo: {
    childAge?: string;
    childGender?: string;
    observationContext?: string;
    behaviorConcerns?: string;
    previousAssessments?: string;
    additionalNotes?: string;
  };
  
  // Analysis state
  isAnalyzing: boolean;
  analysisProgress: AnalysisProgress[];
  
  // Results
  currentResult: MultimodalAnalysisResult | null;
  analysisHistory: MultimodalAnalysisResult[];
  
  // UI state
  isSubmitting: boolean;
  error: string | null;
  
  // Actions
  setCurrentAnalysisId: (id: string | null) => void;
  addUploadedFile: (file: AnalysisFile) => void;
  removeUploadedFile: (fileId: string) => void;
  clearUploadedFiles: () => void;
  setSelectedFiles: (fileIds: string[]) => void;
  updateContextInfo: (info: Partial<MultimodalAnalysisState['contextInfo']>) => void;
  clearContextInfo: () => void;
  setAnalyzing: (isAnalyzing: boolean) => void;
  updateAnalysisProgress: (progress: AnalysisProgress[]) => void;
  setCurrentResult: (result: MultimodalAnalysisResult) => void;
  addToHistory: (result: MultimodalAnalysisResult) => void;
  setSubmitting: (isSubmitting: boolean) => void;
  setError: (error: string | null) => void;
  resetCurrentSession: () => void;
  clearAll: () => void;
}

const useMultimodalAnalysisStore = create<MultimodalAnalysisState>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state
        currentAnalysisId: null,
        uploadedFiles: [],
        selectedFiles: [],
        contextInfo: {},
        isAnalyzing: false,
        analysisProgress: [],
        currentResult: null,
        analysisHistory: [],
        isSubmitting: false,
        error: null,

        // Actions
        setCurrentAnalysisId: (id) => {
          set({ currentAnalysisId: id }, false, 'setCurrentAnalysisId');
        },

        addUploadedFile: (file) => {
          set(
            (state) => ({
              uploadedFiles: [...state.uploadedFiles, file],
            }),
            false,
            'addUploadedFile'
          );
        },

        removeUploadedFile: (fileId) => {
          set(
            (state) => ({
              uploadedFiles: state.uploadedFiles.filter((f) => f.id !== fileId),
              selectedFiles: state.selectedFiles.filter((id) => id !== fileId),
            }),
            false,
            'removeUploadedFile'
          );
        },

        clearUploadedFiles: () => {
          set(
            { uploadedFiles: [], selectedFiles: [] },
            false,
            'clearUploadedFiles'
          );
        },

        setSelectedFiles: (fileIds) => {
          set({ selectedFiles: fileIds }, false, 'setSelectedFiles');
        },

        updateContextInfo: (info) => {
          set(
            (state) => ({
              contextInfo: { ...state.contextInfo, ...info },
            }),
            false,
            'updateContextInfo'
          );
        },

        clearContextInfo: () => {
          set({ contextInfo: {} }, false, 'clearContextInfo');
        },

        setAnalyzing: (isAnalyzing) => {
          set({ isAnalyzing }, false, 'setAnalyzing');
        },

        updateAnalysisProgress: (progress) => {
          set({ analysisProgress: progress }, false, 'updateAnalysisProgress');
        },

        setCurrentResult: (result) => {
          set({ currentResult: result }, false, 'setCurrentResult');
        },

        addToHistory: (result) => {
          set(
            (state) => ({
              analysisHistory: [...state.analysisHistory, result],
            }),
            false,
            'addToHistory'
          );
        },

        setSubmitting: (isSubmitting) => {
          set({ isSubmitting }, false, 'setSubmitting');
        },

        setError: (error) => {
          set({ error }, false, 'setError');
        },

        resetCurrentSession: () => {
          set(
            {
              currentAnalysisId: null,
              uploadedFiles: [],
              selectedFiles: [],
              contextInfo: {},
              isAnalyzing: false,
              analysisProgress: [],
              currentResult: null,
              isSubmitting: false,
              error: null,
            },
            false,
            'resetCurrentSession'
          );
        },

        clearAll: () => {
          set(
            {
              currentAnalysisId: null,
              uploadedFiles: [],
              selectedFiles: [],
              contextInfo: {},
              isAnalyzing: false,
              analysisProgress: [],
              currentResult: null,
              analysisHistory: [],
              isSubmitting: false,
              error: null,
            },
            false,
            'clearAll'
          );
        },
      }),
      {
        name: 'multimodal-analysis-store',
        // Only persist necessary data, exclude sensitive information
        partialize: (state) => ({
          analysisHistory: state.analysisHistory,
          contextInfo: state.contextInfo,
        }),
        // Recovery options
        onRehydrateStorage: () => (state) => {
          if (state) {
            // Reset UI state after rehydration
            state.isAnalyzing = false;
            state.isSubmitting = false;
            state.error = null;
          }
        },
      }
    ),
    {
      name: 'multimodal-analysis-store',
      enabled: import.meta.env.DEV,
    }
  )
);

export { useMultimodalAnalysisStore };
export type { AnalysisFile, AnalysisProgress };