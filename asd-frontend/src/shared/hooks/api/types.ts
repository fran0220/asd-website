/**
 * API Hooks Types
 * Shared types and interfaces for API hooks
 */

import type { UseQueryOptions, UseMutationOptions } from '@tanstack/react-query';

// Common API response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  code?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<{
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}> {}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface FilterParams {
  [key: string]: any;
}

// Base query options
export interface BaseQueryOptions<T> extends Omit<UseQueryOptions<ApiResponse<T>, Error>, 'queryKey' | 'queryFn'> {
  enabled?: boolean;
}

// Base mutation options
export interface BaseMutationOptions<TData, TVariables> extends Omit<UseMutationOptions<ApiResponse<TData>, Error, TVariables>, 'mutationFn'> {}