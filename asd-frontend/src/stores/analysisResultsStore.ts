import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { analysisResultsService, type AnalysisResultItem, type ListAnalysesParams } from '@/services/analysisResultsService';

interface FilterState {
  searchQuery: string;
  typeFilter: string;
  childFilter: string;
  riskFilter: string;
  dateFrom?: string;
  dateTo?: string;
}

interface AnalysisResultsState {
  // Data
  results: AnalysisResultItem[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
  
  // Statistics
  summary: {
    totalCount: number;
    typeBreakdown: {
      scale: number;
      multimodal: number;
    };
    riskBreakdown: {
      low: number;
      moderate: number;
      high: number;
    };
  } | null;

  // UI State
  isLoading: boolean;
  error: string | null;
  
  // Filters (persisted)
  filters: FilterState;
  
  // Actions
  setFilters: (filters: Partial<FilterState>) => void;
  resetFilters: () => void;
  loadResults: (params?: Partial<ListAnalysesParams>) => Promise<void>;
  loadMore: () => Promise<void>;
  refreshResults: () => Promise<void>;
  clearError: () => void;
}

const defaultFilters: FilterState = {
  searchQuery: '',
  typeFilter: 'all',
  childFilter: 'all',
  riskFilter: 'all',
};

const defaultSummary = {
  totalCount: 0,
  typeBreakdown: { scale: 0, multimodal: 0 },
  riskBreakdown: { low: 0, moderate: 0, high: 0 },
};

export const useAnalysisResultsStore = create<AnalysisResultsState>()(
  devtools(
    persist(
      immer((set, get) => ({
        // Initial state
        results: [],
        total: 0,
        page: 1,
        pageSize: 20,
        hasMore: false,
        summary: null,
        isLoading: false,
        error: null,
        filters: defaultFilters,

        // Actions
        setFilters: (newFilters: Partial<FilterState>) => {
          set((state) => {
            Object.assign(state.filters, newFilters);
            state.page = 1; // Reset to first page when filters change
          });
        },

        resetFilters: () => {
          set((state) => {
            state.filters = { ...defaultFilters };
            state.page = 1;
          });
        },

        loadResults: async (params?: Partial<ListAnalysesParams>) => {
          const state = get();
          
          set((draft) => {
            draft.isLoading = true;
            draft.error = null;
          });

          try {
            const requestParams: ListAnalysesParams = {
              page: params?.page || state.page,
              pageSize: params?.pageSize || state.pageSize,
              search: state.filters.searchQuery || undefined,
              type: state.filters.typeFilter !== 'all' 
                ? (state.filters.typeFilter as 'scale' | 'multimodal') 
                : undefined,
              childProfileId: state.filters.childFilter !== 'all' 
                ? state.filters.childFilter 
                : undefined,
              dateFrom: state.filters.dateFrom,
              dateTo: state.filters.dateTo,
              ...params,
            };

            const response = await analysisResultsService.listAnalyses(requestParams);

            set((draft) => {
              if (requestParams.page === 1) {
                draft.results = response.data;
              } else {
                draft.results.push(...response.data);
              }
              
              draft.total = response.total;
              draft.page = response.page;
              draft.pageSize = response.pageSize;
              draft.hasMore = response.hasMore;
              draft.summary = response.summary || defaultSummary;
              draft.isLoading = false;
            });

          } catch (error) {
            set((draft) => {
              draft.error = error instanceof Error ? error.message : '加载失败';
              draft.isLoading = false;
              draft.summary = defaultSummary;
            });
          }
        },

        loadMore: async () => {
          const state = get();
          if (!state.hasMore || state.isLoading) return;

          await state.loadResults({ page: state.page + 1 });
        },

        refreshResults: async () => {
          const state = get();
          await state.loadResults({ page: 1 });
        },

        clearError: () => {
          set((draft) => {
            draft.error = null;
          });
        },
      })),
      {
        name: 'analysis-results-storage',
        partialize: (state) => ({
          filters: state.filters,
          pageSize: state.pageSize,
        }),
      }
    ),
    {
      name: 'analysis-results-store',
    }
  )
);