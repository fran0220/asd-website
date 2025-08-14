import { renderHook, act } from '@testing-library/react';
import { useWorkspaceStore } from '../workspaceStore';

describe('WorkspaceStore', () => {
  beforeEach(() => {
    useWorkspaceStore.getState().reset();
  });

  describe('Initial State', () => {
    it('should have correct initial state', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      
      expect(result.current.activeTab).toBe('members');
      expect(result.current.selectedMember).toBeNull();
      expect(result.current.isInviteModalOpen).toBe(false);
      expect(result.current.memberActionLoading).toEqual(new Set());
      expect(result.current.memberSearchQuery).toBe('');
      expect(result.current.memberFilterRole).toBe('all');
      expect(result.current.showMemberDetails).toBeNull();
      expect(result.current.hoveredOrganizationId).toBeNull();
      expect(result.current.pendingNavigation).toBeNull();
      expect(result.current.error).toBeNull();
      expect(result.current.isOrganizationsLoading).toBe(false);
      expect(result.current.isInvitationsLoading).toBe(false);
    });
  });

  describe('Tab Navigation', () => {
    it('should set active tab', () => {
      const { result } = renderHook(() => useWorkspaceStore());

      act(() => {
        result.current.setActiveTab('courses');
      });

      expect(result.current.activeTab).toBe('courses');
    });

    it('should handle all tab types', () => {
      const { result } = renderHook(() => useWorkspaceStore());

      const tabs = ['members', 'courses', 'finance'] as const;
      
      tabs.forEach(tab => {
        act(() => {
          result.current.setActiveTab(tab);
        });
        expect(result.current.activeTab).toBe(tab);
      });
    });
  });

  describe('Member Management State', () => {
    it('should set selected member', () => {
      const { result } = renderHook(() => useWorkspaceStore());

      act(() => {
        result.current.setSelectedMember('member-1');
      });

      expect(result.current.selectedMember).toBe('member-1');
    });

    it('should clear selected member', () => {
      const { result } = renderHook(() => useWorkspaceStore());

      act(() => {
        result.current.setSelectedMember('member-1');
        result.current.setSelectedMember(null);
      });

      expect(result.current.selectedMember).toBeNull();
    });

    it('should toggle invite modal state', () => {
      const { result } = renderHook(() => useWorkspaceStore());

      act(() => {
        result.current.setInviteModalOpen(true);
      });

      expect(result.current.isInviteModalOpen).toBe(true);

      act(() => {
        result.current.setInviteModalOpen(false);
      });

      expect(result.current.isInviteModalOpen).toBe(false);
    });
  });

  describe('Member Action Loading State', () => {
    it('should add member action to loading set', () => {
      const { result } = renderHook(() => useWorkspaceStore());

      act(() => {
        result.current.addMemberAction('member-1');
      });

      expect(result.current.memberActionLoading.has('member-1')).toBe(true);
    });

    it('should remove member action from loading set', () => {
      const { result } = renderHook(() => useWorkspaceStore());

      act(() => {
        result.current.addMemberAction('member-1');
        result.current.removeMemberAction('member-1');
      });

      expect(result.current.memberActionLoading.has('member-1')).toBe(false);
    });

    it('should handle multiple member actions', () => {
      const { result } = renderHook(() => useWorkspaceStore());

      act(() => {
        result.current.addMemberAction('member-1');
        result.current.addMemberAction('member-2');
        result.current.addMemberAction('member-3');
      });

      expect(result.current.memberActionLoading.size).toBe(3);
      expect(result.current.memberActionLoading.has('member-1')).toBe(true);
      expect(result.current.memberActionLoading.has('member-2')).toBe(true);
      expect(result.current.memberActionLoading.has('member-3')).toBe(true);
    });

    it('should clear all member actions', () => {
      const { result } = renderHook(() => useWorkspaceStore());

      act(() => {
        result.current.addMemberAction('member-1');
        result.current.addMemberAction('member-2');
        result.current.clearMemberActions();
      });

      expect(result.current.memberActionLoading.size).toBe(0);
    });
  });

  describe('Search and Filter State', () => {
    it('should set member search query', () => {
      const { result } = renderHook(() => useWorkspaceStore());

      act(() => {
        result.current.setMemberSearchQuery('张老师');
      });

      expect(result.current.memberSearchQuery).toBe('张老师');
    });

    it('should set member filter role', () => {
      const { result } = renderHook(() => useWorkspaceStore());

      act(() => {
        result.current.setMemberFilterRole('admin');
      });

      expect(result.current.memberFilterRole).toBe('admin');
    });

    it('should handle all filter role options', () => {
      const { result } = renderHook(() => useWorkspaceStore());

      const filterOptions = ['all', 'owner', 'admin', 'member'] as const;
      
      filterOptions.forEach(filter => {
        act(() => {
          result.current.setMemberFilterRole(filter);
        });
        expect(result.current.memberFilterRole).toBe(filter);
      });
    });

    it('should set show member details', () => {
      const { result } = renderHook(() => useWorkspaceStore());

      act(() => {
        result.current.setShowMemberDetails('member-1');
      });

      expect(result.current.showMemberDetails).toBe('member-1');
    });
  });

  describe('General State Management', () => {
    it('should set hovered organization', () => {
      const { result } = renderHook(() => useWorkspaceStore());

      act(() => {
        result.current.setHoveredOrganization('org-1');
      });

      expect(result.current.hoveredOrganizationId).toBe('org-1');
    });

    it('should set and clear pending navigation', () => {
      const { result } = renderHook(() => useWorkspaceStore());

      act(() => {
        result.current.setPendingNavigation('org-1');
      });

      expect(result.current.pendingNavigation).toBe('org-1');

      act(() => {
        result.current.clearPendingNavigation();
      });

      expect(result.current.pendingNavigation).toBeNull();
    });

    it('should set and clear error', () => {
      const { result } = renderHook(() => useWorkspaceStore());

      act(() => {
        result.current.setError('Something went wrong');
      });

      expect(result.current.error).toBe('Something went wrong');

      act(() => {
        result.current.clearError();
      });

      expect(result.current.error).toBeNull();
    });

    it('should set loading states', () => {
      const { result } = renderHook(() => useWorkspaceStore());

      act(() => {
        result.current.setOrganizationsLoading(true);
        result.current.setInvitationsLoading(true);
      });

      expect(result.current.isOrganizationsLoading).toBe(true);
      expect(result.current.isInvitationsLoading).toBe(true);

      act(() => {
        result.current.setOrganizationsLoading(false);
        result.current.setInvitationsLoading(false);
      });

      expect(result.current.isOrganizationsLoading).toBe(false);
      expect(result.current.isInvitationsLoading).toBe(false);
    });
  });

  describe('Reset Functionality', () => {
    it('should reset all state to initial values', () => {
      const { result } = renderHook(() => useWorkspaceStore());

      // Modify state
      act(() => {
        result.current.setActiveTab('courses');
        result.current.setSelectedMember('member-1');
        result.current.setInviteModalOpen(true);
        result.current.addMemberAction('member-2');
        result.current.setMemberSearchQuery('search term');
        result.current.setMemberFilterRole('admin');
        result.current.setShowMemberDetails('member-3');
        result.current.setHoveredOrganization('org-1');
        result.current.setPendingNavigation('org-2');
        result.current.setError('Error message');
        result.current.setOrganizationsLoading(true);
        result.current.setInvitationsLoading(true);
      });

      // Reset
      act(() => {
        result.current.reset();
      });

      // Verify reset
      expect(result.current.activeTab).toBe('members');
      expect(result.current.selectedMember).toBeNull();
      expect(result.current.isInviteModalOpen).toBe(false);
      expect(result.current.memberActionLoading.size).toBe(0);
      expect(result.current.memberSearchQuery).toBe('');
      expect(result.current.memberFilterRole).toBe('all');
      expect(result.current.showMemberDetails).toBeNull();
      expect(result.current.hoveredOrganizationId).toBeNull();
      expect(result.current.pendingNavigation).toBeNull();
      expect(result.current.error).toBeNull();
      expect(result.current.isOrganizationsLoading).toBe(false);
      expect(result.current.isInvitationsLoading).toBe(false);
    });

    it('should update lastRefreshTimestamp on reset', () => {
      const { result } = renderHook(() => useWorkspaceStore());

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
      const { result: activeTabResult } = renderHook(() => useWorkspaceStore(state => state.activeTab));
      const { result: selectedMemberResult } = renderHook(() => useWorkspaceStore(state => state.selectedMember));
      const { result: inviteModalResult } = renderHook(() => useWorkspaceStore(state => state.isInviteModalOpen));
      const { result: memberActionLoadingResult } = renderHook(() => useWorkspaceStore(state => state.memberActionLoading));
      const { result: errorResult } = renderHook(() => useWorkspaceStore(state => state.error));
      
      // Test initial values
      expect(activeTabResult.current).toBe('members');
      expect(selectedMemberResult.current).toBeNull();
      expect(inviteModalResult.current).toBe(false);
      expect(memberActionLoadingResult.current.size).toBe(0);
      expect(errorResult.current).toBeNull();

      // Test state changes
      const { result: storeResult } = renderHook(() => useWorkspaceStore());
      
      act(() => {
        storeResult.current.setActiveTab('courses');
        storeResult.current.setSelectedMember('member-1');
        storeResult.current.setInviteModalOpen(true);
        storeResult.current.addMemberAction('member-2');
        storeResult.current.setError('Error message');
      });

      expect(activeTabResult.current).toBe('courses');
      expect(selectedMemberResult.current).toBe('member-1');
      expect(inviteModalResult.current).toBe(true);
      expect(memberActionLoadingResult.current.has('member-2')).toBe(true);
      expect(errorResult.current).toBe('Error message');
    });
  });

  describe('Complex State Interactions', () => {
    it('should handle multiple simultaneous state changes', () => {
      const { result } = renderHook(() => useWorkspaceStore());

      act(() => {
        result.current.setActiveTab('members');
        result.current.setSelectedMember('member-1');
        result.current.addMemberAction('member-1');
        result.current.setMemberSearchQuery('张');
        result.current.setMemberFilterRole('admin');
      });

      expect(result.current.activeTab).toBe('members');
      expect(result.current.selectedMember).toBe('member-1');
      expect(result.current.memberActionLoading.has('member-1')).toBe(true);
      expect(result.current.memberSearchQuery).toBe('张');
      expect(result.current.memberFilterRole).toBe('admin');
    });

    it('should maintain state consistency during rapid updates', () => {
      const { result } = renderHook(() => useWorkspaceStore());

      // Rapidly add and remove member actions
      act(() => {
        for (let i = 0; i < 10; i++) {
          result.current.addMemberAction(`member-${i}`);
        }
        
        for (let i = 0; i < 5; i++) {
          result.current.removeMemberAction(`member-${i}`);
        }
      });

      expect(result.current.memberActionLoading.size).toBe(5);
      
      // Verify correct members remain
      for (let i = 5; i < 10; i++) {
        expect(result.current.memberActionLoading.has(`member-${i}`)).toBe(true);
      }
    });
  });
});