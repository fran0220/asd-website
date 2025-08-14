/**
 * Search and Infinite Query Hooks
 * Search, infinite scrolling, and pagination patterns
 */

import { useQuery } from '@tanstack/react-query';
import type { PaginatedResponse, FilterParams, BaseQueryOptions } from './types';

/**
 * Search hook for full-text search
 */
export const useSearch = <T>(
  resourceName: string,
  searchUrl: string,
  searchQuery: string,
  options: BaseQueryOptions<T[]> = {}
) => {
  return useQuery({
    queryKey: [resourceName, 'search', searchQuery],
    queryFn: async (): Promise<PaginatedResponse<T>> => {
      if (!searchQuery.trim()) {
        return {
          success: true,
          data: {
            items: [],
            pagination: {
              page: 1,
              limit: 10,
              total: 0,
              totalPages: 0,
              hasNext: false,
              hasPrev: false,
            },
          },
        };
      }

      const response = await fetch(`${searchUrl}?q=${encodeURIComponent(searchQuery)}`);
      if (!response.ok) {
        throw new Error('Search failed');
      }
      return response.json();
    },
    enabled: (searchQuery.trim().length > 0) && (options.enabled !== false),
    staleTime: 30 * 1000, // 30 seconds for search results
    ...options,
  });
};

/**
 * Infinite query hook for pagination
 */
export const useInfiniteList = <T>(
  resourceName: string,
  baseUrl: string,
  params: FilterParams = {},
  options: any = {}
) => {
  const { useInfiniteQuery } = require('@tanstack/react-query');
  
  return useInfiniteQuery({
    queryKey: [resourceName, 'infinite', params],
    queryFn: async ({ pageParam = 1 }): Promise<PaginatedResponse<T>> => {
      const queryParams = new URLSearchParams({
        page: pageParam.toString(),
        limit: '20',
        ...params,
      });

      const response = await fetch(`${baseUrl}?${queryParams}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch ${resourceName}`);
      }
      return response.json();
    },
    getNextPageParam: (lastPage) => {
      if (!lastPage.success || !lastPage.data) return undefined;
      const { pagination } = lastPage.data;
      return pagination.hasNext ? pagination.page + 1 : undefined;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
};