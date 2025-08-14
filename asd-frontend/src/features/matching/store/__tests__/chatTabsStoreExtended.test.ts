import { renderHook, act } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { useChatTabsStore } from '../chatTabsStore';

// Mock localStorage for persistence testing
const localStorageMock = (() => {
  let store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    }
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
});

describe('ChatTabsStore Extended Features', () => {
  const mockTargetUser = {
    id: 'professional-1',
    name: '专业老师 1',
    avatar: 'https://example.com/avatar.jpg',
    role: 'professional' as const
  };

  beforeEach(() => {
    // Clear localStorage before each test
    localStorageMock.clear();
    
    // Reset store state
    act(() => {
      useChatTabsStore.getState().clearAllTabs();
    });
  });

  describe('Profile Modal State Management', () => {
    it('should initialize with empty profile modal state', () => {
      const { result } = renderHook(() => useChatTabsStore());
      
      expect(result.current.profileModalOpen).toEqual({});
    });

    it('should set profile modal open for specific tab', () => {
      const { result } = renderHook(() => useChatTabsStore());
      
      act(() => {
        result.current.setProfileModalOpen('tab-123', true);
      });

      expect(result.current.profileModalOpen['tab-123']).toBe(true);
    });

    it('should set profile modal closed for specific tab', () => {
      const { result } = renderHook(() => useChatTabsStore());
      
      act(() => {
        result.current.setProfileModalOpen('tab-123', true);
        result.current.setProfileModalOpen('tab-123', false);
      });

      expect(result.current.profileModalOpen['tab-123']).toBe(false);
    });

    it('should handle multiple tabs profile modal states independently', () => {
      const { result } = renderHook(() => useChatTabsStore());
      
      act(() => {
        result.current.setProfileModalOpen('tab-1', true);
        result.current.setProfileModalOpen('tab-2', false);
        result.current.setProfileModalOpen('tab-3', true);
      });

      expect(result.current.profileModalOpen).toEqual({
        'tab-1': true,
        'tab-2': false,
        'tab-3': true
      });
    });
  });

  describe('Invite Sent Status Management', () => {
    it('should initialize with empty invite sent status', () => {
      const { result } = renderHook(() => useChatTabsStore());
      
      expect(result.current.inviteSentStatus).toEqual({});
    });

    it('should set invite sent status for specific tab', () => {
      const { result } = renderHook(() => useChatTabsStore());
      
      act(() => {
        result.current.setInviteSent('tab-123', true);
      });

      expect(result.current.inviteSentStatus['tab-123']).toBe(true);
    });

    it('should handle multiple tabs invite status independently', () => {
      const { result } = renderHook(() => useChatTabsStore());
      
      act(() => {
        result.current.setInviteSent('tab-1', true);
        result.current.setInviteSent('tab-2', false);
        result.current.setInviteSent('tab-3', true);
      });

      expect(result.current.inviteSentStatus).toEqual({
        'tab-1': true,
        'tab-2': false,
        'tab-3': true
      });
    });
  });

  describe('Integration with Existing Tab Management', () => {
    it('should clean up profile modal state when tab is removed', () => {
      const { result } = renderHook(() => useChatTabsStore());
      
      act(() => {
        // Add a tab
        result.current.addTab(mockTargetUser);
      });

      const tabId = result.current.tabs[0].id;

      act(() => {
        // Set profile modal state
        result.current.setProfileModalOpen(tabId, true);
        result.current.setInviteSent(tabId, true);
      });

      // Verify states are set
      expect(result.current.profileModalOpen[tabId]).toBe(true);
      expect(result.current.inviteSentStatus[tabId]).toBe(true);

      act(() => {
        // Remove the tab
        result.current.removeTab(tabId);
      });

      // Verify states are cleaned up
      expect(result.current.profileModalOpen[tabId]).toBeUndefined();
      expect(result.current.inviteSentStatus[tabId]).toBeUndefined();
    });

    it('should clean up all extended states when clearing all tabs', () => {
      const { result } = renderHook(() => useChatTabsStore());
      
      act(() => {
        // Add multiple tabs
        result.current.addTab(mockTargetUser);
        result.current.addTab({ ...mockTargetUser, id: 'parent-1', name: '家长 1' });
      });

      const tabIds = result.current.tabs.map(tab => tab.id);

      act(() => {
        // Set states for all tabs
        tabIds.forEach(tabId => {
          result.current.setProfileModalOpen(tabId, true);
          result.current.setInviteSent(tabId, true);
        });
      });

      // Verify states are set
      expect(Object.keys(result.current.profileModalOpen)).toHaveLength(2);
      expect(Object.keys(result.current.inviteSentStatus)).toHaveLength(2);

      act(() => {
        // Clear all tabs
        result.current.clearAllTabs();
      });

      // Verify all states are cleaned up
      expect(result.current.profileModalOpen).toEqual({});
      expect(result.current.inviteSentStatus).toEqual({});
      expect(result.current.tabs).toHaveLength(0);
    });

    it('should maintain extended states when switching tabs', () => {
      const { result } = renderHook(() => useChatTabsStore());
      
      act(() => {
        // Add multiple tabs
        result.current.addTab(mockTargetUser);
        result.current.addTab({ ...mockTargetUser, id: 'parent-1', name: '家长 1' });
      });

      const [tab1Id, tab2Id] = result.current.tabs.map(tab => tab.id);

      act(() => {
        // Set different states for each tab
        result.current.setProfileModalOpen(tab1Id, true);
        result.current.setProfileModalOpen(tab2Id, false);
        result.current.setInviteSent(tab1Id, false);
        result.current.setInviteSent(tab2Id, true);
      });

      act(() => {
        // Switch between tabs
        result.current.switchTab(tab2Id);
      });

      // Extended states should remain unchanged
      expect(result.current.profileModalOpen[tab1Id]).toBe(true);
      expect(result.current.profileModalOpen[tab2Id]).toBe(false);
      expect(result.current.inviteSentStatus[tab1Id]).toBe(false);
      expect(result.current.inviteSentStatus[tab2Id]).toBe(true);
    });
  });

  describe('State Persistence', () => {
    it('should not persist profile modal and invite states', () => {
      const { result } = renderHook(() => useChatTabsStore());
      
      act(() => {
        result.current.addTab(mockTargetUser);
      });

      const tabId = result.current.tabs[0].id;

      act(() => {
        result.current.setProfileModalOpen(tabId, true);
        result.current.setInviteSent(tabId, true);
      });

      // Get stored data
      const storedData = JSON.parse(localStorage.getItem('chat-tabs-storage') || '{}');
      
      // Extended states should not be in persisted data (they're UI-only states)
      expect(storedData.state.profileModalOpen).toBeUndefined();
      expect(storedData.state.inviteSentStatus).toBeUndefined();
      
      // But tabs should be persisted
      expect(storedData.state.tabs).toBeDefined();
      expect(storedData.state.activeTabId).toBeDefined();
    });
  });

  describe('Edge Cases', () => {
    it('should handle setting state for non-existent tab gracefully', () => {
      const { result } = renderHook(() => useChatTabsStore());
      
      act(() => {
        // Set state for non-existent tab - should not throw error
        result.current.setProfileModalOpen('non-existent-tab', true);
        result.current.setInviteSent('non-existent-tab', true);
      });

      expect(result.current.profileModalOpen['non-existent-tab']).toBe(true);
      expect(result.current.inviteSentStatus['non-existent-tab']).toBe(true);
    });

    it('should handle rapid state changes correctly', () => {
      const { result } = renderHook(() => useChatTabsStore());
      
      act(() => {
        result.current.addTab(mockTargetUser);
      });

      const tabId = result.current.tabs[0].id;

      act(() => {
        // Rapid state changes
        result.current.setProfileModalOpen(tabId, true);
        result.current.setProfileModalOpen(tabId, false);
        result.current.setProfileModalOpen(tabId, true);
        
        result.current.setInviteSent(tabId, false);
        result.current.setInviteSent(tabId, true);
        result.current.setInviteSent(tabId, false);
      });

      // Final states should be correctly set
      expect(result.current.profileModalOpen[tabId]).toBe(true);
      expect(result.current.inviteSentStatus[tabId]).toBe(false);
    });

    it('should handle tab removal when no extended states exist', () => {
      const { result } = renderHook(() => useChatTabsStore());
      
      act(() => {
        result.current.addTab(mockTargetUser);
      });

      const tabId = result.current.tabs[0].id;

      act(() => {
        // Remove tab without setting any extended states
        result.current.removeTab(tabId);
      });

      // Should not throw error and should clean up properly
      expect(result.current.tabs).toHaveLength(0);
      expect(result.current.profileModalOpen).toEqual({});
      expect(result.current.inviteSentStatus).toEqual({});
    });
  });

  describe('Store Actions Integration', () => {
    it('should maintain extended state consistency during tab limit enforcement', () => {
      const { result } = renderHook(() => useChatTabsStore());
      
      // Add maximum tabs (5)
      act(() => {
        for (let i = 1; i <= 5; i++) {
          result.current.addTab({ ...mockTargetUser, id: `user-${i}`, name: `User ${i}` });
        }
      });

      const allTabIds = result.current.tabs.map(tab => tab.id);

      act(() => {
        // Set extended states for all tabs
        allTabIds.forEach(tabId => {
          result.current.setProfileModalOpen(tabId, true);
          result.current.setInviteSent(tabId, true);
        });
      });

      act(() => {
        // Add 6th tab - should remove oldest tab
        result.current.addTab({ ...mockTargetUser, id: 'user-6', name: 'User 6' });
      });

      // Should still have 5 tabs
      expect(result.current.tabs).toHaveLength(5);
      
      // Extended state for removed tab should be cleaned up automatically
      const oldestTabId = allTabIds[0];
      expect(result.current.profileModalOpen[oldestTabId]).toBeUndefined();
      expect(result.current.inviteSentStatus[oldestTabId]).toBeUndefined();
      
      // Other tabs should maintain their states
      const remainingTabIds = result.current.tabs.map(tab => tab.id);
      remainingTabIds.forEach(tabId => {
        if (tabId !== 'user-6') { // New tab won't have extended state
          expect(result.current.profileModalOpen[tabId]).toBe(true);
          expect(result.current.inviteSentStatus[tabId]).toBe(true);
        }
      });
    });
  });
});