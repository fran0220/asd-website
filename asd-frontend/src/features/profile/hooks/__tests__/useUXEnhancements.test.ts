import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { 
  useFormDrafts, 
  useLoadingStates, 
  useUnsavedChangesWarning,
  useConfirmDialog,
  useResponsiveBreakpoints,
  useAutoSave,
  useNetworkStatus
} from '../useUXEnhancements';

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn()
};
Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

// Mock window properties
Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1024 });
Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: 768 });

// Mock navigator
Object.defineProperty(navigator, 'onLine', { writable: true, configurable: true, value: true });

describe('UX Enhancement Hooks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('useFormDrafts', () => {
    it('initializes with null when no draft exists', () => {
      mockLocalStorage.getItem.mockReturnValue(null);
      
      const { result } = renderHook(() => useFormDrafts('PROFILE'));
      
      expect(result.current.hasDraft).toBe(false);
      expect(result.current.draftData).toBe(null);
    });

    it('loads draft from localStorage on mount', () => {
      const mockDraft = { name: 'Test User', email: 'test@example.com' };
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(mockDraft));
      
      const { result } = renderHook(() => useFormDrafts('PROFILE'));
      
      expect(result.current.hasDraft).toBe(true);
      expect(result.current.draftData).toEqual(mockDraft);
      expect(mockLocalStorage.getItem).toHaveBeenCalledWith('profile-edit-draft');
    });

    it('saves draft to localStorage', () => {
      mockLocalStorage.getItem.mockReturnValue(null);
      
      const { result } = renderHook(() => useFormDrafts('PROFILE'));
      const draftData = { name: 'Updated User' };
      
      act(() => {
        result.current.saveDraft(draftData);
      });
      
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
        'profile-edit-draft',
        JSON.stringify(draftData)
      );
      expect(result.current.draftData).toEqual(draftData);
    });

    it('clears draft from localStorage', () => {
      const mockDraft = { name: 'Test User' };
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(mockDraft));
      
      const { result } = renderHook(() => useFormDrafts('PROFILE'));
      
      act(() => {
        result.current.clearDraft();
      });
      
      expect(mockLocalStorage.removeItem).toHaveBeenCalledWith('profile-edit-draft');
      expect(result.current.draftData).toBe(null);
    });

    it('merges draft with initial data', () => {
      const mockDraft = { name: 'Draft Name' };
      const initialData = { name: 'Initial Name', email: 'test@example.com' };
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(mockDraft));
      
      const { result } = renderHook(() => useFormDrafts('PROFILE', initialData));
      
      const mergedData = result.current.getDraftOrInitial();
      expect(mergedData).toEqual({
        name: 'Draft Name', // Draft takes precedence
        email: 'test@example.com'
      });
    });

    it('handles localStorage errors gracefully', () => {
      mockLocalStorage.getItem.mockImplementation(() => {
        throw new Error('LocalStorage error');
      });
      
      const { result } = renderHook(() => useFormDrafts('PROFILE'));
      
      expect(result.current.hasDraft).toBe(false);
      expect(result.current.draftData).toBe(null);
    });
  });

  describe('useLoadingStates', () => {
    it('initializes with empty loading states', () => {
      const { result } = renderHook(() => useLoadingStates());
      
      expect(result.current.hasAnyLoading).toBe(false);
      expect(result.current.isLoading('test')).toBe(false);
    });

    it('sets and tracks loading states', () => {
      const { result } = renderHook(() => useLoadingStates());
      
      act(() => {
        result.current.setLoading('test', true);
      });
      
      expect(result.current.isLoading('test')).toBe(true);
      expect(result.current.hasAnyLoading).toBe(true);
    });

    it('tracks multiple loading states', () => {
      const { result } = renderHook(() => useLoadingStates());
      
      act(() => {
        result.current.setLoading('test1', true);
        result.current.setLoading('test2', false);
        result.current.setLoading('test3', true);
      });
      
      expect(result.current.isLoading('test1')).toBe(true);
      expect(result.current.isLoading('test2')).toBe(false);
      expect(result.current.isLoading('test3')).toBe(true);
      expect(result.current.hasAnyLoading).toBe(true);
    });

    it('updates hasAnyLoading when all states are false', () => {
      const { result } = renderHook(() => useLoadingStates());
      
      act(() => {
        result.current.setLoading('test1', true);
        result.current.setLoading('test2', true);
      });
      
      expect(result.current.hasAnyLoading).toBe(true);
      
      act(() => {
        result.current.setLoading('test1', false);
        result.current.setLoading('test2', false);
      });
      
      expect(result.current.hasAnyLoading).toBe(false);
    });
  });

  describe('useUnsavedChangesWarning', () => {
    const mockBeforeUnloadListener = vi.fn();
    
    beforeEach(() => {
      window.addEventListener = vi.fn();
      window.removeEventListener = vi.fn();
    });

    it('does not add listener when no unsaved changes', () => {
      renderHook(() => useUnsavedChangesWarning(false));
      
      expect(window.addEventListener).not.toHaveBeenCalled();
    });

    it('adds beforeunload listener when there are unsaved changes', () => {
      renderHook(() => useUnsavedChangesWarning(true));
      
      expect(window.addEventListener).toHaveBeenCalledWith(
        'beforeunload',
        expect.any(Function)
      );
    });

    it('removes listener when unsaved changes become false', () => {
      const { rerender } = renderHook(
        ({ hasChanges }) => useUnsavedChangesWarning(hasChanges),
        { initialProps: { hasChanges: true } }
      );
      
      rerender({ hasChanges: false });
      
      expect(window.removeEventListener).toHaveBeenCalledWith(
        'beforeunload',
        expect.any(Function)
      );
    });
  });

  describe('useConfirmDialog', () => {
    it('initializes with closed state', () => {
      const { result } = renderHook(() => useConfirmDialog());
      
      expect(result.current.isOpen).toBe(false);
      expect(result.current.config).toBe(null);
    });

    it('opens dialog with provided configuration', () => {
      const { result } = renderHook(() => useConfirmDialog());
      const config = {
        title: 'Delete Item',
        message: 'Are you sure?',
        onConfirm: vi.fn(),
        variant: 'danger' as const
      };
      
      act(() => {
        result.current.showConfirm(config);
      });
      
      expect(result.current.isOpen).toBe(true);
      expect(result.current.config).toEqual(config);
    });

    it('calls onConfirm and closes dialog when confirmed', () => {
      const { result } = renderHook(() => useConfirmDialog());
      const onConfirm = vi.fn();
      
      act(() => {
        result.current.showConfirm({
          title: 'Test',
          message: 'Test message',
          onConfirm
        });
      });
      
      act(() => {
        result.current.handleConfirm();
      });
      
      expect(onConfirm).toHaveBeenCalled();
      expect(result.current.isOpen).toBe(false);
      expect(result.current.config).toBe(null);
    });

    it('calls onCancel and closes dialog when cancelled', () => {
      const { result } = renderHook(() => useConfirmDialog());
      const onCancel = vi.fn();
      
      act(() => {
        result.current.showConfirm({
          title: 'Test',
          message: 'Test message',
          onConfirm: vi.fn(),
          onCancel
        });
      });
      
      act(() => {
        result.current.handleCancel();
      });
      
      expect(onCancel).toHaveBeenCalled();
      expect(result.current.isOpen).toBe(false);
    });
  });

  describe('useResponsiveBreakpoints', () => {
    it('detects desktop breakpoint correctly', () => {
      window.innerWidth = 1024;
      
      const { result } = renderHook(() => useResponsiveBreakpoints());
      
      expect(result.current.isDesktop).toBe(true);
      expect(result.current.isTablet).toBe(false);
      expect(result.current.isMobile).toBe(false);
      expect(result.current.windowSize).toEqual({ width: 1024, height: 768 });
    });

    it('detects tablet breakpoint correctly', () => {
      window.innerWidth = 800;
      
      const { result } = renderHook(() => useResponsiveBreakpoints());
      
      expect(result.current.isTablet).toBe(true);
      expect(result.current.isMobile).toBe(false);
      expect(result.current.isDesktop).toBe(false);
    });

    it('detects mobile breakpoint correctly', () => {
      window.innerWidth = 600;
      
      const { result } = renderHook(() => useResponsiveBreakpoints());
      
      expect(result.current.isMobile).toBe(true);
      expect(result.current.isTablet).toBe(false);
      expect(result.current.isDesktop).toBe(false);
    });

    it('detects large screen breakpoint correctly', () => {
      window.innerWidth = 1600;
      
      const { result } = renderHook(() => useResponsiveBreakpoints());
      
      expect(result.current.isLargeScreen).toBe(true);
      expect(result.current.isDesktop).toBe(true);
    });

    it('updates on window resize', () => {
      window.innerWidth = 1024;
      const { result } = renderHook(() => useResponsiveBreakpoints());
      
      expect(result.current.isDesktop).toBe(true);
      
      // Simulate resize
      act(() => {
        window.innerWidth = 600;
        window.dispatchEvent(new Event('resize'));
      });
      
      expect(result.current.isMobile).toBe(true);
    });
  });

  describe('useAutoSave', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('calls save function after delay', async () => {
      const saveFn = vi.fn();
      const testData = { name: 'Test User' };
      
      renderHook(() => useAutoSave(testData, saveFn, 1000));
      
      expect(saveFn).not.toHaveBeenCalled();
      
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      
      expect(saveFn).toHaveBeenCalledWith(testData);
    });

    it('shows saving state during delay', () => {
      const saveFn = vi.fn();
      const testData = { name: 'Test User' };
      
      const { result } = renderHook(() => useAutoSave(testData, saveFn, 1000));
      
      expect(result.current.isSaving).toBe(true);
      
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      
      expect(result.current.isSaving).toBe(false);
      expect(result.current.lastSaved).toBeInstanceOf(Date);
    });

    it('debounces multiple data changes', () => {
      const saveFn = vi.fn();
      let testData = { name: 'Test User' };
      
      const { rerender } = renderHook(() => useAutoSave(testData, saveFn, 1000));
      
      // Change data multiple times
      testData = { name: 'User 1' };
      rerender();
      
      act(() => {
        vi.advanceTimersByTime(500);
      });
      
      testData = { name: 'User 2' };
      rerender();
      
      // Should not have called save yet
      expect(saveFn).not.toHaveBeenCalled();
      
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      
      // Should only call once with final data
      expect(saveFn).toHaveBeenCalledTimes(1);
      expect(saveFn).toHaveBeenCalledWith({ name: 'User 2' });
    });

    it('does not save when data is empty', () => {
      const saveFn = vi.fn();
      
      renderHook(() => useAutoSave({}, saveFn, 1000));
      
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      
      expect(saveFn).not.toHaveBeenCalled();
    });
  });

  describe('useNetworkStatus', () => {
    it('initializes with navigator.onLine value', () => {
      navigator.onLine = true;
      
      const { result } = renderHook(() => useNetworkStatus());
      
      expect(result.current.isOnline).toBe(true);
    });

    it('updates when going offline', () => {
      navigator.onLine = true;
      const { result } = renderHook(() => useNetworkStatus());
      
      expect(result.current.isOnline).toBe(true);
      
      // Simulate going offline
      act(() => {
        navigator.onLine = false;
        window.dispatchEvent(new Event('offline'));
      });
      
      expect(result.current.isOnline).toBe(false);
    });

    it('updates when coming back online', () => {
      navigator.onLine = false;
      const { result } = renderHook(() => useNetworkStatus());
      
      expect(result.current.isOnline).toBe(false);
      
      // Simulate coming online
      act(() => {
        navigator.onLine = true;
        window.dispatchEvent(new Event('online'));
      });
      
      expect(result.current.isOnline).toBe(true);
    });

    it('handles missing navigator gracefully', () => {
      const originalNavigator = global.navigator;
      // @ts-ignore
      delete global.navigator;
      
      const { result } = renderHook(() => useNetworkStatus());
      
      expect(result.current.isOnline).toBe(true); // Default fallback
      
      global.navigator = originalNavigator;
    });
  });
});