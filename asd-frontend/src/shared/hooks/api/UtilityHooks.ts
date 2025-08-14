/**
 * Utility API Hooks
 * Form submission, optimistic updates, and real-time features
 */

import { useState, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from './types';

/**
 * Custom hook for handling form submission with loading states
 */
export const useFormSubmission = <TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<ApiResponse<TData>>,
  options: {
    onSuccess?: (data: TData) => void;
    onError?: (error: string) => void;
    resetOnSuccess?: boolean;
  } = {}
) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = useCallback(async (data: TVariables, formReset?: () => void) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await mutationFn(data);
      
      if (result.success && result.data) {
        options.onSuccess?.(result.data);
        if (options.resetOnSuccess && formReset) {
          formReset();
        }
      } else {
        const errorMessage = result.error || result.message || 'An error occurred';
        setError(errorMessage);
        options.onError?.(errorMessage);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      options.onError?.(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [mutationFn, options]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    submit,
    isLoading,
    error,
    clearError,
  };
};

/**
 * Custom hook for optimistic updates
 */
export const useOptimisticUpdate = <T>(
  queryKey: any[],
  updateFn: (oldData: T | undefined, newData: Partial<T>) => T
) => {
  const queryClient = useQueryClient();

  return useCallback((newData: Partial<T>) => {
    queryClient.setQueryData<ApiResponse<T>>(queryKey, (old) => {
      if (!old?.data) return old;
      
      return {
        ...old,
        data: updateFn(old.data, newData),
      };
    });
  }, [queryClient, queryKey, updateFn]);
};

/**
 * Custom hook for real-time updates via Server-Sent Events
 */
export const useRealTimeUpdates = <T>(
  queryKey: any[],
  eventSourceUrl: string,
  eventType: string,
  enabled: boolean = true
) => {
  const queryClient = useQueryClient();

  React.useEffect(() => {
    if (!enabled) return;

    const eventSource = new EventSource(eventSourceUrl);

    eventSource.addEventListener(eventType, (event) => {
      const data = JSON.parse(event.data);
      
      // Invalidate and refetch the query
      queryClient.invalidateQueries({ queryKey });
    });

    return () => {
      eventSource.close();
    };
  }, [queryClient, queryKey, eventSourceUrl, eventType, enabled]);
};