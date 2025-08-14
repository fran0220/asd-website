/**
 * CRUD API Hooks
 * Create, Read, Update, Delete operations
 */

import { useQuery, useMutation, useQueryClient, type UseQueryOptions, type UseMutationOptions } from '@tanstack/react-query';
import type { ApiResponse, PaginatedResponse, PaginationParams, FilterParams, BaseQueryOptions, BaseMutationOptions } from './types';

/**
 * Generic CRUD hooks factory
 */
export const createCrudHooks = <T, TCreateData = Partial<T>, TUpdateData = Partial<T>>(
  resourceName: string,
  baseUrl: string
) => {
  // List hook with pagination and filtering
  const useList = (
    params: PaginationParams & FilterParams = {},
    options: BaseQueryOptions<T[]> = {}
  ) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value.toString());
      }
    });

    return useQuery({
      queryKey: [resourceName, 'list', params],
      queryFn: async (): Promise<PaginatedResponse<T>> => {
        const response = await fetch(`${baseUrl}?${queryParams}`);
        if (!response.ok) {
          throw new Error(`Failed to fetch ${resourceName}`);
        }
        return response.json();
      },
      staleTime: 5 * 60 * 1000, // 5 minutes
      ...options,
    });
  };

  // Get by ID hook
  const useGetById = (id: string | undefined, options: BaseQueryOptions<T> = {}) => {
    return useQuery({
      queryKey: [resourceName, 'detail', id],
      queryFn: async (): Promise<ApiResponse<T>> => {
        if (!id) throw new Error('ID is required');
        
        const response = await fetch(`${baseUrl}/${id}`);
        if (!response.ok) {
          throw new Error(`Failed to fetch ${resourceName}`);
        }
        return response.json();
      },
      enabled: !!id && (options.enabled !== false),
      staleTime: 5 * 60 * 1000, // 5 minutes
      ...options,
    });
  };

  // Create hook
  const useCreate = (options: BaseMutationOptions<T, TCreateData> = {}) => {
    const queryClient = useQueryClient();

    return useMutation({
      mutationFn: async (data: TCreateData): Promise<ApiResponse<T>> => {
        const response = await fetch(baseUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        });

        if (!response.ok) {
          const error = await response.json().catch(() => ({ message: 'Failed to create' }));
          throw new Error(error.message || 'Failed to create');
        }

        return response.json();
      },
      onSuccess: (data, variables) => {
        // Invalidate and refetch list queries
        queryClient.invalidateQueries({ queryKey: [resourceName, 'list'] });
        
        // Optionally set the created item in cache
        if (data.success && data.data) {
          queryClient.setQueryData(
            [resourceName, 'detail', (data.data as any)?.id],
            data
          );
        }
        
        options.onSuccess?.(data, variables, undefined);
      },
      ...options,
    });
  };

  // Update hook
  const useUpdate = (options: BaseMutationOptions<T, { id: string; data: TUpdateData }> = {}) => {
    const queryClient = useQueryClient();

    return useMutation({
      mutationFn: async ({ id, data }: { id: string; data: TUpdateData }): Promise<ApiResponse<T>> => {
        const response = await fetch(`${baseUrl}/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        });

        if (!response.ok) {
          const error = await response.json().catch(() => ({ message: 'Failed to update' }));
          throw new Error(error.message || 'Failed to update');
        }

        return response.json();
      },
      onSuccess: (data, variables) => {
        // Invalidate and refetch related queries
        queryClient.invalidateQueries({ queryKey: [resourceName, 'list'] });
        queryClient.invalidateQueries({ queryKey: [resourceName, 'detail', variables.id] });
        
        // Update the cache with new data
        if (data.success && data.data) {
          queryClient.setQueryData(
            [resourceName, 'detail', variables.id],
            data
          );
        }
        
        options.onSuccess?.(data, variables, undefined);
      },
      ...options,
    });
  };

  // Delete hook
  const useDelete = (options: BaseMutationOptions<void, string> = {}) => {
    const queryClient = useQueryClient();

    return useMutation({
      mutationFn: async (id: string): Promise<ApiResponse<void>> => {
        const response = await fetch(`${baseUrl}/${id}`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          const error = await response.json().catch(() => ({ message: 'Failed to delete' }));
          throw new Error(error.message || 'Failed to delete');
        }

        return response.json();
      },
      onSuccess: (data, id) => {
        // Invalidate and refetch list queries
        queryClient.invalidateQueries({ queryKey: [resourceName, 'list'] });
        
        // Remove the deleted item from cache
        queryClient.removeQueries({ queryKey: [resourceName, 'detail', id] });
        
        options.onSuccess?.(data, id, undefined);
      },
      ...options,
    });
  };

  return {
    useList,
    useGetById,
    useCreate,
    useUpdate,
    useDelete,
  };
};