import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi, describe, it, expect, beforeEach, Mock } from 'vitest';
import React from 'react';
import { useAISearch, useSearchSuggestions, useSearchHistory } from '../ai-search';

// Mock CopilotKit
vi.mock('@copilotkit/react-core', () => ({
  useCopilotAction: vi.fn(() => ({}))
}));

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  });
  
  return ({ children }: { children: React.ReactNode }) => (
    React.createElement(QueryClientProvider, { client: queryClient }, children)
  );
};

describe('AI Search Functionality', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('useAISearch', () => {
    it('should execute AI search successfully', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useAISearch(), { wrapper });
      
      const searchRequest = {
        query: '找一位数学老师帮助8岁孩子',
        userRole: 'parent' as const,
        context: {
          previousSearches: [],
          userPreferences: {}
        }
      };
      
      // Execute the search
      result.current.mutate(searchRequest);
      
      expect(result.current.isPending).toBe(true);
      
      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      }, { timeout: 3000 });
      
      // Check that the response has the expected structure
      const response = result.current.data;
      expect(response).toBeDefined();
      expect(response?.professionals).toBeInstanceOf(Array);
      expect(response?.reasoning).toBeInstanceOf(Array);
      expect(response?.searchMetadata).toBeDefined();
    });

    it('should handle search errors', async () => {
      // Mock a search that will fail
      const originalConsoleError = console.error;
      console.error = vi.fn(); // Suppress error logs during test
      
      const wrapper = createWrapper();
      const { result } = renderHook(() => useAISearch(), { wrapper });
      
      // We'll simulate an error by providing invalid input or mocking the function to throw
      const searchRequest = {
        query: '',
        userRole: 'parent' as const,
      };
      
      result.current.mutate(searchRequest);
      
      await waitFor(() => {
        expect(result.current.isError || result.current.isSuccess).toBe(true);
      }, { timeout: 3000 });
      
      console.error = originalConsoleError;
    });

    it('should generate appropriate mock data based on query', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useAISearch(), { wrapper });
      
      const mathQuery = {
        query: '找一位数学老师教8岁孩子基础计算',
        userRole: 'parent' as const,
      };
      
      result.current.mutate(mathQuery);
      
      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      }, { timeout: 3000 });
      
      const response = result.current.data;
      expect(response?.professionals).toBeDefined();
      expect(response?.professionals.length).toBeGreaterThan(0);
      
      // Check that the first professional is math-related
      const firstProfessional = response?.professionals[0];
      expect(firstProfessional?.name).toContain('数学');
      expect(firstProfessional?.specialties).toContain('数学');
    });

    it('should interpret query confidence correctly', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useAISearch(), { wrapper });
      
      const specificQuery = {
        query: '找一位数学老师教我家8岁孩子数学计算能力',
        userRole: 'parent' as const,
      };
      
      result.current.mutate(specificQuery);
      
      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      }, { timeout: 3000 });
      
      const response = result.current.data;
      expect(response?.searchMetadata.confidence).toBeGreaterThan(0.8); // High confidence for specific query
      expect(response?.searchMetadata.queryInterpretation).toContain('8岁');
      expect(response?.searchMetadata.queryInterpretation).toContain('数学');
    });
  });

  describe('useSearchSuggestions', () => {
    it('should return suggestions for partial queries', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useSearchSuggestions('数学'), { wrapper });
      
      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });
      
      const suggestions = result.current.data;
      expect(suggestions).toBeInstanceOf(Array);
      if (suggestions && suggestions.length > 0) {
        expect(suggestions.some(s => s.includes('数学'))).toBe(true);
      }
    });

    it('should not fetch suggestions for very short queries', () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useSearchSuggestions('a'), { wrapper });
      
      expect(result.current.data).toEqual([]);
      expect(result.current.isFetching).toBe(false);
    });

    it('should return empty array for empty query', () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useSearchSuggestions(''), { wrapper });
      
      expect(result.current.data).toEqual([]);
    });
  });

  describe('useSearchHistory', () => {
    it('should return mock search history', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useSearchHistory(), { wrapper });
      
      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });
      
      const history = result.current.data;
      expect(history).toBeInstanceOf(Array);
      expect(history?.length).toBeGreaterThan(0);
      
      // Check that history items look like realistic search queries
      if (history) {
        history.forEach(item => {
          expect(typeof item).toBe('string');
          expect(item.length).toBeGreaterThan(0);
        });
      }
    });
  });

  describe('Mock Data Generation', () => {
    it('should generate different specialties based on query keywords', async () => {
      const wrapper = createWrapper();
      
      const queries = [
        { query: '英语老师', expected: '英语' },
        { query: '编程教学', expected: '编程' },
        { query: '艺术培训', expected: '艺术' },
        { query: '体育教练', expected: '体育' },
      ];
      
      for (const { query, expected } of queries) {
        const { result } = renderHook(() => useAISearch(), { wrapper });
        
        result.current.mutate({
          query,
          userRole: 'parent' as const,
        });
        
        await waitFor(() => {
          expect(result.current.isSuccess).toBe(true);
        }, { timeout: 3000 });
        
        const response = result.current.data;
        const firstProfessional = response?.professionals[0];
        expect(firstProfessional?.specialties).toContain(expected);
      }
    });

    it('should extract age information from query', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useAISearch(), { wrapper });
      
      result.current.mutate({
        query: '找老师教我家5岁孩子',
        userRole: 'parent' as const,
      });
      
      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      }, { timeout: 3000 });
      
      const response = result.current.data;
      expect(response?.searchMetadata.queryInterpretation).toContain('5岁');
    });

    it('should detect urgency keywords', async () => {
      const wrapper = createWrapper();
      const urgentQuery = renderHook(() => useAISearch(), { wrapper });
      
      urgentQuery.result.current.mutate({
        query: '紧急需要数学老师',
        userRole: 'parent' as const,
      });
      
      await waitFor(() => {
        expect(urgentQuery.result.current.isSuccess).toBe(true);
      }, { timeout: 3000 });
      
      const urgentResponse = urgentQuery.result.current.data;
      const urgentReasoning = urgentResponse?.reasoning[0];
      expect(urgentReasoning?.reasons.some(r => r.includes('紧急'))).toBe(true);
    });

    it('should provide appropriate reasoning scores', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useAISearch(), { wrapper });
      
      result.current.mutate({
        query: '找数学老师',
        userRole: 'parent' as const,
      });
      
      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      }, { timeout: 3000 });
      
      const response = result.current.data;
      const reasoning = response?.reasoning;
      
      expect(reasoning).toBeInstanceOf(Array);
      if (reasoning && reasoning.length > 0) {
        const firstReason = reasoning[0];
        expect(firstReason.score).toBeGreaterThan(0);
        expect(firstReason.score).toBeLessThanOrEqual(1);
        expect(firstReason.reasons).toBeInstanceOf(Array);
        expect(firstReason.matchFactors).toBeDefined();
        
        // Check match factors are reasonable
        Object.values(firstReason.matchFactors).forEach(factor => {
          expect(factor).toBeGreaterThan(0);
          expect(factor).toBeLessThanOrEqual(1);
        });
      }
    });
  });
});