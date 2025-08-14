import { useInfiniteQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import type { PaymentRecord, EarningsDetail, EarningsFilter } from '../types';

// Pagination parameters
export interface PaginationParams {
  page: number;
  limit: number;
  offset?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  currentPage: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

// Mock paginated API functions
const mockGetPaginatedPaymentHistory = async (
  organizationId: string, 
  parentId?: string,
  params: PaginationParams = { page: 1, limit: 20 }
): Promise<PaginatedResponse<PaymentRecord>> => {
  await new Promise(resolve => setTimeout(resolve, 800));
  
  // Mock empty data for now
  return {
    data: [],
    total: 0,
    currentPage: params.page,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: params.page > 1
  };
};

const mockGetPaginatedEarningsDetails = async (
  organizationId: string,
  filters?: EarningsFilter,
  params: PaginationParams = { page: 1, limit: 20 }
): Promise<PaginatedResponse<EarningsDetail>> => {
  await new Promise(resolve => setTimeout(resolve, 900));
  
  // Mock empty data for now
  return {
    data: [],
    total: 0,
    currentPage: params.page,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: params.page > 1
  };
};

/**
 * Infinite scroll hook for payment history
 */
export const useInfinitePaymentHistory = (
  organizationId: string, 
  parentId?: string,
  options?: {
    limit?: number;
    enabled?: boolean;
  }
) => {
  const { limit = 20, enabled = true } = options || {};

  return useInfiniteQuery({
    queryKey: ['payments', 'infinite', organizationId, parentId, limit],
    queryFn: async ({ pageParam }) => {
      return mockGetPaginatedPaymentHistory(organizationId, parentId, {
        page: pageParam,
        limit
      });
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage, _allPages) => {
      return lastPage.hasNextPage ? lastPage.currentPage + 1 : undefined;
    },
    getPreviousPageParam: (firstPage, _allPages) => {
      return firstPage.hasPreviousPage ? firstPage.currentPage - 1 : undefined;
    },
    enabled: enabled && !!organizationId,
    staleTime: 3 * 60 * 1000, // 3 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: false, // Disable for infinite queries
    retry: (failureCount, error) => {
      if (failureCount < 2) {
        console.warn(`Infinite payment history retry attempt ${failureCount + 1}:`, error);
        return true;
      }
      return false;
    }
  });
};

/**
 * Infinite scroll hook for earnings details
 */
export const useInfiniteEarningsDetails = (
  organizationId: string,
  filters?: EarningsFilter,
  options?: {
    limit?: number;
    enabled?: boolean;
  }
) => {
  const { limit = 20, enabled = true } = options || {};

  return useInfiniteQuery({
    queryKey: ['earnings', 'details', 'infinite', organizationId, filters, limit],
    queryFn: async ({ pageParam }) => {
      return mockGetPaginatedEarningsDetails(organizationId, filters, {
        page: pageParam,
        limit
      });
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage, _allPages) => {
      return lastPage.hasNextPage ? lastPage.currentPage + 1 : undefined;
    },
    getPreviousPageParam: (firstPage, _allPages) => {
      return firstPage.hasPreviousPage ? firstPage.currentPage - 1 : undefined;
    },
    enabled: enabled && !!organizationId,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 8 * 60 * 1000, // 8 minutes
    refetchOnWindowFocus: false, // Disable for infinite queries
    retry: (failureCount, error) => {
      if (failureCount < 2) {
        console.warn(`Infinite earnings details retry attempt ${failureCount + 1}:`, error);
        return true;
      }
      return false;
    }
  });
};

/**
 * Hook that flattens infinite query data into a simple array
 */
export const useFlattenedInfiniteData = <T>(
  infiniteQuery: {
    data?: { pages: PaginatedResponse<T>[] };
    isLoading: boolean;
    error: any;
  }
) => {
  const flatData = useMemo(() => {
    if (!infiniteQuery.data?.pages) return [];
    return infiniteQuery.data.pages.flatMap(page => page.data);
  }, [infiniteQuery.data?.pages]);

  const totalCount = useMemo(() => {
    if (!infiniteQuery.data?.pages || infiniteQuery.data.pages.length === 0) return 0;
    return infiniteQuery.data.pages[0].total;
  }, [infiniteQuery.data?.pages]);

  const hasLoadedData = useMemo(() => {
    return flatData.length > 0;
  }, [flatData.length]);

  return {
    data: flatData,
    totalCount,
    hasLoadedData,
    isLoading: infiniteQuery.isLoading,
    error: infiniteQuery.error
  };
};

/**
 * Traditional paginated hook for payment history (alternative to infinite scroll)
 */
export const usePaginatedPaymentHistory = (
  organizationId: string,
  parentId?: string,
  page: number = 1,
  limit: number = 20
) => {
  return useInfiniteQuery({
    queryKey: ['payments', 'paginated', organizationId, parentId, page, limit],
    queryFn: async () => {
      return mockGetPaginatedPaymentHistory(organizationId, parentId, { page, limit });
    },
    initialPageParam: 1,
    getNextPageParam: () => undefined, // Disable infinite behavior
    enabled: !!organizationId,
    staleTime: 3 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: (failureCount, error) => {
      if (failureCount < 2) {
        console.warn(`Paginated payment history retry attempt ${failureCount + 1}:`, error);
        return true;
      }
      return false;
    }
  });
};

/**
 * Traditional paginated hook for earnings details
 */
export const usePaginatedEarningsDetails = (
  organizationId: string,
  filters?: EarningsFilter,
  page: number = 1,
  limit: number = 20
) => {
  return useInfiniteQuery({
    queryKey: ['earnings', 'details', 'paginated', organizationId, filters, page, limit],
    queryFn: async () => {
      return mockGetPaginatedEarningsDetails(organizationId, filters, { page, limit });
    },
    initialPageParam: 1,
    getNextPageParam: () => undefined, // Disable infinite behavior
    enabled: !!organizationId,
    staleTime: 2 * 60 * 1000,
    gcTime: 8 * 60 * 1000,
    retry: (failureCount, error) => {
      if (failureCount < 2) {
        console.warn(`Paginated earnings details retry attempt ${failureCount + 1}:`, error);
        return true;
      }
      return false;
    }
  });
};

/**
 * Lazy loading hook that loads data only when requested
 */
export const useLazyFinancialData = () => {
  const loadPaymentHistory = (organizationId: string, parentId?: string) => {
    return mockGetPaginatedPaymentHistory(organizationId, parentId, { page: 1, limit: 20 });
  };

  const loadEarningsDetails = (organizationId: string, filters?: EarningsFilter) => {
    return mockGetPaginatedEarningsDetails(organizationId, filters, { page: 1, limit: 20 });
  };

  return {
    loadPaymentHistory,
    loadEarningsDetails
  };
};

/**
 * Utility function to determine if more data should be loaded based on scroll position
 */
export const useInfiniteScrollTrigger = (
  hasNextPage?: boolean,
  isFetchingNextPage?: boolean,
  threshold: number = 0.8
) => {
  const shouldLoadMore = useMemo(() => {
    if (!hasNextPage || isFetchingNextPage) return false;

    // Check if user has scrolled past threshold
    const scrolled = (window.innerHeight + window.scrollY) / document.body.offsetHeight;
    return scrolled > threshold;
  }, [hasNextPage, isFetchingNextPage, threshold]);

  return shouldLoadMore;
};

/**
 * Virtual scrolling hook for large datasets
 */
export const useVirtualScrolling = <T>(
  items: T[],
  itemHeight: number,
  containerHeight: number,
  overscan: number = 5
) => {
  const startIndex = useMemo(() => {
    const scrollTop = window.scrollY || 0;
    const start = Math.floor(scrollTop / itemHeight) - overscan;
    return Math.max(0, start);
  }, [itemHeight, overscan]);

  const endIndex = useMemo(() => {
    const visibleCount = Math.ceil(containerHeight / itemHeight);
    const end = startIndex + visibleCount + overscan * 2;
    return Math.min(items.length, end);
  }, [startIndex, containerHeight, itemHeight, overscan, items.length]);

  const visibleItems = useMemo(() => {
    return items.slice(startIndex, endIndex).map((item, index) => ({
      item,
      index: startIndex + index,
      style: {
        position: 'absolute' as const,
        top: (startIndex + index) * itemHeight,
        height: itemHeight
      }
    }));
  }, [items, startIndex, endIndex, itemHeight]);

  const totalHeight = items.length * itemHeight;

  return {
    visibleItems,
    totalHeight,
    startIndex,
    endIndex
  };
};