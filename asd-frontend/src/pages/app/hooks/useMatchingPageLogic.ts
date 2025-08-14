import { useEffect } from "react";
import { useMatchingStore } from "../../../features/matching/store/matchingStore";
import { useMatchingAIStore } from "../../../features/matching/store/matchingAIStore";
import { useChatTabsStore } from "../../../features/matching/store/chatTabsStore";
import { useFilterUrl } from "../../../features/matching/hooks/useFilterUrl";
import { useSearchMatching, useAISearch, useSearchSuggestions, useSearchHistory } from "../../../features/matching/api";
import type { UserRole, FilterParams } from "../../../features/matching/types";

export const useMatchingPageLogic = (userRole: UserRole) => {
  // Store hooks
  const { 
    activeFilters, 
    setActiveFilters, 
    addToHistory,
    clearFilters 
  } = useMatchingStore();

  // AI Search store
  const {
    isAISearchMode,
    currentAIQuery,
    aiSearchResults,
    aiReasoning,
    searchMetadata,
    isSearching,
    searchError,
    aiSearchHistory,
    setAISearchMode,
    setCurrentAIQuery,
    addToSearchHistory,
    setAISearchResults,
    setSearching,
    setSearchError,
    clearAISearchResults
  } = useMatchingAIStore();
  
  // Chat tabs store
  const { addTab } = useChatTabsStore();
  
  // URL synchronization
  const { filtersFromUrl, updateUrl, clearUrl } = useFilterUrl();

  // AI Search hooks
  const aiSearchMutation = useAISearch();
  const { data: searchSuggestions = [] } = useSearchSuggestions(currentAIQuery);
  const { data: searchHistory = [] } = useSearchHistory();
  
  // Sync URL params with store on component mount
  useEffect(() => {
    if (Object.keys(filtersFromUrl).length > 0) {
      setActiveFilters(filtersFromUrl);
    }
  }, [filtersFromUrl, setActiveFilters]);

  const handleCardClick = (id: string) => {
    console.log('Card clicked:', id);
    // TODO: Navigate to detail page or open modal
  };

  const handleFiltersChange = (filters: FilterParams) => {
    console.log('Filters changed:', filters);
    
    // Update store
    setActiveFilters(filters);
    
    // Update URL
    updateUrl(filters);
    
    // Add to history if filters are not empty
    if (Object.keys(filters).length > 0) {
      addToHistory(filters);
    }
  };

  const handleRemoveFilter = (key: keyof FilterParams) => {
    const newFilters = { ...activeFilters };
    delete newFilters[key];
    handleFiltersChange(newFilters);
  };

  const handleClearAllFilters = () => {
    clearFilters();
    clearUrl();
  };

  const handleChatClick = (targetUser: { id: string; name: string; avatar: string; role: 'parent' | 'professional' }) => {
    console.log('Chat clicked:', targetUser);
    addTab(targetUser);
  };

  // AI Search handlers
  const handleAISearch = async (query: string) => {
    if (!query.trim()) return;

    setCurrentAIQuery(query);
    addToSearchHistory(query);
    setSearching(true);
    setSearchError(null);

    try {
      const response = await aiSearchMutation.mutateAsync({
        query: query.trim(),
        userRole,
        context: {
          previousSearches: aiSearchHistory,
          userPreferences: activeFilters,
        }
      });

      setAISearchResults(
        response.professionals || [],
        response.reasoning || [],
        response.searchMetadata
      );
    } catch (error) {
      console.error('AI搜索失败:', error);
      setSearchError(error instanceof Error ? error.message : '搜索失败，请稍后重试');
    }
  };

  const handleToggleSearchMode = () => {
    const newMode = !isAISearchMode;
    setAISearchMode(newMode);
    
    if (newMode) {
      // Switching to AI search mode
      clearAISearchResults();
    } else {
      // Switching back to traditional search
      clearAISearchResults();
    }
  };

  const handleRetryAISearch = () => {
    if (currentAIQuery) {
      handleAISearch(currentAIQuery);
    }
  };

  // Determine if any filters are active (non-empty)
  const hasActiveFilters = Object.values(activeFilters).some(value => {
    if (Array.isArray(value)) return value.length > 0;
    if (typeof value === 'string') return value.length > 0;
    return value !== undefined && value !== null;
  });

  // Check if search is in progress (only when filters are active)
  const searchQuery = useSearchMatching(
    hasActiveFilters ? { userRole, ...activeFilters, page: 1, limit: 20 } : { userRole, page: 1, limit: 20 }
  );
  
  const isTraditionalSearching = hasActiveFilters && searchQuery.isFetching;

  return {
    // State
    activeFilters,
    isAISearchMode,
    currentAIQuery,
    aiSearchResults,
    aiReasoning,
    searchMetadata,
    isSearching,
    searchError,
    searchHistory,
    searchSuggestions,
    hasActiveFilters,
    isTraditionalSearching,
    // Handlers
    handleCardClick,
    handleFiltersChange,
    handleRemoveFilter,
    handleClearAllFilters,
    handleChatClick,
    handleAISearch,
    handleToggleSearchMode,
    handleRetryAISearch,
    setCurrentAIQuery,
  };
};