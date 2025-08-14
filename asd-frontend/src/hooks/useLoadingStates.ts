import { useState, useEffect, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';

// =================== LOADING STATE MANAGEMENT HOOKS ===================

export interface LoadingState {
  isLoading: boolean;
  error: Error | null;
  progress?: number;
  message?: string;
}

export interface UseLoadingStateOptions {
  initialLoading?: boolean;
  resetOnSuccess?: boolean;
  errorTimeout?: number;
}

export const useLoadingState = (options: UseLoadingStateOptions = {}) => {
  const {
    initialLoading = false,
    resetOnSuccess = true,
    errorTimeout = 5000,
  } = options;

  const [state, setState] = useState<LoadingState>({
    isLoading: initialLoading,
    error: null,
    progress: undefined,
    message: undefined,
  });

  const setLoading = useCallback((loading: boolean, message?: string) => {
    setState(prev => ({
      ...prev,
      isLoading: loading,
      message: loading ? message : undefined,
      error: loading ? null : prev.error, // Clear error when starting new loading
    }));
  }, []);

  const setError = useCallback((error: Error | string | null) => {
    const errorObj = typeof error === 'string' ? new Error(error) : error;
    setState(prev => ({
      ...prev,
      isLoading: false,
      error: errorObj,
      progress: undefined,
    }));
  }, []);

  const setProgress = useCallback((progress: number, message?: string) => {
    setState(prev => ({
      ...prev,
      progress: Math.max(0, Math.min(100, progress)),
      message: message || prev.message,
    }));
  }, []);

  const setSuccess = useCallback(() => {
    setState(prev => ({
      ...prev,
      isLoading: false,
      error: null,
      progress: resetOnSuccess ? undefined : 100,
      message: undefined,
    }));
  }, [resetOnSuccess]);

  const reset = useCallback(() => {
    setState({
      isLoading: false,
      error: null,
      progress: undefined,
      message: undefined,
    });
  }, []);

  // Auto-clear errors after timeout
  useEffect(() => {
    if (state.error && errorTimeout > 0) {
      const timer = setTimeout(() => {
        setState(prev => ({ ...prev, error: null }));
      }, errorTimeout);
      return () => clearTimeout(timer);
    }
  }, [state.error, errorTimeout]);

  return {
    ...state,
    setLoading,
    setError,
    setProgress,
    setSuccess,
    reset,
  };
};

// =================== QUERY-BASED LOADING STATE HOOKS ===================

export interface UseQueryLoadingStateOptions {
  queryKey: string | string[];
  showStaleData?: boolean;
  minimumLoadingTime?: number;
}

export const useQueryLoadingState = (options: UseQueryLoadingStateOptions) => {
  const { queryKey, showStaleData = false, minimumLoadingTime = 0 } = options;
  const queryClient = useQueryClient();
  const [artificialLoading, setArtificialLoading] = useState(false);

  const query = queryClient.getQueryState(
    Array.isArray(queryKey) ? queryKey : [queryKey]
  );

  const isLoading = query?.status === 'pending' || artificialLoading;
  const isError = query?.status === 'error';
  const isSuccess = query?.status === 'success';
  const hasData = query?.data !== undefined;
  const isStale = query?.isStale;

  // Handle minimum loading time
  useEffect(() => {
    if (isLoading && minimumLoadingTime > 0) {
      setArtificialLoading(true);
      const timer = setTimeout(() => {
        setArtificialLoading(false);
      }, minimumLoadingTime);
      return () => clearTimeout(timer);
    }
  }, [isLoading, minimumLoadingTime]);

  const shouldShowLoading = isLoading || (isStale && !showStaleData && !hasData);
  const shouldShowError = isError && !hasData;
  const shouldShowContent = hasData && (!isStale || showStaleData);

  return {
    isLoading: shouldShowLoading,
    isError: shouldShowError,
    isSuccess,
    hasData,
    isStale,
    shouldShowContent,
    error: query?.error as Error | null,
    data: query?.data,
  };
};

// =================== MULTI-QUERY LOADING STATE HOOKS ===================

export interface UseMultiQueryLoadingStateOptions {
  queries: { queryKey: string | string[]; required?: boolean }[];
  showPartialData?: boolean;
}

export const useMultiQueryLoadingState = (options: UseMultiQueryLoadingStateOptions) => {
  const { queries, showPartialData = false } = options;
  const queryClient = useQueryClient();

  const queryStates = queries.map(({ queryKey, required = true }) => {
    const query = queryClient.getQueryState(
      Array.isArray(queryKey) ? queryKey : [queryKey]
    );
    return { ...query, required, queryKey };
  });

  const requiredQueries = queryStates.filter(q => q.required);
  const optionalQueries = queryStates.filter(q => !q.required);

  const isAnyLoading = queryStates.some(q => q.status === 'pending');
  const isAnyRequiredLoading = requiredQueries.some(q => q.status === 'pending');
  const isAnyError = queryStates.some(q => q.status === 'error');
  const isAnyRequiredError = requiredQueries.some(q => q.status === 'error');

  const hasAllRequiredData = requiredQueries.every(q => q.data !== undefined);
  const hasAnyData = queryStates.some(q => q.data !== undefined);

  const shouldShowLoading = showPartialData 
    ? isAnyRequiredLoading 
    : isAnyLoading || !hasAllRequiredData;

  const shouldShowError = showPartialData 
    ? isAnyRequiredError && !hasAnyData 
    : isAnyError && !hasAllRequiredData;

  const shouldShowContent = showPartialData 
    ? hasAnyData 
    : hasAllRequiredData;

  const errors = queryStates
    .filter(q => q.status === 'error')
    .map(q => ({ queryKey: q.queryKey, error: q.error as Error }));

  const loadingQueries = queryStates
    .filter(q => q.status === 'pending')
    .map(q => q.queryKey);

  return {
    isLoading: shouldShowLoading,
    isError: shouldShowError,
    shouldShowContent,
    hasAllRequiredData,
    hasAnyData,
    errors,
    loadingQueries,
    queryStates,
  };
};

// =================== FILE UPLOAD LOADING STATE HOOK ===================

export interface UploadProgress {
  fileName: string;
  fileSize: number;
  uploadedBytes: number;
  percentage: number;
  speed: number; // bytes per second
  timeRemaining: number; // seconds
  status: 'pending' | 'uploading' | 'completed' | 'error';
  error?: string;
}

export const useFileUploadProgress = () => {
  const [uploads, setUploads] = useState<Map<string, UploadProgress>>(new Map());

  const startUpload = useCallback((fileId: string, fileName: string, fileSize: number) => {
    setUploads(prev => new Map(prev.set(fileId, {
      fileName,
      fileSize,
      uploadedBytes: 0,
      percentage: 0,
      speed: 0,
      timeRemaining: 0,
      status: 'pending',
    })));
  }, []);

  const updateProgress = useCallback((
    fileId: string, 
    uploadedBytes: number, 
    timestamp?: number
  ) => {
    setUploads(prev => {
      const current = prev.get(fileId);
      if (!current) return prev;

      const now = timestamp || Date.now();
      const percentage = Math.round((uploadedBytes / current.fileSize) * 100);
      
      // Calculate speed (moving average for smoothness)
      const timeDiff = now - (current as any).lastUpdate || 1000;
      const bytesDiff = uploadedBytes - current.uploadedBytes;
      const currentSpeed = (bytesDiff / timeDiff) * 1000; // bytes per second
      const speed = current.speed ? (current.speed * 0.8 + currentSpeed * 0.2) : currentSpeed;
      
      // Calculate time remaining
      const remainingBytes = current.fileSize - uploadedBytes;
      const timeRemaining = speed > 0 ? remainingBytes / speed : 0;

      const updated = {
        ...current,
        uploadedBytes,
        percentage,
        speed,
        timeRemaining,
        status: percentage >= 100 ? 'completed' : 'uploading',
        lastUpdate: now,
      } as UploadProgress & { lastUpdate: number };

      return new Map(prev.set(fileId, updated));
    });
  }, []);

  const setUploadError = useCallback((fileId: string, error: string) => {
    setUploads(prev => {
      const current = prev.get(fileId);
      if (!current) return prev;

      return new Map(prev.set(fileId, {
        ...current,
        status: 'error',
        error,
      }));
    });
  }, []);

  const removeUpload = useCallback((fileId: string) => {
    setUploads(prev => {
      const next = new Map(prev);
      next.delete(fileId);
      return next;
    });
  }, []);

  const clearCompleted = useCallback(() => {
    setUploads(prev => {
      const next = new Map();
      prev.forEach((upload, fileId) => {
        if (upload.status !== 'completed') {
          next.set(fileId, upload);
        }
      });
      return next;
    });
  }, []);

  const clearAll = useCallback(() => {
    setUploads(new Map());
  }, []);

  return {
    uploads: Array.from(uploads.values()),
    uploadsMap: uploads,
    startUpload,
    updateProgress,
    setUploadError,
    removeUpload,
    clearCompleted,
    clearAll,
    isAnyUploading: Array.from(uploads.values()).some(u => u.status === 'uploading'),
    totalProgress: uploads.size > 0 
      ? Array.from(uploads.values()).reduce((sum, u) => sum + u.percentage, 0) / uploads.size 
      : 0,
  };
};

// =================== DEBOUNCED LOADING STATE HOOK ===================

export interface UseDebouncedLoadingOptions {
  delay?: number;
  minDuration?: number;
}

export const useDebouncedLoading = (
  isLoading: boolean, 
  options: UseDebouncedLoadingOptions = {}
) => {
  const { delay = 200, minDuration = 500 } = options;
  const [debouncedLoading, setDebouncedLoading] = useState(false);
  const [loadingStartTime, setLoadingStartTime] = useState<number | null>(null);

  useEffect(() => {
    if (isLoading) {
      // Debounce showing loading state
      const showTimer = setTimeout(() => {
        setDebouncedLoading(true);
        setLoadingStartTime(Date.now());
      }, delay);

      return () => clearTimeout(showTimer);
    } else {
      // Ensure minimum loading duration
      if (loadingStartTime && debouncedLoading) {
        const elapsed = Date.now() - loadingStartTime;
        const remaining = Math.max(0, minDuration - elapsed);

        if (remaining > 0) {
          const hideTimer = setTimeout(() => {
            setDebouncedLoading(false);
            setLoadingStartTime(null);
          }, remaining);

          return () => clearTimeout(hideTimer);
        } else {
          setDebouncedLoading(false);
          setLoadingStartTime(null);
        }
      } else {
        setDebouncedLoading(false);
        setLoadingStartTime(null);
      }
    }
  }, [isLoading, delay, minDuration, loadingStartTime, debouncedLoading]);

  return debouncedLoading;
};