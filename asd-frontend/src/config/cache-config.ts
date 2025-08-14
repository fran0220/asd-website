import { QueryClient } from '@tanstack/react-query';

// =================== CACHE CONFIGURATION ===================

export interface CacheConfig {
  staleTime: number;
  gcTime: number;
  refetchOnWindowFocus?: boolean;
  refetchOnReconnect?: boolean;
  refetchInterval?: number;
  retry?: number | ((failureCount: number, error: unknown) => boolean);
}

export const CACHE_CONFIGS = {
  // User data - changes rarely
  USER_DATA: {
    staleTime: 15 * 60 * 1000, // 15 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
    retry: 2,
  } as CacheConfig,

  // Organization data - changes occasionally
  ORGANIZATION_DATA: {
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 20 * 60 * 1000, // 20 minutes
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
    retry: 2,
  } as CacheConfig,

  // Course listings - changes moderately
  COURSE_LISTINGS: {
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    retry: 3,
  } as CacheConfig,

  // Course details - changes occasionally
  COURSE_DETAILS: {
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 15 * 60 * 1000, // 15 minutes
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
    retry: 2,
  } as CacheConfig,

  // Analysis results - rarely changes once complete
  ANALYSIS_RESULTS: {
    staleTime: 60 * 60 * 1000, // 1 hour
    gcTime: 24 * 60 * 60 * 1000, // 24 hours
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: 1,
  } as CacheConfig,

  // Real-time data - needs frequent updates
  REAL_TIME_DATA: {
    staleTime: 30 * 1000, // 30 seconds
    gcTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    refetchInterval: 60 * 1000, // Poll every minute
    retry: 5,
  } as CacheConfig,

  // Chat messages - moderate freshness needs
  CHAT_MESSAGES: {
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    retry: 3,
  } as CacheConfig,

  // File uploads - ephemeral data
  FILE_UPLOADS: {
    staleTime: 0, // Always stale
    gcTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: 0,
  } as CacheConfig,

  // Static data - changes very rarely
  STATIC_DATA: {
    staleTime: 24 * 60 * 60 * 1000, // 24 hours
    gcTime: 7 * 24 * 60 * 60 * 1000, // 7 days
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: 1,
  } as CacheConfig,
} as const;

// =================== QUERY KEY PATTERNS ===================

export const QUERY_KEYS = {
  // User-related queries
  USER: ['user'] as const,
  USER_PROFILE: (userId: string) => ['user', 'profile', userId] as const,
  USER_PREFERENCES: (userId: string) => ['user', 'preferences', userId] as const,

  // Organization-related queries
  ORGANIZATIONS: ['organizations'] as const,
  ORGANIZATION: (orgId: string) => ['organizations', orgId] as const,
  ORGANIZATION_MEMBERS: (orgId: string) => ['organizations', orgId, 'members'] as const,
  ORGANIZATION_INVITATIONS: (orgId: string) => ['organizations', orgId, 'invitations'] as const,

  // Course-related queries
  COURSES: ['courses'] as const,
  COURSES_BY_ORG: (orgId: string, filters?: object) => 
    ['courses', 'organization', orgId, ...(filters ? [filters] : [])] as const,
  COURSE: (courseId: string) => ['courses', courseId] as const,
  COURSE_SESSIONS: (courseId: string) => ['courses', courseId, 'sessions'] as const,

  // Analysis-related queries
  ANALYSES: ['analyses'] as const,
  ANALYSIS: (analysisId: string) => ['analyses', analysisId] as const,
  ANALYSIS_RESULTS: (analysisId: string) => ['analyses', analysisId, 'results'] as const,
  ANALYSIS_HISTORY: (userId: string) => ['analyses', 'history', userId] as const,

  // Chat-related queries
  CHATS: ['chats'] as const,
  CHAT: (chatId: string) => ['chats', chatId] as const,
  CHAT_MESSAGES: (chatId: string) => ['chats', chatId, 'messages'] as const,
  CHAT_PARTICIPANTS: (chatId: string) => ['chats', chatId, 'participants'] as const,

  // File-related queries
  FILES: ['files'] as const,
  FILE: (fileId: string) => ['files', fileId] as const,
  FILE_UPLOADS: ['files', 'uploads'] as const,

  // Purchase intent queries
  PURCHASE_INTENTS: ['purchase-intents'] as const,
  PURCHASE_INTENT: (intentId: string) => ['purchase-intents', intentId] as const,
  PURCHASE_INTENTS_BY_ORG: (orgId: string, userRole: string, userId?: string) =>
    ['purchase-intents', 'organization', orgId, userRole, ...(userId ? [userId] : [])] as const,
} as const;

// =================== CACHE INVALIDATION PATTERNS ===================

export const INVALIDATION_PATTERNS = {
  // When a course is created/updated/deleted
  COURSE_MUTATIONS: {
    invalidate: [
      QUERY_KEYS.COURSES,
      // Will invalidate all course-related queries
    ],
    exact: false,
  },

  // When user profile is updated
  USER_PROFILE_MUTATIONS: {
    invalidate: [
      QUERY_KEYS.USER,
    ],
    exact: false,
  },

  // When organization membership changes
  ORGANIZATION_MEMBERSHIP_MUTATIONS: {
    invalidate: [
      QUERY_KEYS.ORGANIZATIONS,
      QUERY_KEYS.COURSES, // Courses might change based on membership
    ],
    exact: false,
  },

  // When analysis is completed
  ANALYSIS_COMPLETION: {
    invalidate: [
      QUERY_KEYS.ANALYSES,
    ],
    exact: false,
  },

  // When chat message is sent
  CHAT_MESSAGE_MUTATIONS: {
    invalidate: [
      QUERY_KEYS.CHATS,
    ],
    exact: false,
  },
} as const;

// =================== QUERY CLIENT CONFIGURATION ===================

export const createQueryClient = (): QueryClient => {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Global defaults
        staleTime: 2 * 60 * 1000, // 2 minutes default
        gcTime: 10 * 60 * 1000, // 10 minutes default
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
        retry: (failureCount, error) => {
          // Don't retry on 4xx errors (client errors)
          if (error && typeof error === 'object' && 'status' in error) {
            const status = (error as any).status;
            if (status >= 400 && status < 500) {
              return false;
            }
          }
          return failureCount < 3;
        },
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      },
      mutations: {
        retry: (failureCount, error) => {
          // Don't retry mutations on client errors
          if (error && typeof error === 'object' && 'status' in error) {
            const status = (error as any).status;
            if (status >= 400 && status < 500 && status !== 408) {
              return false;
            }
          }
          return failureCount < 2;
        },
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
      },
    },
  });
};

// =================== CACHE OPTIMIZATION UTILITIES ===================

export const createQueryKey = (
  baseKey: readonly string[], 
  params?: Record<string, any>
): string[] => {
  const key = [...baseKey];
  
  if (params) {
    // Sort params for consistent cache keys
    const sortedParams = Object.keys(params)
      .sort()
      .reduce((sorted, k) => {
        if (params[k] !== undefined && params[k] !== null) {
          sorted[k] = params[k];
        }
        return sorted;
      }, {} as Record<string, any>);
    
    if (Object.keys(sortedParams).length > 0) {
      key.push(sortedParams);
    }
  }
  
  return key;
};

export const getCacheConfig = (pattern: keyof typeof CACHE_CONFIGS): CacheConfig => {
  return CACHE_CONFIGS[pattern];
};

export const prefetchQuery = async (
  queryClient: QueryClient,
  queryKey: readonly string[],
  queryFn: () => Promise<any>,
  config?: Partial<CacheConfig>
) => {
  await queryClient.prefetchQuery({
    queryKey,
    queryFn,
    ...config,
  });
};

export const invalidateQueries = (
  queryClient: QueryClient,
  pattern: keyof typeof INVALIDATION_PATTERNS
) => {
  const config = INVALIDATION_PATTERNS[pattern];
  
  config.invalidate.forEach(queryKey => {
    queryClient.invalidateQueries({
      queryKey,
      exact: config.exact,
    });
  });
};

// =================== BACKGROUND SYNC UTILITIES ===================

export const setupBackgroundSync = (queryClient: QueryClient) => {
  // Prefetch critical data on app load
  const prefetchCriticalData = async () => {
    // This would be implemented based on user context
    // Example: prefetch user profile, active organization, etc.
  };

  // Background refetch for real-time data
  const setupRealTimeRefetch = () => {
    setInterval(() => {
      // Refetch real-time queries that are currently active
      queryClient.refetchQueries({
        queryKey: ['real-time'],
        type: 'active',
      });
    }, 30000); // Every 30 seconds
  };

  // Cleanup stale data periodically
  const setupPeriodicCleanup = () => {
    setInterval(() => {
      queryClient.clear(); // Clear unused cache entries
    }, 5 * 60 * 1000); // Every 5 minutes
  };

  return {
    prefetchCriticalData,
    setupRealTimeRefetch,
    setupPeriodicCleanup,
  };
};

// =================== CACHE PERSISTENCE ===================

export const setupCachePersistence = (queryClient: QueryClient) => {
  // Save critical cache data to localStorage
  const persistCache = () => {
    const criticalQueries = [
      'user',
      'organizations',
      'preferences',
    ];

    criticalQueries.forEach(queryKey => {
      const queryData = queryClient.getQueryData([queryKey]);
      if (queryData) {
        try {
          localStorage.setItem(`cache_${queryKey}`, JSON.stringify({
            data: queryData,
            timestamp: Date.now(),
          }));
        } catch (error) {
          console.warn('Failed to persist cache for', queryKey, error);
        }
      }
    });
  };

  // Restore cache data from localStorage
  const restoreCache = () => {
    const criticalQueries = [
      'user',
      'organizations', 
      'preferences',
    ];

    criticalQueries.forEach(queryKey => {
      try {
        const cached = localStorage.getItem(`cache_${queryKey}`);
        if (cached) {
          const { data, timestamp } = JSON.parse(cached);
          
          // Only restore if less than 30 minutes old
          if (Date.now() - timestamp < 30 * 60 * 1000) {
            queryClient.setQueryData([queryKey], data);
          } else {
            localStorage.removeItem(`cache_${queryKey}`);
          }
        }
      } catch (error) {
        console.warn('Failed to restore cache for', queryKey, error);
        localStorage.removeItem(`cache_${queryKey}`);
      }
    });
  };

  return {
    persistCache,
    restoreCache,
  };
};