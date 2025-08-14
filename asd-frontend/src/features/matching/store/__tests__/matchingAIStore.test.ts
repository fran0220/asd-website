import { describe, it, expect, beforeEach } from 'vitest';
import { useMatchingAIStore } from '../matchingAIStore';
import type { ProfessionalCard } from '../../types';
import type { AIReasoning } from '../../ai-search';

// Mock data
const mockProfessionals: ProfessionalCard[] = [
  {
    id: 'prof-1',
    avatar: 'https://example.com/avatar1.jpg',
    name: '张老师',
    specialties: ['数学', '物理'],
    location: '北京海淀',
    hourlyRate: 300,
    rating: 4.8,
    availability: 'both',
    experience: 5,
    certificationStatus: 'approved'
  }
];

const mockReasoning: AIReasoning[] = [
  {
    professionalId: 'prof-1',
    score: 0.95,
    reasons: ['专业匹配', '经验丰富'],
    matchFactors: {
      specialization: 0.9,
      availability: 0.8,
      location: 0.7,
      experience: 0.85,
      reviews: 0.9
    }
  }
];

const mockMetadata = {
  queryInterpretation: '为8岁儿童寻找数学教师',
  confidence: 0.85,
  searchStrategy: '精确匹配',
  totalResults: 1,
  processingTime: 1200
};

describe('matchingAIStore', () => {
  beforeEach(() => {
    // Reset store state before each test
    const store = useMatchingAIStore.getState();
    store.resetAISearchState();
  });

  describe('Initial State', () => {
    it('should have correct initial state', () => {
      const state = useMatchingAIStore.getState();
      
      expect(state.isAISearchMode).toBe(false);
      expect(state.currentAIQuery).toBe('');
      expect(state.aiSearchHistory).toEqual([]);
      expect(state.aiSearchResults).toBe(null);
      expect(state.aiReasoning).toBe(null);
      expect(state.searchMetadata).toBe(null);
      expect(state.isSearching).toBe(false);
      expect(state.searchError).toBe(null);
      expect(state.showReasoningDetails).toEqual({});
      expect(state.searchSuggestions).toEqual([]);
      expect(state.isShowingSuggestions).toBe(false);
      expect(state.resultDisplayMode).toBe('ai');
    });
  });

  describe('AI Search Mode', () => {
    it('should toggle AI search mode', () => {
      const { setAISearchMode } = useMatchingAIStore.getState();
      
      setAISearchMode(true);
      expect(useMatchingAIStore.getState().isAISearchMode).toBe(true);
      
      setAISearchMode(false);
      expect(useMatchingAIStore.getState().isAISearchMode).toBe(false);
    });

    it('should clear results when switching from AI mode', () => {
      const store = useMatchingAIStore.getState();
      
      // Set some AI search results
      store.setAISearchResults(mockProfessionals, mockReasoning, mockMetadata);
      store.setCurrentAIQuery('test query');
      
      expect(store.aiSearchResults).not.toBe(null);
      expect(store.currentAIQuery).toBe('test query');
      
      // Switch to traditional mode
      store.setAISearchMode(false);
      
      const state = useMatchingAIStore.getState();
      expect(state.aiSearchResults).toBe(null);
      expect(state.currentAIQuery).toBe('');
    });
  });

  describe('Search Query Management', () => {
    it('should set current AI query', () => {
      const { setCurrentAIQuery } = useMatchingAIStore.getState();
      
      setCurrentAIQuery('test query');
      expect(useMatchingAIStore.getState().currentAIQuery).toBe('test query');
    });

    it('should add to search history', () => {
      const { addToSearchHistory } = useMatchingAIStore.getState();
      
      addToSearchHistory('query 1');
      addToSearchHistory('query 2');
      
      const state = useMatchingAIStore.getState();
      expect(state.aiSearchHistory).toEqual(['query 1', 'query 2']);
    });

    it('should prevent duplicate entries in search history', () => {
      const { addToSearchHistory } = useMatchingAIStore.getState();
      
      addToSearchHistory('query 1');
      addToSearchHistory('query 2');
      addToSearchHistory('query 1'); // duplicate
      
      const state = useMatchingAIStore.getState();
      expect(state.aiSearchHistory).toEqual(['query 1', 'query 2']);
    });

    it('should limit search history to 10 items', () => {
      const { addToSearchHistory } = useMatchingAIStore.getState();
      
      // Add 12 queries
      for (let i = 1; i <= 12; i++) {
        addToSearchHistory(`query ${i}`);
      }
      
      const state = useMatchingAIStore.getState();
      expect(state.aiSearchHistory).toHaveLength(10);
      expect(state.aiSearchHistory[0]).toBe('query 12'); // Most recent first
      expect(state.aiSearchHistory[9]).toBe('query 3'); // Oldest kept
    });

    it('should ignore empty queries when adding to history', () => {
      const { addToSearchHistory } = useMatchingAIStore.getState();
      
      addToSearchHistory('');
      addToSearchHistory('   '); // whitespace only
      addToSearchHistory('valid query');
      
      const state = useMatchingAIStore.getState();
      expect(state.aiSearchHistory).toEqual(['valid query']);
    });

    it('should clear search history', () => {
      const { addToSearchHistory, clearSearchHistory } = useMatchingAIStore.getState();
      
      addToSearchHistory('query 1');
      addToSearchHistory('query 2');
      
      clearSearchHistory();
      
      expect(useMatchingAIStore.getState().aiSearchHistory).toEqual([]);
    });
  });

  describe('Search Results Management', () => {
    it('should set AI search results', () => {
      const { setAISearchResults } = useMatchingAIStore.getState();
      
      setAISearchResults(mockProfessionals, mockReasoning, mockMetadata);
      
      const state = useMatchingAIStore.getState();
      expect(state.aiSearchResults).toEqual(mockProfessionals);
      expect(state.aiReasoning).toEqual(mockReasoning);
      expect(state.searchMetadata).toEqual(mockMetadata);
      expect(state.searchError).toBe(null);
      expect(state.isSearching).toBe(false);
    });

    it('should clear AI search results', () => {
      const { setAISearchResults, clearAISearchResults } = useMatchingAIStore.getState();
      
      setAISearchResults(mockProfessionals, mockReasoning, mockMetadata);
      clearAISearchResults();
      
      const state = useMatchingAIStore.getState();
      expect(state.aiSearchResults).toBe(null);
      expect(state.aiReasoning).toBe(null);
      expect(state.searchMetadata).toBe(null);
      expect(state.searchError).toBe(null);
      expect(state.showReasoningDetails).toEqual({});
    });
  });

  describe('Search Status Management', () => {
    it('should set searching state', () => {
      const { setSearching } = useMatchingAIStore.getState();
      
      setSearching(true);
      expect(useMatchingAIStore.getState().isSearching).toBe(true);
      
      setSearching(false);
      expect(useMatchingAIStore.getState().isSearching).toBe(false);
    });

    it('should set search error', () => {
      const { setSearchError } = useMatchingAIStore.getState();
      
      setSearchError('Search failed');
      const state = useMatchingAIStore.getState();
      expect(state.searchError).toBe('Search failed');
      expect(state.isSearching).toBe(false); // Should stop searching on error
    });

    it('should clear search error', () => {
      const { setSearchError } = useMatchingAIStore.getState();
      
      setSearchError('Search failed');
      setSearchError(null);
      
      expect(useMatchingAIStore.getState().searchError).toBe(null);
    });
  });

  describe('Reasoning Details Management', () => {
    it('should toggle reasoning details', () => {
      const { toggleReasoningDetails } = useMatchingAIStore.getState();
      
      toggleReasoningDetails('prof-1');
      expect(useMatchingAIStore.getState().showReasoningDetails['prof-1']).toBe(true);
      
      toggleReasoningDetails('prof-1');
      expect(useMatchingAIStore.getState().showReasoningDetails['prof-1']).toBe(false);
    });

    it('should set reasoning details visibility', () => {
      const { setShowReasoningDetails } = useMatchingAIStore.getState();
      
      setShowReasoningDetails('prof-1', true);
      expect(useMatchingAIStore.getState().showReasoningDetails['prof-1']).toBe(true);
      
      setShowReasoningDetails('prof-1', false);
      expect(useMatchingAIStore.getState().showReasoningDetails['prof-1']).toBe(false);
    });
  });

  describe('Search Suggestions Management', () => {
    it('should set search suggestions', () => {
      const { setSearchSuggestions } = useMatchingAIStore.getState();
      const suggestions = ['suggestion 1', 'suggestion 2'];
      
      setSearchSuggestions(suggestions);
      expect(useMatchingAIStore.getState().searchSuggestions).toEqual(suggestions);
    });

    it('should set showing suggestions state', () => {
      const { setShowingSuggestions } = useMatchingAIStore.getState();
      
      setShowingSuggestions(true);
      expect(useMatchingAIStore.getState().isShowingSuggestions).toBe(true);
      
      setShowingSuggestions(false);
      expect(useMatchingAIStore.getState().isShowingSuggestions).toBe(false);
    });
  });

  describe('Result Display Mode', () => {
    it('should set result display mode', () => {
      const { setResultDisplayMode } = useMatchingAIStore.getState();
      
      setResultDisplayMode('traditional');
      expect(useMatchingAIStore.getState().resultDisplayMode).toBe('traditional');
      
      setResultDisplayMode('comparison');
      expect(useMatchingAIStore.getState().resultDisplayMode).toBe('comparison');
      
      setResultDisplayMode('ai');
      expect(useMatchingAIStore.getState().resultDisplayMode).toBe('ai');
    });
  });

  describe('Reset State', () => {
    it('should reset all AI search state', () => {
      const store = useMatchingAIStore.getState();
      
      // Set various state values
      store.setAISearchMode(true);
      store.setCurrentAIQuery('test query');
      store.addToSearchHistory('history item');
      store.setAISearchResults(mockProfessionals, mockReasoning, mockMetadata);
      store.setSearching(true);
      store.setSearchError('error');
      store.setSearchSuggestions(['suggestion']);
      store.setShowingSuggestions(true);
      store.setResultDisplayMode('traditional');
      store.setShowReasoningDetails('prof-1', true);
      
      // Reset state
      store.resetAISearchState();
      
      const state = useMatchingAIStore.getState();
      expect(state.isAISearchMode).toBe(false);
      expect(state.currentAIQuery).toBe('');
      expect(state.aiSearchResults).toBe(null);
      expect(state.aiReasoning).toBe(null);
      expect(state.searchMetadata).toBe(null);
      expect(state.isSearching).toBe(false);
      expect(state.searchError).toBe(null);
      expect(state.showReasoningDetails).toEqual({});
      expect(state.searchSuggestions).toEqual([]);
      expect(state.isShowingSuggestions).toBe(false);
      expect(state.resultDisplayMode).toBe('ai');
      
      // Search history should be preserved during reset
      // (this might vary based on requirements - adjust if needed)
    });
  });
});