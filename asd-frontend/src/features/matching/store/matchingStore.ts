import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import type { FilterParams } from '../types';

interface MatchingStore {
  // UI state
  isRefreshing: boolean;
  lastRefreshTime: string | null;
  isFilterPanelOpen: boolean;
  
  // Filters state
  activeFilters: FilterParams;
  filterHistory: FilterParams[];
  
  // Legacy filters (kept for compatibility)
  sortBy: 'smart' | 'distance' | 'price' | 'rating';
  filterLocation: string | null;
  
  // Actions
  setIsRefreshing: (isRefreshing: boolean) => void;
  setLastRefreshTime: (time: string) => void;
  toggleFilterPanel: () => void;
  setActiveFilters: (filters: FilterParams) => void;
  clearFilters: () => void;
  addToHistory: (filters: FilterParams) => void;
  applyHistoryFilters: (index: number) => void;
  
  // Legacy actions (kept for compatibility)
  setSortBy: (sortBy: MatchingStore['sortBy']) => void;
  setFilterLocation: (location: string | null) => void;
  
  // Clear state
  clearMatchingState: () => void;
}

export const useMatchingStore = create<MatchingStore>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state
        isRefreshing: false,
        lastRefreshTime: null,
        isFilterPanelOpen: false,
        activeFilters: {},
        filterHistory: [],
        sortBy: 'smart',
        filterLocation: null,

        // Actions
        setIsRefreshing: (isRefreshing) => 
          set({ isRefreshing }, false, 'setIsRefreshing'),
        
        setLastRefreshTime: (lastRefreshTime) => 
          set({ lastRefreshTime }, false, 'setLastRefreshTime'),
        
        toggleFilterPanel: () => 
          set((state) => ({ isFilterPanelOpen: !state.isFilterPanelOpen }), false, 'toggleFilterPanel'),
        
        setActiveFilters: (activeFilters) => 
          set({ activeFilters }, false, 'setActiveFilters'),
        
        clearFilters: () => 
          set({ activeFilters: {} }, false, 'clearFilters'),
        
        addToHistory: (filters) =>
          set((state) => {
            // Don't add empty filters or duplicates
            if (Object.keys(filters).length === 0) return state;
            
            const isDuplicate = state.filterHistory.some(
              (historyFilter) => JSON.stringify(historyFilter) === JSON.stringify(filters)
            );
            
            if (isDuplicate) return state;
            
            // Keep only the latest 10 filter combinations
            const newHistory = [filters, ...state.filterHistory].slice(0, 10);
            return { filterHistory: newHistory };
          }, false, 'addToHistory'),
        
        applyHistoryFilters: (index) => {
          const { filterHistory } = get();
          if (index >= 0 && index < filterHistory.length) {
            const filters = filterHistory[index];
            set({ activeFilters: filters }, false, 'applyHistoryFilters');
          }
        },
        
        // Legacy actions
        setSortBy: (sortBy) => 
          set({ sortBy }, false, 'setSortBy'),
        
        setFilterLocation: (filterLocation) => 
          set({ filterLocation }, false, 'setFilterLocation'),

        // Clear all matching-related state
        clearMatchingState: () =>
          set(
            {
              isRefreshing: false,
              lastRefreshTime: null,
              isFilterPanelOpen: false,
              activeFilters: {},
              filterHistory: [],
              sortBy: 'smart',
              filterLocation: null,
            },
            false,
            'clearMatchingState'
          ),
      }),
      {
        name: 'matching-store',
        // Only persist filters and UI state, not refresh indicators
        partialize: (state) => ({
          activeFilters: state.activeFilters,
          filterHistory: state.filterHistory,
          isFilterPanelOpen: state.isFilterPanelOpen,
          sortBy: state.sortBy,
          filterLocation: state.filterLocation,
        }),
      }
    ),
    {
      name: 'matching-store',
      enabled: import.meta.env.DEV,
    }
  )
);