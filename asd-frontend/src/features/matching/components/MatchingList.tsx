import { chakra, VStack, Spinner, Alert, Text } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useEffect, useRef } from "react";
import { MatchingListGrid } from "./MatchingListGrid";
import { MatchingListControls } from "./MatchingListControls";
import { useGetMatchingDisplayInfinite, useSearchMatching } from "../api";
import type { UserRole, ProfessionalCard as ProfessionalCardData, ParentNeedCard as ParentNeedCardData, SearchParams } from "../types";

interface MatchingListProps extends HTMLChakraProps<"div"> {
  userRole: UserRole;
  onCardClick?: (id: string) => void;
  onChatClick?: (targetUser: { id: string; name: string; avatar: string; role: 'parent' | 'professional' }) => void;
  searchParams?: SearchParams;
}

const MatchingList: FC<MatchingListProps> = (props) => {
  const { userRole, onCardClick, onChatClick, searchParams, ...rest } = props;
  
  // Use search API if search parameters are provided, otherwise use display API
  const useSearchMode = !!searchParams;
  
  // Search mode - use search API with filters
  const searchQuery = useSearchMatching(
    searchParams || { userRole, page: 1, limit: 20 }
  );
  
  // Display mode - use infinite scroll API
  const displayQuery = useGetMatchingDisplayInfinite(userRole);
  
  // Choose which query to use based on mode
  const activeQuery = useSearchMode ? {
    data: searchQuery.data ? { pages: [searchQuery.data], pageParams: [1] } : undefined,
    error: searchQuery.error,
    fetchNextPage: () => {}, // Not used in search mode
    hasNextPage: false, // Search mode doesn't use infinite scroll
    isFetching: searchQuery.isFetching,
    isFetchingNextPage: false,
    status: searchQuery.status,
  } : displayQuery;
  
  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    status,
  } = activeQuery;

  // Ref for the load more trigger element
  const loadMoreRef = useRef<HTMLDivElement>(null);

  // Simple intersection observer for infinite scroll (only in display mode)
  useEffect(() => {
    if (useSearchMode) return; // Skip infinite scroll in search mode
    
    const loadMoreElement = loadMoreRef.current;
    if (!loadMoreElement || !hasNextPage || isFetching) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const target = entries[0];
        if (target?.isIntersecting) {
          fetchNextPage();
        }
      },
      {
        threshold: 0,
        rootMargin: '100px',
      }
    );

    observer.observe(loadMoreElement);

    return () => {
      observer.disconnect();
    };
  }, [useSearchMode, hasNextPage, isFetching, fetchNextPage]);

  // Loading state for initial load
  if (status === 'pending') {
    return (
      <VStack justify="center" align="center" minH="200px" gap="4">
        <Spinner size="lg" color="brand.500" />
        <Text color="gray.600">加载匹配信息中...</Text>
      </VStack>
    );
  }

  // Error state
  if (status === 'error') {
    return (
      <Alert.Root status="error" borderRadius="md">
        <VStack gap="2" align="start">
          <Text fontWeight="600">加载失败</Text>
          <Text fontSize="sm">
            {error instanceof Error ? error.message : '请检查网络连接后重试'}
          </Text>
        </VStack>
      </Alert.Root>
    );
  }

  // Flatten all pages data
  const allItems = data?.pages.flatMap(page => page.data) || [];
  const typedAllItems = allItems as (ProfessionalCardData | ParentNeedCardData)[];

  // Empty state
  if (allItems.length === 0) {
    const isSearch = useSearchMode;
    return (
      <VStack justify="center" align="center" minH="200px" gap="4">
        <Text fontSize="lg" fontWeight="600" color="gray.500">
          {isSearch 
            ? '没有找到匹配的结果'
            : userRole === 'professional' 
              ? '暂无家长需求' 
              : '暂无专业顾问'
          }
        </Text>
        <Text fontSize="sm" color="gray.500" textAlign="center">
          {isSearch
            ? '请尝试调整筛选条件或稍后再试'
            : userRole === 'professional' 
              ? '目前没有匹配的家长需求，请稍后再来查看'
              : '目前没有匹配的专业顾问，请稍后再来查看'
          }
        </Text>
      </VStack>
    );
  }

  return (
    <chakra.div {...rest}>
      <VStack gap="4" align="stretch">
        {/* Cards Grid */}
        <MatchingListGrid
          userRole={userRole}
          items={typedAllItems}
          onCardClick={onCardClick}
          onChatClick={onChatClick}
        />

        {/* Load More Controls and Summary */}
        <chakra.div ref={loadMoreRef}>
          <MatchingListControls
            useSearchMode={useSearchMode}
            hasNextPage={hasNextPage}
            isFetchingNextPage={isFetchingNextPage}
            isFetching={isFetching}
            allItemsCount={allItems.length}
            onFetchNextPage={() => fetchNextPage()}
          />
        </chakra.div>
      </VStack>
    </chakra.div>
  );
};

export { MatchingList };