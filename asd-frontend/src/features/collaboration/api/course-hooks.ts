import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useDebouncedLoading } from '@/hooks/useLoadingStates';
import { useQueryErrorHandler, useMutationErrorHandler } from '@/hooks/useErrorHandling';
import { 
  QUERY_KEYS, 
  getCacheConfig, 
  createQueryKey, 
  invalidateQueries 
} from '@/config/cache-config';
import type { 
  Course,
  CourseCreateRequest,
  CourseUpdateRequest,
  PurchaseIntent,
  PurchaseIntentRequest,
  IntentConfirmRequest,
} from '../types';

// Real API functions using collaboration backend endpoints
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

interface GetCoursesResponse {
  courses: Course[];
  total: number;
}

interface GetPurchaseIntentsResponse {
  intents: PurchaseIntent[];
  total: number;
}

// Real API function implementations
const apiGetCourses = async (
  organizationId: string,
  filters?: { status?: 'draft' | 'published'; instructorId?: string }
): Promise<GetCoursesResponse> => {
  const queryParams = new URLSearchParams();
  if (organizationId) queryParams.append('organizationId', organizationId);
  if (filters?.status) queryParams.append('status', filters.status);
  if (filters?.instructorId) queryParams.append('instructorId', filters.instructorId);

  const response = await fetch(`${API_BASE_URL}/api/v1/collaboration/courses?${queryParams}`, {
    method: 'GET',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch courses: ${response.statusText}`);
  }

  const result = await response.json();
  if (!result.success) {
    throw new Error(result.error || 'Failed to fetch courses');
  }

  return {
    courses: result.data || [],
    total: result.pagination?.total || 0
  };
};

const apiCreateCourse = async (courseData: CourseCreateRequest): Promise<Course> => {
  const response = await fetch(`${API_BASE_URL}/api/v1/collaboration/courses`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(courseData),
  });

  if (!response.ok) {
    throw new Error(`Failed to create course: ${response.statusText}`);
  }

  const result = await response.json();
  if (!result.success) {
    throw new Error(result.error || 'Failed to create course');
  }

  return result.data;
};

const apiUpdateCourse = async (
  courseId: string, 
  updateData: CourseUpdateRequest
): Promise<Course> => {
  const response = await fetch(`${API_BASE_URL}/api/v1/collaboration/courses/${courseId}`, {
    method: 'PUT',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(updateData),
  });

  if (!response.ok) {
    throw new Error(`Failed to update course: ${response.statusText}`);
  }

  const result = await response.json();
  if (!result.success) {
    throw new Error(result.error || 'Failed to update course');
  }

  return result.data;
};

const apiGetPurchaseIntents = async (
  organizationId: string,
  userRole: 'parent' | 'professional',
  userId?: string
): Promise<GetPurchaseIntentsResponse> => {
  const queryParams = new URLSearchParams();
  queryParams.append('organizationId', organizationId);
  queryParams.append('userRole', userRole);
  if (userId) queryParams.append('userId', userId);

  const response = await fetch(`${API_BASE_URL}/api/v1/collaboration/purchase-intents?${queryParams}`, {
    method: 'GET',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch purchase intents: ${response.statusText}`);
  }

  const result = await response.json();
  if (!result.success) {
    throw new Error(result.error || 'Failed to fetch purchase intents');
  }

  return {
    intents: result.data || [],
    total: result.pagination?.total || 0
  };
};

const apiCreatePurchaseIntent = async (intentData: PurchaseIntentRequest): Promise<PurchaseIntent> => {
  const response = await fetch(`${API_BASE_URL}/api/v1/collaboration/purchase-intents`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(intentData),
  });

  if (!response.ok) {
    throw new Error(`Failed to create purchase intent: ${response.statusText}`);
  }

  const result = await response.json();
  if (!result.success) {
    throw new Error(result.error || 'Failed to create purchase intent');
  }

  return result.data;
};

const apiConfirmIntent = async (confirmData: IntentConfirmRequest): Promise<{ intentId: string; confirmed: boolean; orderId?: string }> => {
  const response = await fetch(`${API_BASE_URL}/api/v1/collaboration/purchase-intents/${confirmData.intentId}/confirm`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ confirmed: confirmData.confirmed }),
  });

  if (!response.ok) {
    throw new Error(`Failed to confirm intent: ${response.statusText}`);
  }

  const result = await response.json();
  if (!result.success) {
    throw new Error(result.error || 'Failed to confirm intent');
  }

  return result.data;
};

// =================== COURSE MANAGEMENT API HOOKS ===================

export const useGetCourses = (organizationId: string, filters?: { status?: 'draft' | 'published'; instructorId?: string }) => {
  // Optimized query key and cache config
  const queryKey = createQueryKey(QUERY_KEYS.COURSES_BY_ORG(organizationId), filters);
  const cacheConfig = getCacheConfig('COURSE_LISTINGS');

  // Error handling
  const errorHandler = useQueryErrorHandler({
    queryKey,
    retryable: true,
    userMessage: 'Failed to load courses. Please try again.',
  });

  const query = useQuery({
    queryKey,
    queryFn: () => apiGetCourses(organizationId, filters),
    enabled: !!organizationId,
    ...cacheConfig,
    onError: errorHandler.handleQueryError,
  });

  // Use debounced loading for better UX
  const debouncedLoading = useDebouncedLoading(query.isLoading, {
    delay: 200,
    minDuration: 500,
  });

  return {
    ...query,
    isLoading: debouncedLoading,
    // Enhanced loading state information
    loadingState: {
      isInitialLoading: query.isLoading && !query.data,
      isRefetching: query.isLoading && !!query.data,
      isBackground: query.isFetching && !query.isLoading,
      hasData: !!query.data,
      isEmpty: query.data?.courses?.length === 0,
    },
    // Error handling
    errorHandler,
    hasError: !!errorHandler.error,
    canRetry: errorHandler.canRetry,
    retry: errorHandler.retryQuery,
  };
};

export const useCreateCourse = () => {
  const queryClient = useQueryClient();

  // Error handling
  const errorHandler = useMutationErrorHandler({
    maxRetries: 2,
    userMessage: 'Failed to create course. Please check your input and try again.',
    onError: (error) => console.error('Course creation failed:', error),
  });
  
  const mutation = useMutation({
    mutationFn: (courseData: CourseCreateRequest) => apiCreateCourse(courseData),
    onMutate: async (variables) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ 
        queryKey: ['courses', variables.organizationId] 
      });

      // Return context for rollback
      const previousCourses = queryClient.getQueryData(['courses', variables.organizationId]);
      return { previousCourses };
    },
    onSuccess: (newCourse, variables) => {
      // Clear any existing errors
      errorHandler.clear();
      
      // Optimistic update - add new course to existing cache
      const courseListKey = createQueryKey(QUERY_KEYS.COURSES_BY_ORG(variables.organizationId));
      queryClient.setQueryData(courseListKey, (oldData: any) => {
        if (!oldData) return { courses: [newCourse], total: 1 };
        return {
          courses: [newCourse, ...oldData.courses],
          total: oldData.total + 1,
        };
      });
      
      // Set the new course in individual course cache
      queryClient.setQueryData(QUERY_KEYS.COURSE(newCourse.id), newCourse);
      
      // Use cache invalidation pattern
      invalidateQueries(queryClient, 'COURSE_MUTATIONS');
    },
    onError: (error, variables, context) => {
      // Handle error through error handler
      errorHandler.handleMutationError(error);
      
      // Rollback on error
      if (context?.previousCourses) {
        queryClient.setQueryData(['courses', variables.organizationId], context.previousCourses);
      }
    },
    onSettled: (_data, _error, variables) => {
      // Always refetch after mutation settles
      queryClient.invalidateQueries({ 
        queryKey: ['courses', variables.organizationId] 
      });
    }
  });

  // Enhanced loading state
  const debouncedLoading = useDebouncedLoading(mutation.isPending, {
    delay: 100,
    minDuration: 300,
  });

  return {
    ...mutation,
    isLoading: debouncedLoading,
    loadingState: {
      isCreating: mutation.isPending,
      hasSucceeded: mutation.isSuccess,
      hasFailed: mutation.isError,
      canRetry: mutation.isError && !mutation.isPending,
    },
    // Error handling
    errorHandler,
    hasError: !!errorHandler.error,
    canRetryError: errorHandler.canRetry,
    retryMutation: errorHandler.retry,
  };
};

export const useUpdateCourse = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ courseId, data }: { courseId: string; data: CourseUpdateRequest }) => 
      apiUpdateCourse(courseId, data),
    onMutate: async (variables) => {
      // Cancel outgoing queries for this course
      await queryClient.cancelQueries({ queryKey: ['course', variables.courseId] });
      await queryClient.cancelQueries({ queryKey: ['courses'] });

      // Get previous course data for rollback
      const previousCourse = queryClient.getQueryData<Course>(['course', variables.courseId]);
      
      // Optimistically update the course
      if (previousCourse) {
        const updatedCourse = { ...previousCourse, ...variables.data };
        queryClient.setQueryData(['course', variables.courseId], updatedCourse);
        
        // Update course in courses list cache
        queryClient.setQueriesData({ queryKey: ['courses'] }, (oldData: any) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            courses: oldData.courses?.map((course: Course) =>
              course.id === variables.courseId ? updatedCourse : course
            )
          };
        });
      }

      return { previousCourse };
    },
    onError: (_error, variables, context) => {
      // Rollback optimistic update
      if (context?.previousCourse) {
        queryClient.setQueryData(['course', variables.courseId], context.previousCourse);
      }
    },
    onSuccess: (updatedCourse, variables) => {
      // Refresh course and courses list
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      queryClient.setQueryData(['course', variables.courseId], updatedCourse);
    }
  });
};

// =================== PURCHASE INTENT API HOOKS ===================

export const useGetPurchaseIntents = (organizationId: string, userRole: 'parent' | 'professional', userId?: string) => {
  return useQuery({
    queryKey: ['purchase-intents', organizationId, userRole, userId],
    queryFn: () => apiGetPurchaseIntents(organizationId, userRole, userId),
    enabled: !!organizationId,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error) => {
      if (failureCount < 2) {
        console.warn(`Purchase intents fetch retry attempt ${failureCount + 1}:`, error);
        return true;
      }
      return false;
    }
  });
};

export const useCreatePurchaseIntent = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (intentData: PurchaseIntentRequest) => apiCreatePurchaseIntent(intentData),
    onSuccess: (_newIntent, _variables) => {
      // Refresh purchase intents list
      queryClient.invalidateQueries({ queryKey: ['purchase-intents'] });
    },
    onError: (error) => {
      console.error('Failed to create purchase intent:', error);
    }
  });
};

export const useConfirmIntent = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (confirmData: IntentConfirmRequest) => apiConfirmIntent(confirmData),
    onMutate: async (variables) => {
      // Cancel outgoing queries
      await queryClient.cancelQueries({ queryKey: ['purchase-intents'] });

      // Get previous data for rollback
      const previousIntents = queryClient.getQueryData(['purchase-intents']);
      
      // Optimistically update intent status
      queryClient.setQueriesData({ queryKey: ['purchase-intents'] }, (oldData: any) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          intents: oldData.intents?.map((intent: PurchaseIntent) =>
            intent.id === variables.intentId
              ? { ...intent, status: variables.confirmed ? 'confirmed' : 'rejected' }
              : intent
          )
        };
      });

      return { previousIntents };
    },
    onError: (_error, _variables, context) => {
      // Rollback optimistic update
      if (context?.previousIntents) {
        queryClient.setQueryData(['purchase-intents'], context.previousIntents);
      }
    },
    onSuccess: (_data, _variables) => {
      // Refresh purchase intents and orders
      queryClient.invalidateQueries({ queryKey: ['purchase-intents'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    }
  });
};