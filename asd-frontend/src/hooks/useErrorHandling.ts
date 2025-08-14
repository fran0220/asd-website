import { useState, useCallback, useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { AppError, ErrorType, ErrorSeverity } from '@/components/ui/error-handling';

// =================== ERROR HANDLING HOOKS ===================

export interface ErrorState {
  error: AppError | null;
  errorId: string | null;
  isRetrying: boolean;
  retryCount: number;
  dismissedErrors: Set<string>;
}

export interface UseErrorHandlerOptions {
  maxRetries?: number;
  retryDelay?: number;
  autoRetry?: boolean;
  persistDismissals?: boolean;
  onError?: (error: AppError) => void;
  onRetry?: (error: AppError, attempt: number) => void;
  onMaxRetriesReached?: (error: AppError) => void;
}

export const useErrorHandler = (options: UseErrorHandlerOptions = {}) => {
  const {
    maxRetries = 3,
    retryDelay = 1000,
    autoRetry = false,
    persistDismissals = true,
    onError,
    onRetry,
    onMaxRetriesReached,
  } = options;

  const [state, setState] = useState<ErrorState>({
    error: null,
    errorId: null,
    isRetrying: false,
    retryCount: 0,
    dismissedErrors: new Set(),
  });

  const retryTimeoutRef = useRef<NodeJS.Timeout>();

  const createError = useCallback((
    error: Error | string,
    overrides: Partial<AppError> = {}
  ): AppError => {
    const baseError = typeof error === 'string' ? new Error(error) : error;
    const errorId = `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    return {
      ...baseError,
      name: baseError.name || 'AppError',
      message: baseError.message,
      timestamp: new Date(),
      type: 'unknown' as ErrorType,
      severity: 'medium' as ErrorSeverity,
      retryable: false,
      ...overrides,
      // Add unique ID for tracking
      __errorId: errorId,
    } as AppError & { __errorId: string };
  }, []);

  const setError = useCallback((
    error: Error | string | AppError,
    overrides: Partial<AppError> = {}
  ) => {
    const appError = error instanceof Error 
      ? createError(error, overrides)
      : typeof error === 'string'
      ? createError(error, overrides)
      : { ...error, ...overrides };

    const errorId = (appError as any).__errorId || `error_${Date.now()}`;

    setState(prev => ({
      ...prev,
      error: appError,
      errorId,
      retryCount: 0,
    }));

    onError?.(appError);

    // Auto-retry for retryable errors
    if (autoRetry && appError.retryable && maxRetries > 0) {
      setTimeout(() => {
        retry();
      }, retryDelay);
    }
  }, [createError, onError, autoRetry, maxRetries, retryDelay]);

  const retry = useCallback(async (customRetryFn?: () => Promise<void> | void) => {
    if (!state.error || state.retryCount >= maxRetries) {
      if (state.error && state.retryCount >= maxRetries) {
        onMaxRetriesReached?.(state.error);
      }
      return;
    }

    setState(prev => ({
      ...prev,
      isRetrying: true,
      retryCount: prev.retryCount + 1,
    }));

    onRetry?.(state.error, state.retryCount + 1);

    try {
      if (customRetryFn) {
        await customRetryFn();
      }
      
      // Clear error on successful retry
      setState(prev => ({
        ...prev,
        error: null,
        errorId: null,
        isRetrying: false,
      }));
    } catch (retryError) {
      setState(prev => ({
        ...prev,
        isRetrying: false,
      }));

      // If retry failed and we haven't reached max retries, schedule another retry
      if (state.retryCount + 1 < maxRetries && autoRetry) {
        retryTimeoutRef.current = setTimeout(() => {
          retry(customRetryFn);
        }, retryDelay * Math.pow(2, state.retryCount)); // Exponential backoff
      }
    }
  }, [state.error, state.retryCount, maxRetries, onRetry, onMaxRetriesReached, autoRetry, retryDelay]);

  const dismiss = useCallback(() => {
    if (state.errorId && persistDismissals) {
      setState(prev => ({
        ...prev,
        dismissedErrors: new Set([...prev.dismissedErrors, state.errorId!]),
      }));
    }

    setState(prev => ({
      ...prev,
      error: null,
      errorId: null,
      retryCount: 0,
    }));
  }, [state.errorId, persistDismissals]);

  const clear = useCallback(() => {
    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current);
    }

    setState({
      error: null,
      errorId: null,
      isRetrying: false,
      retryCount: 0,
      dismissedErrors: new Set(),
    });
  }, []);

  const isDismissed = useCallback((errorId: string) => {
    return state.dismissedErrors.has(errorId);
  }, [state.dismissedErrors]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, []);

  return {
    error: state.error,
    errorId: state.errorId,
    isRetrying: state.isRetrying,
    retryCount: state.retryCount,
    canRetry: state.error?.retryable && state.retryCount < maxRetries,
    hasReachedMaxRetries: state.retryCount >= maxRetries,
    setError,
    retry,
    dismiss,
    clear,
    isDismissed,
  };
};

// =================== GLOBAL ERROR HANDLING HOOK ===================

export interface GlobalErrorState {
  errors: Array<AppError & { id: string; timestamp: Date }>;
  dismissedErrorIds: Set<string>;
}

const globalErrorState: GlobalErrorState = {
  errors: [],
  dismissedErrorIds: new Set(),
};

const globalErrorListeners = new Set<(state: GlobalErrorState) => void>();

export const useGlobalErrorHandler = () => {
  const [state, setState] = useState<GlobalErrorState>(globalErrorState);

  useEffect(() => {
    const listener = (newState: GlobalErrorState) => {
      setState({ ...newState });
    };

    globalErrorListeners.add(listener);
    return () => {
      globalErrorListeners.delete(listener);
    };
  }, []);

  const addError = useCallback((error: Error | string | AppError, overrides: Partial<AppError> = {}) => {
    const appError = error instanceof Error 
      ? { ...error, ...overrides }
      : typeof error === 'string'
      ? { ...new Error(error), ...overrides }
      : { ...error, ...overrides };

    const errorWithId = {
      ...appError,
      id: `global_error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
    } as AppError & { id: string; timestamp: Date };

    globalErrorState.errors.push(errorWithId);
    
    // Keep only last 10 errors
    if (globalErrorState.errors.length > 10) {
      globalErrorState.errors = globalErrorState.errors.slice(-10);
    }

    globalErrorListeners.forEach(listener => listener(globalErrorState));
  }, []);

  const dismissError = useCallback((errorId: string) => {
    globalErrorState.dismissedErrorIds.add(errorId);
    globalErrorListeners.forEach(listener => listener(globalErrorState));
  }, []);

  const clearAllErrors = useCallback(() => {
    globalErrorState.errors = [];
    globalErrorState.dismissedErrorIds.clear();
    globalErrorListeners.forEach(listener => listener(globalErrorState));
  }, []);

  const clearDismissedErrors = useCallback(() => {
    globalErrorState.dismissedErrorIds.clear();
    globalErrorListeners.forEach(listener => listener(globalErrorState));
  }, []);

  const activeErrors = state.errors.filter(error => !state.dismissedErrorIds.has(error.id));

  return {
    errors: state.errors,
    activeErrors,
    dismissedErrorIds: state.dismissedErrorIds,
    addError,
    dismissError,
    clearAllErrors,
    clearDismissedErrors,
    hasActiveErrors: activeErrors.length > 0,
    errorCount: activeErrors.length,
  };
};

// =================== QUERY ERROR HANDLING HOOK ===================

export interface UseQueryErrorHandlerOptions {
  queryKey?: string | string[];
  onError?: (error: Error) => void;
  retryable?: boolean;
  userMessage?: string;
}

export const useQueryErrorHandler = (options: UseQueryErrorHandlerOptions = {}) => {
  const { queryKey, onError, retryable = true, userMessage } = options;
  const queryClient = useQueryClient();
  const errorHandler = useErrorHandler({ maxRetries: retryable ? 3 : 0 });

  const handleQueryError = useCallback((error: Error) => {
    const appError: AppError = {
      ...error,
      type: 'network',
      severity: 'medium',
      retryable,
      userMessage: userMessage || 'Failed to load data. Please try again.',
      timestamp: new Date(),
    };

    errorHandler.setError(appError);
    onError?.(error);
  }, [errorHandler, onError, retryable, userMessage]);

  const retryQuery = useCallback(async () => {
    if (queryKey) {
      await queryClient.refetchQueries({ 
        queryKey: Array.isArray(queryKey) ? queryKey : [queryKey] 
      });
    }
  }, [queryClient, queryKey]);

  const handleRetry = useCallback(() => {
    errorHandler.retry(retryQuery);
  }, [errorHandler, retryQuery]);

  return {
    ...errorHandler,
    handleQueryError,
    retryQuery: handleRetry,
  };
};

// =================== MUTATION ERROR HANDLING HOOK ===================

export interface UseMutationErrorHandlerOptions {
  onError?: (error: Error) => void;
  onRetry?: (error: Error, attempt: number) => void;
  maxRetries?: number;
  userMessage?: string;
}

export const useMutationErrorHandler = (options: UseMutationErrorHandlerOptions = {}) => {
  const { onError, onRetry, maxRetries = 1, userMessage } = options;
  const errorHandler = useErrorHandler({ 
    maxRetries, 
    onError: onError as any,
    onRetry: onRetry as any 
  });

  const handleMutationError = useCallback((error: Error) => {
    const appError: AppError = {
      ...error,
      type: 'validation',
      severity: 'medium',
      retryable: maxRetries > 0,
      userMessage: userMessage || 'Action failed. Please try again.',
      timestamp: new Date(),
    };

    errorHandler.setError(appError);
  }, [errorHandler, maxRetries, userMessage]);

  return {
    ...errorHandler,
    handleMutationError,
  };
};

// =================== NETWORK ERROR HANDLING HOOK ===================

export const useNetworkErrorHandler = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const errorHandler = useErrorHandler({ autoRetry: true, maxRetries: 5, retryDelay: 2000 });

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      // Clear network errors when coming back online
      if (errorHandler.error?.type === 'network') {
        errorHandler.clear();
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
      errorHandler.setError('You are currently offline', {
        type: 'network',
        severity: 'high',
        retryable: true,
        userMessage: 'No internet connection. Please check your network and try again.',
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [errorHandler]);

  const handleNetworkError = useCallback((error: Error) => {
    if (!isOnline) {
      errorHandler.setError('You are currently offline', {
        type: 'network',
        severity: 'high',
        retryable: true,
        userMessage: 'No internet connection. Please check your network and try again.',
      });
    } else {
      errorHandler.setError(error, {
        type: 'network',
        severity: 'medium',
        retryable: true,
        userMessage: 'Network error occurred. Please try again.',
      });
    }
  }, [errorHandler, isOnline]);

  return {
    ...errorHandler,
    isOnline,
    handleNetworkError,
  };
};