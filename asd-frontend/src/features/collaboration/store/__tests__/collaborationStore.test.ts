import { renderHook, act } from '@testing-library/react';
import { useCollaborationStore } from '../collaborationStore';

describe('CollaborationStore', () => {
  beforeEach(() => {
    useCollaborationStore.getState().reset();
  });

  describe('Initial State', () => {
    it('should have correct initial state', () => {
      const { result } = renderHook(() => useCollaborationStore());
      
      expect(result.current.selectedOrganizationId).toBeNull();
      expect(result.current.invitationFilter).toBe('all');
      expect(result.current.pendingActions).toEqual(new Set());
      expect(result.current.hoveredOrganizationId).toBeNull();
      expect(result.current.pendingNavigation).toBeNull();
      expect(result.current.error).toBeNull();
      expect(result.current.isOrganizationsLoading).toBe(false);
      expect(result.current.isInvitationsLoading).toBe(false);
    });
  });

  describe('Organization Selection', () => {
    it('should set selected organization', () => {
      const { result } = renderHook(() => useCollaborationStore());

      act(() => {
        result.current.setSelectedOrganization('org-1');
      });

      expect(result.current.selectedOrganizationId).toBe('org-1');
    });

    it('should clear selected organization', () => {
      const { result } = renderHook(() => useCollaborationStore());

      act(() => {
        result.current.setSelectedOrganization('org-1');
        result.current.setSelectedOrganization(null);
      });

      expect(result.current.selectedOrganizationId).toBeNull();
    });
  });

  describe('Invitation Filter', () => {
    it('should set invitation filter', () => {
      const { result } = renderHook(() => useCollaborationStore());

      act(() => {
        result.current.setInvitationFilter('received');
      });

      expect(result.current.invitationFilter).toBe('received');
    });

    it('should handle all filter options', () => {
      const { result } = renderHook(() => useCollaborationStore());

      const filters = ['all', 'received', 'sent'] as const;
      
      filters.forEach(filter => {
        act(() => {
          result.current.setInvitationFilter(filter);
        });
        expect(result.current.invitationFilter).toBe(filter);
      });
    });
  });

  describe('Pending Actions', () => {
    it('should add pending action', () => {
      const { result } = renderHook(() => useCollaborationStore());

      act(() => {
        result.current.addPendingAction('action-1');
      });

      expect(result.current.pendingActions.has('action-1')).toBe(true);
    });

    it('should remove pending action', () => {
      const { result } = renderHook(() => useCollaborationStore());

      act(() => {
        result.current.addPendingAction('action-1');
        result.current.removePendingAction('action-1');
      });

      expect(result.current.pendingActions.has('action-1')).toBe(false);
    });

    it('should handle multiple pending actions', () => {
      const { result } = renderHook(() => useCollaborationStore());

      act(() => {
        result.current.addPendingAction('action-1');
        result.current.addPendingAction('action-2');
        result.current.addPendingAction('action-3');
      });

      expect(result.current.pendingActions.size).toBe(3);
      expect(result.current.pendingActions.has('action-1')).toBe(true);
      expect(result.current.pendingActions.has('action-2')).toBe(true);
      expect(result.current.pendingActions.has('action-3')).toBe(true);
    });

    it('should clear all pending actions', () => {
      const { result } = renderHook(() => useCollaborationStore());

      act(() => {
        result.current.addPendingAction('action-1');
        result.current.addPendingAction('action-2');
        result.current.clearPendingActions();
      });

      expect(result.current.pendingActions.size).toBe(0);
    });
  });

  describe('Hover State', () => {
    it('should set hovered organization', () => {
      const { result } = renderHook(() => useCollaborationStore());

      act(() => {
        result.current.setHoveredOrganization('org-1');
      });

      expect(result.current.hoveredOrganizationId).toBe('org-1');
    });

    it('should clear hovered organization', () => {
      const { result } = renderHook(() => useCollaborationStore());

      act(() => {
        result.current.setHoveredOrganization('org-1');
        result.current.setHoveredOrganization(null);
      });

      expect(result.current.hoveredOrganizationId).toBeNull();
    });
  });

  describe('Navigation State', () => {
    it('should set pending navigation', () => {
      const { result } = renderHook(() => useCollaborationStore());

      act(() => {
        result.current.setPendingNavigation('org-1');
      });

      expect(result.current.pendingNavigation).toBe('org-1');
    });

    it('should clear pending navigation', () => {
      const { result } = renderHook(() => useCollaborationStore());

      act(() => {
        result.current.setPendingNavigation('org-1');
        result.current.clearPendingNavigation();
      });

      expect(result.current.pendingNavigation).toBeNull();
    });
  });

  describe('Error Handling', () => {
    it('should set error', () => {
      const { result } = renderHook(() => useCollaborationStore());

      act(() => {
        result.current.setError('Something went wrong');
      });

      expect(result.current.error).toBe('Something went wrong');
    });

    it('should clear error', () => {
      const { result } = renderHook(() => useCollaborationStore());

      act(() => {
        result.current.setError('Something went wrong');
        result.current.clearError();
      });

      expect(result.current.error).toBeNull();
    });
  });

  describe('Loading States', () => {
    it('should set organizations loading state', () => {
      const { result } = renderHook(() => useCollaborationStore());

      act(() => {
        result.current.setOrganizationsLoading(true);
      });

      expect(result.current.isOrganizationsLoading).toBe(true);

      act(() => {
        result.current.setOrganizationsLoading(false);
      });

      expect(result.current.isOrganizationsLoading).toBe(false);
    });

    it('should set invitations loading state', () => {
      const { result } = renderHook(() => useCollaborationStore());

      act(() => {
        result.current.setInvitationsLoading(true);
      });

      expect(result.current.isInvitationsLoading).toBe(true);

      act(() => {
        result.current.setInvitationsLoading(false);
      });

      expect(result.current.isInvitationsLoading).toBe(false);
    });
  });

  describe('Reset Functionality', () => {
    it('should reset to initial state', () => {
      const { result } = renderHook(() => useCollaborationStore());

      // Modify state
      act(() => {
        result.current.setSelectedOrganization('org-1');
        result.current.setInvitationFilter('received');
        result.current.addPendingAction('action-1');
        result.current.setHoveredOrganization('org-2');
        result.current.setPendingNavigation('org-3');
        result.current.setError('Error message');
        result.current.setOrganizationsLoading(true);
        result.current.setInvitationsLoading(true);
      });

      // Reset
      act(() => {
        result.current.reset();
      });

      // Verify reset
      expect(result.current.selectedOrganizationId).toBeNull();
      expect(result.current.invitationFilter).toBe('all');
      expect(result.current.pendingActions.size).toBe(0);
      expect(result.current.hoveredOrganizationId).toBeNull();
      expect(result.current.pendingNavigation).toBeNull();
      expect(result.current.error).toBeNull();
      expect(result.current.isOrganizationsLoading).toBe(false);
      expect(result.current.isInvitationsLoading).toBe(false);
    });

    it('should update lastRefreshTimestamp on reset', () => {
      const { result } = renderHook(() => useCollaborationStore());

      const initialTimestamp = result.current.lastRefreshTimestamp;

      // Wait a bit to ensure timestamp difference
      setTimeout(() => {
        act(() => {
          result.current.reset();
        });

        expect(result.current.lastRefreshTimestamp).toBeGreaterThan(initialTimestamp);
      }, 10);
    });
  });

  describe('Utility Selectors', () => {
    it('should have working utility selectors', () => {
      const { result: selectedResult } = renderHook(() => useCollaborationStore(state => state.selectedOrganizationId));
      const { result: filterResult } = renderHook(() => useCollaborationStore(state => state.invitationFilter));
      const { result: pendingResult } = renderHook(() => useCollaborationStore(state => state.pendingActions));
      const { result: hoveredResult } = renderHook(() => useCollaborationStore(state => state.hoveredOrganizationId));
      const { result: errorResult } = renderHook(() => useCollaborationStore(state => state.error));
      
      // Test initial values
      expect(selectedResult.current).toBeNull();
      expect(filterResult.current).toBe('all');
      expect(pendingResult.current.size).toBe(0);
      expect(hoveredResult.current).toBeNull();
      expect(errorResult.current).toBeNull();

      // Test state changes
      const { result: storeResult } = renderHook(() => useCollaborationStore());
      
      act(() => {
        storeResult.current.setSelectedOrganization('org-1');
        storeResult.current.setInvitationFilter('received');
        storeResult.current.addPendingAction('action-1');
        storeResult.current.setHoveredOrganization('org-2');
        storeResult.current.setError('Error message');
      });

      expect(selectedResult.current).toBe('org-1');
      expect(filterResult.current).toBe('received');
      expect(pendingResult.current.has('action-1')).toBe(true);
      expect(hoveredResult.current).toBe('org-2');
      expect(errorResult.current).toBe('Error message');
    });
  });
});