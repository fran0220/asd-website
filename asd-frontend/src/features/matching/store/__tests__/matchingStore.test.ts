import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useMatchingStore } from '../matchingStore';
import type { FilterParams } from '../../types';

describe('MatchingStore', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
  });

  afterEach(() => {
    // Reset store state after each test
    const { result } = renderHook(() => useMatchingStore());
    act(() => {
      result.current.clearMatchingState();
    });
  });

  describe('Initial State', () => {
    it('should have correct initial state', () => {
      const { result } = renderHook(() => useMatchingStore());

      expect(result.current.isRefreshing).toBe(false);
      expect(result.current.lastRefreshTime).toBe(null);
      expect(result.current.isFilterPanelOpen).toBe(false);
      expect(result.current.activeFilters).toEqual({});
      expect(result.current.filterHistory).toEqual([]);
      expect(result.current.sortBy).toBe('smart');
      expect(result.current.filterLocation).toBe(null);
    });
  });

  describe('Basic Actions', () => {
    it('should set isRefreshing', () => {
      const { result } = renderHook(() => useMatchingStore());

      act(() => {
        result.current.setIsRefreshing(true);
      });

      expect(result.current.isRefreshing).toBe(true);
    });

    it('should set lastRefreshTime', () => {
      const { result } = renderHook(() => useMatchingStore());
      const timestamp = '2025-01-01T00:00:00.000Z';

      act(() => {
        result.current.setLastRefreshTime(timestamp);
      });

      expect(result.current.lastRefreshTime).toBe(timestamp);
    });

    it('should toggle filter panel', () => {
      const { result } = renderHook(() => useMatchingStore());

      // Initially closed
      expect(result.current.isFilterPanelOpen).toBe(false);

      act(() => {
        result.current.toggleFilterPanel();
      });

      expect(result.current.isFilterPanelOpen).toBe(true);

      act(() => {
        result.current.toggleFilterPanel();
      });

      expect(result.current.isFilterPanelOpen).toBe(false);
    });
  });

  describe('Filter Management', () => {
    it('should set active filters', () => {
      const { result } = renderHook(() => useMatchingStore());
      const filters: FilterParams = {
        specialties: ['psychologist'],
        serviceType: 'online',
        hourlyRateRange: [100, 300],
      };

      act(() => {
        result.current.setActiveFilters(filters);
      });

      expect(result.current.activeFilters).toEqual(filters);
    });

    it('should clear filters', () => {
      const { result } = renderHook(() => useMatchingStore());
      const filters: FilterParams = {
        specialties: ['psychologist'],
        location: 'beijing',
      };

      // Set some filters first
      act(() => {
        result.current.setActiveFilters(filters);
      });

      expect(result.current.activeFilters).toEqual(filters);

      // Clear filters
      act(() => {
        result.current.clearFilters();
      });

      expect(result.current.activeFilters).toEqual({});
    });

    it('should add filters to history', () => {
      const { result } = renderHook(() => useMatchingStore());
      const filters1: FilterParams = {
        specialties: ['psychologist'],
        serviceType: 'online',
      };
      const filters2: FilterParams = {
        urgency: 'high',
        budgetRange: [200, 500],
      };

      act(() => {
        result.current.addToHistory(filters1);
      });

      expect(result.current.filterHistory).toEqual([filters1]);

      act(() => {
        result.current.addToHistory(filters2);
      });

      expect(result.current.filterHistory).toEqual([filters2, filters1]);
    });

    it('should not add empty filters to history', () => {
      const { result } = renderHook(() => useMatchingStore());

      act(() => {
        result.current.addToHistory({});
      });

      expect(result.current.filterHistory).toEqual([]);
    });

    it('should not add duplicate filters to history', () => {
      const { result } = renderHook(() => useMatchingStore());
      const filters: FilterParams = {
        specialties: ['psychologist'],
        serviceType: 'online',
      };

      act(() => {
        result.current.addToHistory(filters);
      });

      expect(result.current.filterHistory).toEqual([filters]);

      // Try to add the same filters again
      act(() => {
        result.current.addToHistory(filters);
      });

      // Should still have only one entry
      expect(result.current.filterHistory).toEqual([filters]);
    });

    it('should limit filter history to 10 items', () => {
      const { result } = renderHook(() => useMatchingStore());

      // Add 12 different filter combinations
      for (let i = 0; i < 12; i++) {
        const filters: FilterParams = {
          location: `location-${i}`,
        };

        act(() => {
          result.current.addToHistory(filters);
        });
      }

      // Should only keep the latest 10
      expect(result.current.filterHistory).toHaveLength(10);
      expect(result.current.filterHistory[0]).toEqual({ location: 'location-11' });
      expect(result.current.filterHistory[9]).toEqual({ location: 'location-2' });
    });

    it('should apply filters from history', () => {
      const { result } = renderHook(() => useMatchingStore());
      const filters1: FilterParams = { specialties: ['psychologist'] };
      const filters2: FilterParams = { urgency: 'high' };
      const filters3: FilterParams = { location: 'beijing' };

      // Add filters to history
      act(() => {
        result.current.addToHistory(filters1);
        result.current.addToHistory(filters2);
        result.current.addToHistory(filters3);
      });

      // Apply second filter from history (index 1)
      act(() => {
        result.current.applyHistoryFilters(1);
      });

      expect(result.current.activeFilters).toEqual(filters2);
    });

    it('should ignore invalid history index', () => {
      const { result } = renderHook(() => useMatchingStore());
      const initialFilters: FilterParams = { location: 'initial' };

      act(() => {
        result.current.setActiveFilters(initialFilters);
      });

      // Try to apply filter with invalid index
      act(() => {
        result.current.applyHistoryFilters(999);
      });

      // Filters should remain unchanged
      expect(result.current.activeFilters).toEqual(initialFilters);
    });
  });

  describe('Legacy Actions', () => {
    it('should set sortBy', () => {
      const { result } = renderHook(() => useMatchingStore());

      act(() => {
        result.current.setSortBy('distance');
      });

      expect(result.current.sortBy).toBe('distance');
    });

    it('should set filterLocation', () => {
      const { result } = renderHook(() => useMatchingStore());

      act(() => {
        result.current.setFilterLocation('beijing');
      });

      expect(result.current.filterLocation).toBe('beijing');
    });
  });

  describe('State Clearing', () => {
    it('should clear all matching state', () => {
      const { result } = renderHook(() => useMatchingStore());

      // Set some state first
      act(() => {
        result.current.setIsRefreshing(true);
        result.current.setLastRefreshTime('2025-01-01T00:00:00.000Z');
        result.current.toggleFilterPanel();
        result.current.setActiveFilters({ specialties: ['psychologist'] });
        result.current.addToHistory({ urgency: 'high' });
        result.current.setSortBy('distance');
        result.current.setFilterLocation('beijing');
      });

      // Verify state was set
      expect(result.current.isRefreshing).toBe(true);
      expect(result.current.isFilterPanelOpen).toBe(true);
      expect(result.current.activeFilters).not.toEqual({});
      expect(result.current.filterHistory).not.toEqual([]);

      // Clear all state
      act(() => {
        result.current.clearMatchingState();
      });

      // Verify state was reset
      expect(result.current.isRefreshing).toBe(false);
      expect(result.current.lastRefreshTime).toBe(null);
      expect(result.current.isFilterPanelOpen).toBe(false);
      expect(result.current.activeFilters).toEqual({});
      expect(result.current.filterHistory).toEqual([]);
      expect(result.current.sortBy).toBe('smart');
      expect(result.current.filterLocation).toBe(null);
    });
  });

  describe('Persistence', () => {
    it('should persist state to localStorage', () => {
      const { result } = renderHook(() => useMatchingStore());
      const filters: FilterParams = {
        specialties: ['psychologist'],
        location: 'beijing',
      };

      act(() => {
        result.current.setActiveFilters(filters);
        result.current.toggleFilterPanel();
        result.current.addToHistory(filters);
      });

      // Check that state was persisted
      const persistedData = JSON.parse(localStorage.getItem('matching-store') || '{}');
      expect(persistedData.state.activeFilters).toEqual(filters);
      expect(persistedData.state.isFilterPanelOpen).toBe(true);
      expect(persistedData.state.filterHistory).toEqual([filters]);
    });

    it('should restore state from localStorage', () => {
      const filters: FilterParams = {
        urgency: 'high',
        budgetRange: [200, 500],
      };

      // Set localStorage data manually
      const persistedData = {
        state: {
          activeFilters: filters,
          isFilterPanelOpen: true,
          filterHistory: [filters],
          sortBy: 'distance',
          filterLocation: 'shanghai',
        },
        version: 0,
      };
      
      localStorage.setItem('matching-store', JSON.stringify(persistedData));

      // Create new store instance (simulates page refresh)
      const { result } = renderHook(() => useMatchingStore());

      // State should be restored
      expect(result.current.activeFilters).toEqual(filters);
      expect(result.current.isFilterPanelOpen).toBe(true);
      expect(result.current.filterHistory).toEqual([filters]);
      expect(result.current.sortBy).toBe('distance');
      expect(result.current.filterLocation).toBe('shanghai');
    });

    it('should not persist transient state', () => {
      const { result } = renderHook(() => useMatchingStore());

      act(() => {
        result.current.setIsRefreshing(true);
        result.current.setLastRefreshTime('2025-01-01T00:00:00.000Z');
      });

      const persistedData = JSON.parse(localStorage.getItem('matching-store') || '{}');
      
      // Transient state should not be persisted
      expect(persistedData.state.isRefreshing).toBeUndefined();
      expect(persistedData.state.lastRefreshTime).toBeUndefined();
    });
  });
});