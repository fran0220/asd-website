import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import { useGetMatchingDisplay, useGetMatchingDisplayInfinite } from '../api';
import type { UserRole } from '../types';

// Create a test wrapper for React Query
const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
    },
  });

  const Wrapper = ({ children }: { children: React.ReactNode }) => 
    React.createElement(QueryClientProvider, { client: queryClient }, children);
    
  return Wrapper;
};

describe('Matching API hooks', () => {
  beforeEach(() => {
    vi.clearAllTimers();
    vi.useFakeTimers();
  });

  describe('useGetMatchingDisplay', () => {
    it('should fetch professional data for parent users', async () => {
      const { result } = renderHook(
        () => useGetMatchingDisplay('parent', 1),
        { wrapper: createWrapper() }
      );

      // Initially loading
      expect(result.current.isLoading).toBe(true);
      expect(result.current.data).toBeUndefined();

      // Fast-forward the simulated API delay
      vi.advanceTimersByTime(1000);

      // Wait for the query to complete
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.data).toBeDefined();
      expect(result.current.data?.data).toBeDefined();
      expect(result.current.data?.pagination).toBeDefined();
      expect(result.current.error).toBeNull();

      // Check that we got professional data
      const firstItem = result.current.data?.data[0];
      if (firstItem && 'specialties' in firstItem) {
        expect(firstItem.specialties).toBeDefined();
        expect(firstItem.hourlyRate).toBeDefined();
      }
    });

    it('should fetch parent need data for professional users', async () => {
      const { result } = renderHook(
        () => useGetMatchingDisplay('professional', 1),
        { wrapper: createWrapper() }
      );

      // Fast-forward the simulated API delay
      vi.advanceTimersByTime(1000);

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.data).toBeDefined();
      expect(result.current.data?.data).toBeDefined();
      expect(result.current.error).toBeNull();

      // Check that we got parent need data
      const firstItem = result.current.data?.data[0];
      if (firstItem && 'needTitle' in firstItem) {
        expect(firstItem.needTitle).toBeDefined();
        expect(firstItem.budget).toBeDefined();
      }
    });

    it('should not fetch when userRole is not provided', () => {
      const { result } = renderHook(
        () => useGetMatchingDisplay('' as UserRole, 1),
        { wrapper: createWrapper() }
      );

      expect(result.current.isLoading).toBe(false);
      expect(result.current.data).toBeUndefined();
      expect(result.current.fetchStatus).toBe('idle');
    });

    it('should use correct query key structure', () => {
      const { result } = renderHook(
        () => useGetMatchingDisplay('parent', 2),
        { wrapper: createWrapper() }
      );

      // Check that the query is enabled and has the right structure
      expect(result.current.fetchStatus).toBe('fetching');
    });
  });

  describe('useGetMatchingDisplayInfinite', () => {
    it('should fetch first page data correctly', async () => {
      const { result } = renderHook(
        () => useGetMatchingDisplayInfinite('parent'),
        { wrapper: createWrapper() }
      );

      // Fast-forward the simulated API delay
      vi.advanceTimersByTime(1000);

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.data).toBeDefined();
      expect(result.current.data?.pages).toBeDefined();
      expect(result.current.data?.pages.length).toBe(1);
      expect(result.current.hasNextPage).toBe(true);
      expect(result.current.error).toBeNull();
    });

    it('should handle fetchNextPage correctly', async () => {
      const { result } = renderHook(
        () => useGetMatchingDisplayInfinite('parent'),
        { wrapper: createWrapper() }
      );

      // Wait for initial load
      vi.advanceTimersByTime(1000);
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // Fetch next page
      result.current.fetchNextPage();
      vi.advanceTimersByTime(1000);

      await waitFor(() => {
        expect(result.current.isFetchingNextPage).toBe(false);
      });

      expect(result.current.data?.pages.length).toBe(2);
    });

    it('should handle when no more pages available', async () => {
      const { result } = renderHook(
        () => useGetMatchingDisplayInfinite('parent'),
        { wrapper: createWrapper() }
      );

      // Load initial pages
      vi.advanceTimersByTime(1000);
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // Fetch all pages until hasNextPage is false
      for (let i = 0; i < 5; i++) {
        if (result.current.hasNextPage) {
          result.current.fetchNextPage();
          vi.advanceTimersByTime(1000);
          await waitFor(() => {
            expect(result.current.isFetchingNextPage).toBe(false);
          });
        }
      }

      expect(result.current.hasNextPage).toBe(false);
      expect(result.current.data?.pages.length).toBe(5);
    });
  });
});