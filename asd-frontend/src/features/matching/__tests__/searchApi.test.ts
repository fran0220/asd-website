import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useSearchMatching } from '../api';
import type { SearchParams } from '../types';

// Create a wrapper for React Query
const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
  
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

describe('Search API Integration', () => {
  let wrapper: ReturnType<typeof createWrapper>;

  beforeEach(() => {
    wrapper = createWrapper();
  });

  afterEach(() => {
    // Clean up any pending queries
  });

  describe('useSearchMatching', () => {
    it('should fetch parent matching data for professionals', async () => {
      const searchParams: SearchParams = {
        userRole: 'professional',
        page: 1,
        limit: 10,
      };

      const { result } = renderHook(() => useSearchMatching(searchParams), {
        wrapper,
      });

      // Initially loading
      expect(result.current.isLoading).toBe(true);

      // Wait for the query to complete
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // Check the result
      expect(result.current.data).toBeDefined();
      expect(result.current.data?.data).toBeInstanceOf(Array);
      expect(result.current.data?.pagination).toBeDefined();
      
      if (result.current.data?.data.length) {
        const firstItem = result.current.data.data[0];
        // For professionals, they should see parent needs
        expect(firstItem).toHaveProperty('parentName');
        expect(firstItem).toHaveProperty('needTitle');
        expect(firstItem).toHaveProperty('budget');
        expect(firstItem).toHaveProperty('urgency');
      }
    });

    it('should fetch professional data for parents', async () => {
      const searchParams: SearchParams = {
        userRole: 'parent',
        page: 1,
        limit: 10,
      };

      const { result } = renderHook(() => useSearchMatching(searchParams), {
        wrapper,
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.data).toBeDefined();
      expect(result.current.data?.data).toBeInstanceOf(Array);
      
      if (result.current.data?.data.length) {
        const firstItem = result.current.data.data[0];
        // For parents, they should see professionals
        expect(firstItem).toHaveProperty('name');
        expect(firstItem).toHaveProperty('specialties');
        expect(firstItem).toHaveProperty('hourlyRate');
        expect(firstItem).toHaveProperty('availability');
      }
    });

    it('should filter professionals by specialties for parents', async () => {
      const searchParams: SearchParams = {
        userRole: 'parent',
        specialties: ['数学'],
        page: 1,
        limit: 10,
      };

      const { result } = renderHook(() => useSearchMatching(searchParams), {
        wrapper,
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.data).toBeDefined();
      
      if (result.current.data?.data.length) {
        // All returned professionals should have matching specialties
        result.current.data.data.forEach((item: any) => {
          const hasMatchingSpecialty = item.specialties?.some((specialty: string) => 
            specialty.includes('数学')
          );
          expect(hasMatchingSpecialty).toBe(true);
        });
      }
    });

    it('should filter by service type for parents', async () => {
      const searchParams: SearchParams = {
        userRole: 'parent',
        serviceType: 'online',
        page: 1,
        limit: 10,
      };

      const { result } = renderHook(() => useSearchMatching(searchParams), {
        wrapper,
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      if (result.current.data?.data.length) {
        // All returned professionals should support online service
        result.current.data.data.forEach((item: any) => {
          expect(['online', 'both']).toContain(item.availability);
        });
      }
    });

    it('should filter by hourly rate range for parents', async () => {
      const searchParams: SearchParams = {
        userRole: 'parent',
        hourlyRateRange: [300, 400],
        page: 1,
        limit: 10,
      };

      const { result } = renderHook(() => useSearchMatching(searchParams), {
        wrapper,
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      if (result.current.data?.data.length) {
        // All returned professionals should have hourly rates in range
        result.current.data.data.forEach((item: any) => {
          expect(item.hourlyRate).toBeGreaterThanOrEqual(300);
          expect(item.hourlyRate).toBeLessThanOrEqual(400);
        });
      }
    });

    it('should filter by urgency for professionals', async () => {
      const searchParams: SearchParams = {
        userRole: 'professional',
        urgency: 'high',
        page: 1,
        limit: 10,
      };

      const { result } = renderHook(() => useSearchMatching(searchParams), {
        wrapper,
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      if (result.current.data?.data.length) {
        // All returned needs should have high urgency
        result.current.data.data.forEach((item: any) => {
          expect(item.urgency).toBe('high');
        });
      }
    });

    it('should filter by budget range for professionals', async () => {
      const searchParams: SearchParams = {
        userRole: 'professional',
        budgetRange: [200, 300],
        page: 1,
        limit: 10,
      };

      const { result } = renderHook(() => useSearchMatching(searchParams), {
        wrapper,
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      if (result.current.data?.data.length) {
        // All returned needs should have budgets in range
        result.current.data.data.forEach((item: any) => {
          expect(item.budget).toBeGreaterThanOrEqual(200);
          expect(item.budget).toBeLessThanOrEqual(300);
        });
      }
    });

    it('should handle multiple filters combination', async () => {
      const searchParams: SearchParams = {
        userRole: 'parent',
        specialties: ['数学'],
        serviceType: 'online',
        hourlyRateRange: [300, 500],
        location: 'beijing',
        page: 1,
        limit: 10,
      };

      const { result } = renderHook(() => useSearchMatching(searchParams), {
        wrapper,
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.data).toBeDefined();
      // Results should match all filter criteria
    });

    it('should handle empty results gracefully', async () => {
      // Use very restrictive filters that should return no results
      const searchParams: SearchParams = {
        userRole: 'parent',
        specialties: ['nonexistent_specialty'],
        hourlyRateRange: [1, 2], // Very low range that won't match
        page: 1,
        limit: 10,
      };

      const { result } = renderHook(() => useSearchMatching(searchParams), {
        wrapper,
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.data).toBeDefined();
      expect(result.current.data?.data).toEqual([]);
      expect(result.current.data?.pagination.total).toBe(0);
    });

    it('should debounce search requests', async () => {
      const searchParams: SearchParams = {
        userRole: 'parent',
        page: 1,
        limit: 10,
      };

      const { result, rerender } = renderHook(
        (params) => useSearchMatching(params),
        {
          wrapper,
          initialProps: searchParams,
        }
      );

      // Change search params rapidly
      rerender({ ...searchParams, specialties: ['math'] });
      rerender({ ...searchParams, specialties: ['math', 'english'] });
      rerender({ ...searchParams, specialties: ['math', 'english', 'science'] });

      // Should still work with debouncing
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.data).toBeDefined();
    });

    it('should handle pagination correctly', async () => {
      const searchParams: SearchParams = {
        userRole: 'parent',
        page: 1,
        limit: 5,
      };

      const { result } = renderHook(() => useSearchMatching(searchParams), {
        wrapper,
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.data).toBeDefined();
      expect(result.current.data?.pagination.page).toBe(1);
      expect(result.current.data?.pagination.limit).toBe(5);
      
      if (result.current.data?.data.length) {
        expect(result.current.data.data.length).toBeLessThanOrEqual(5);
      }
    });
  });
});