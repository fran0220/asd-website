import { chakra, VStack, Box } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { MatchingList } from "../../../features/matching/components/MatchingList";
import { FilterControls } from "../../../features/matching/components/FilterControls";
import { FilterTags } from "../../../features/matching/components/FilterTags";
import { AISearchInput } from "../../../features/matching/components/AISearchInput";
import { AISearchResults } from "../../../features/matching/components/AISearchResults";
import type { UserRole, FilterParams } from "../../../features/matching/types";

interface MatchingPageContentProps extends HTMLChakraProps<"div"> {
  userRole: UserRole;
  isAISearchMode: boolean;
  activeFilters: FilterParams;
  hasActiveFilters: boolean;
  isTraditionalSearching: boolean;
  // AI Search props
  currentAIQuery: string;
  aiSearchResults: any[] | null;
  aiReasoning: any[];
  searchMetadata: any;
  isSearching: boolean;
  searchError: string | null;
  searchHistory: string[];
  searchSuggestions: string[];
  // Event handlers
  onFiltersChange: (filters: FilterParams) => void;
  onRemoveFilter: (key: keyof FilterParams) => void;
  onClearAllFilters: () => void;
  onCardClick: (id: string) => void;
  onChatClick: (targetUser: { id: string; name: string; avatar: string; role: 'parent' | 'professional' }) => void;
  onAISearch: (query: string) => Promise<void>;
  onRetryAISearch: () => void;
  setCurrentAIQuery: (query: string) => void;
}

const MatchingPageContent: FC<MatchingPageContentProps> = (props) => {
  const {
    userRole,
    isAISearchMode,
    activeFilters,
    hasActiveFilters,
    isTraditionalSearching,
    currentAIQuery,
    aiSearchResults,
    aiReasoning,
    searchMetadata,
    isSearching,
    searchError,
    searchHistory,
    searchSuggestions,
    onFiltersChange,
    onRemoveFilter,
    onClearAllFilters,
    onCardClick,
    onChatClick,
    onAISearch,
    onRetryAISearch,
    setCurrentAIQuery,
    ...rest
  } = props;

  return (
    <chakra.div {...rest}>
      <VStack gap="6" align="stretch">
        {/* AI Search Input - Only show in AI mode */}
        {isAISearchMode && (
          <AISearchInput
            onSearch={onAISearch}
            isSearching={isSearching}
            searchHistory={searchHistory}
            searchSuggestions={searchSuggestions}
            onSuggestionSelect={(suggestion) => {
              setCurrentAIQuery(suggestion);
              onAISearch(suggestion);
            }}
            onHistorySelect={(historyItem) => {
              setCurrentAIQuery(historyItem);
              onAISearch(historyItem);
            }}
          />
        )}

        {/* Traditional Filter Controls - Only show in traditional mode */}
        {!isAISearchMode && (
          <>
            <FilterControls 
              userRole={userRole}
              onFiltersChange={onFiltersChange}
              initialFilters={activeFilters}
              isSearching={isTraditionalSearching}
            />

            {/* Active Filter Tags */}
            <FilterTags
              filters={activeFilters}
              userRole={userRole}
              onRemoveFilter={onRemoveFilter}
              onClearAll={onClearAllFilters}
            />
          </>
        )}

        {/* Results Display */}
        {isAISearchMode ? (
          // AI Search Results
          aiSearchResults && aiSearchResults.length > 0 ? (
            <AISearchResults
              results={aiSearchResults}
              reasoning={aiReasoning || []}
              metadata={searchMetadata!}
              userRole={userRole}
              isLoading={isSearching}
              error={searchError}
              onRetry={onRetryAISearch}
              onCardClick={onCardClick}
              onChatClick={onChatClick}
            />
          ) : isSearching ? (
            <AISearchResults
              results={[]}
              reasoning={[]}
              metadata={{} as any}
              userRole={userRole}
              isLoading={true}
              onCardClick={onCardClick}
              onChatClick={onChatClick}
            />
          ) : searchError ? (
            <AISearchResults
              results={[]}
              reasoning={[]}
              metadata={{} as any}
              userRole={userRole}
              error={searchError}
              onRetry={onRetryAISearch}
              onCardClick={onCardClick}
              onChatClick={onChatClick}
            />
          ) : currentAIQuery ? (
            <AISearchResults
              results={[]}
              reasoning={[]}
              metadata={{} as any}
              userRole={userRole}
              onCardClick={onCardClick}
              onChatClick={onChatClick}
            />
          ) : (
            <Box textAlign="center" py="12">
              <chakra.p color="gray.500" mb="4">
                使用自然语言描述您的需求，AI将为您找到最合适的{userRole === 'parent' ? '专业人员' : '家长需求'}
              </chakra.p>
              <chakra.p color="gray.400" fontSize="sm">
                例如：找一位数学老师帮助8岁孩子提高计算能力
              </chakra.p>
            </Box>
          )
        ) : (
          // Traditional Matching List
          <MatchingList 
            userRole={userRole}
            onCardClick={onCardClick}
            onChatClick={onChatClick}
            searchParams={hasActiveFilters ? { userRole, ...activeFilters } : undefined}
          />
        )}
      </VStack>
    </chakra.div>
  );
};

export { MatchingPageContent };