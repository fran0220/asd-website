/**
 * API Hooks Index
 * Centralized exports for all API hook modules
 */

// Re-export all hooks from specialized modules
export { createCrudHooks } from './api/CrudHooks';
export { useSearch, useInfiniteList } from './api/SearchHooks';
export { useFormSubmission, useOptimisticUpdate, useRealTimeUpdates } from './api/UtilityHooks';

// Re-export all types
export type {
  ApiResponse,
  PaginatedResponse,
  PaginationParams,
  FilterParams,
  BaseQueryOptions,
  BaseMutationOptions,
} from './api/types';