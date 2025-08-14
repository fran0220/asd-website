import { create } from 'zustand';
import type { ScaleResult, ScaleResponse } from '@/data/scales/types';

interface ScaleAssessmentState {
  // Current assessment state
  currentScaleId: string | null;
  currentQuestionIndex: number;
  responses: Record<string, number>;
  
  // Results state
  currentResult: ScaleResult | null;
  assessmentHistory: ScaleResult[];
  
  // UI state
  isSubmitting: boolean;
  error: string | null;
  
  // Actions
  startAssessment: (scaleId: string) => void;
  setCurrentQuestion: (index: number) => void;
  setResponse: (questionId: string, value: number) => void;
  clearResponse: (questionId: string) => void;
  setResult: (result: ScaleResult) => void;
  addToHistory: (result: ScaleResult) => void;
  setSubmitting: (isSubmitting: boolean) => void;
  setError: (error: string | null) => void;
  resetAssessment: () => void;
  clearAll: () => void;
}

const useScaleAssessmentStore = create<ScaleAssessmentState>((set, get) => ({
  // Initial state
  currentScaleId: null,
  currentQuestionIndex: 0,
  responses: {},
  currentResult: null,
  assessmentHistory: [],
  isSubmitting: false,
  error: null,

  // Actions
  startAssessment: (scaleId: string) => {
    set({
      currentScaleId: scaleId,
      currentQuestionIndex: 0,
      responses: {},
      currentResult: null,
      error: null,
      isSubmitting: false
    });
  },

  setCurrentQuestion: (index: number) => {
    set({ currentQuestionIndex: index });
  },

  setResponse: (questionId: string, value: number) => {
    set(state => ({
      responses: {
        ...state.responses,
        [questionId]: value
      }
    }));
  },

  clearResponse: (questionId: string) => {
    set(state => {
      const newResponses = { ...state.responses };
      delete newResponses[questionId];
      return { responses: newResponses };
    });
  },

  setResult: (result: ScaleResult) => {
    set({ currentResult: result });
  },

  addToHistory: (result: ScaleResult) => {
    set(state => ({
      assessmentHistory: [...state.assessmentHistory, result]
    }));
  },

  setSubmitting: (isSubmitting: boolean) => {
    set({ isSubmitting });
  },

  setError: (error: string | null) => {
    set({ error });
  },

  resetAssessment: () => {
    set({
      currentScaleId: null,
      currentQuestionIndex: 0,
      responses: {},
      currentResult: null,
      error: null,
      isSubmitting: false
    });
  },

  clearAll: () => {
    set({
      currentScaleId: null,
      currentQuestionIndex: 0,
      responses: {},
      currentResult: null,
      assessmentHistory: [],
      isSubmitting: false,
      error: null
    });
  }
}));

export { useScaleAssessmentStore };