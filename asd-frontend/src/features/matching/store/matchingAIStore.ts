import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { ProfessionalCard, ParentNeedCard } from '../types';
import type { AIReasoning } from '../ai-search';

interface AISearchMetadata {
  queryInterpretation: string;
  confidence: number;
  searchStrategy: string;
  totalResults: number;
  processingTime?: number;
}

interface MatchingAIState {
  // AI search state
  isAISearchMode: boolean;
  currentAIQuery: string;
  aiSearchHistory: string[];

  // Search results state
  aiSearchResults: (ProfessionalCard | ParentNeedCard)[] | null;
  aiReasoning: AIReasoning[] | null;
  searchMetadata: AISearchMetadata | null;

  // UI interaction state
  isSearching: boolean;
  searchError: string | null;
  showReasoningDetails: Record<string, boolean>;

  // Search suggestions state
  searchSuggestions: string[];
  isShowingSuggestions: boolean;

  // Result display mode
  resultDisplayMode: 'ai' | 'traditional' | 'comparison';

  // Actions
  setAISearchMode: (enabled: boolean) => void;
  setCurrentAIQuery: (query: string) => void;
  addToSearchHistory: (query: string) => void;
  clearSearchHistory: () => void;

  setAISearchResults: (
    results: (ProfessionalCard | ParentNeedCard)[],
    reasoning: AIReasoning[],
    metadata: AISearchMetadata
  ) => void;
  clearAISearchResults: () => void;

  setSearching: (isSearching: boolean) => void;
  setSearchError: (error: string | null) => void;

  toggleReasoningDetails: (resultId: string) => void;
  setShowReasoningDetails: (resultId: string, show: boolean) => void;

  setSearchSuggestions: (suggestions: string[]) => void;
  setShowingSuggestions: (showing: boolean) => void;

  setResultDisplayMode: (mode: 'ai' | 'traditional' | 'comparison') => void;

  // Reset all AI search state
  resetAISearchState: () => void;
}

export const useMatchingAIStore = create<MatchingAIState>()(
  devtools(
    (set, get) => ({
      // Initial state
      isAISearchMode: false,
      currentAIQuery: '',
      aiSearchHistory: [],

      aiSearchResults: null,
      aiReasoning: null,
      searchMetadata: null,

      isSearching: false,
      searchError: null,
      showReasoningDetails: {},

      searchSuggestions: [],
      isShowingSuggestions: false,

      resultDisplayMode: 'ai',

      // Actions
      setAISearchMode: (enabled) => {
        set(
          (state) => ({
            isAISearchMode: enabled,
            // Clear results when switching modes
            ...(enabled
              ? {}
              : {
                  aiSearchResults: null,
                  aiReasoning: null,
                  searchMetadata: null,
                  currentAIQuery: '',
                  searchError: null,
                })
          }),
          false,
          'setAISearchMode'
        );
      },

      setCurrentAIQuery: (query) => {
        set({ currentAIQuery: query }, false, 'setCurrentAIQuery');
      },

      addToSearchHistory: (query) => {
        set(
          (state) => {
            const trimmedQuery = query.trim();
            if (!trimmedQuery) return state;

            const newHistory = [
              trimmedQuery,
              ...state.aiSearchHistory.filter((item) => item !== trimmedQuery),
            ].slice(0, 10); // Keep only last 10 searches

            return { aiSearchHistory: newHistory };
          },
          false,
          'addToSearchHistory'
        );
      },

      clearSearchHistory: () => {
        set({ aiSearchHistory: [] }, false, 'clearSearchHistory');
      },

      setAISearchResults: (results, reasoning, metadata) => {
        set(
          {
            aiSearchResults: results,
            aiReasoning: reasoning,
            searchMetadata: metadata,
            searchError: null,
            isSearching: false,
          },
          false,
          'setAISearchResults'
        );
      },

      clearAISearchResults: () => {
        set(
          {
            aiSearchResults: null,
            aiReasoning: null,
            searchMetadata: null,
            searchError: null,
            showReasoningDetails: {},
          },
          false,
          'clearAISearchResults'
        );
      },

      setSearching: (isSearching) => {
        set({ isSearching }, false, 'setSearching');
      },

      setSearchError: (error) => {
        set(
          { searchError: error, isSearching: false },
          false,
          'setSearchError'
        );
      },

      toggleReasoningDetails: (resultId) => {
        set(
          (state) => ({
            showReasoningDetails: {
              ...state.showReasoningDetails,
              [resultId]: !state.showReasoningDetails[resultId],
            },
          }),
          false,
          'toggleReasoningDetails'
        );
      },

      setShowReasoningDetails: (resultId, show) => {
        set(
          (state) => ({
            showReasoningDetails: {
              ...state.showReasoningDetails,
              [resultId]: show,
            },
          }),
          false,
          'setShowReasoningDetails'
        );
      },

      setSearchSuggestions: (suggestions) => {
        set({ searchSuggestions: suggestions }, false, 'setSearchSuggestions');
      },

      setShowingSuggestions: (showing) => {
        set({ isShowingSuggestions: showing }, false, 'setShowingSuggestions');
      },

      setResultDisplayMode: (mode) => {
        set({ resultDisplayMode: mode }, false, 'setResultDisplayMode');
      },

      resetAISearchState: () => {
        set(
          {
            isAISearchMode: false,
            currentAIQuery: '',
            aiSearchResults: null,
            aiReasoning: null,
            searchMetadata: null,
            isSearching: false,
            searchError: null,
            showReasoningDetails: {},
            searchSuggestions: [],
            isShowingSuggestions: false,
            resultDisplayMode: 'ai',
          },
          false,
          'resetAISearchState'
        );
      },
    }),
    {
      name: 'matching-ai-store',
      // Store only essential state to localStorage
      partialize: (state) => ({
        aiSearchHistory: state.aiSearchHistory,
        resultDisplayMode: state.resultDisplayMode,
      }),
    }
  )
);