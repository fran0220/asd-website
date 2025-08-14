import { describe, it, expect, beforeEach, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useChatTabsStore } from '../chatTabsStore';
import type { ChatTab } from '../../types';

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
});

// Mock sessionStorage  
const sessionStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};

Object.defineProperty(window, 'sessionStorage', {
  value: sessionStorageMock
});

describe('chatTabsStore', () => {
  const mockTargetUser1 = {
    id: 'user-1',
    name: '张医生',
    avatar: 'https://example.com/avatar1.jpg',
    role: 'professional' as const
  };

  const mockTargetUser2 = {
    id: 'user-2', 
    name: '李家长',
    avatar: 'https://example.com/avatar2.jpg',
    role: 'parent' as const
  };

  beforeEach(() => {
    // Clear all mocks
    vi.clearAllMocks();
    
    // Mock empty storage by default
    localStorageMock.getItem.mockReturnValue(null);
    sessionStorageMock.getItem.mockReturnValue(null);
    
    // Reset zustand store state
    useChatTabsStore.setState({
      tabs: [],
      activeTabId: null,
      maxTabs: 5,
      isOpen: false
    });
  });

  it('should initialize with empty state', () => {
    const { result } = renderHook(() => useChatTabsStore());
    
    expect(result.current.tabs).toEqual([]);
    expect(result.current.activeTabId).toBeNull();
    expect(result.current.maxTabs).toBe(5);
    expect(result.current.isOpen).toBe(false);
  });

  it('should add a new tab', () => {
    const { result } = renderHook(() => useChatTabsStore());
    
    act(() => {
      result.current.addTab(mockTargetUser1);
    });
    
    expect(result.current.tabs).toHaveLength(1);
    expect(result.current.tabs[0]).toMatchObject({
      targetUserId: 'user-1',
      targetUserInfo: mockTargetUser1,
      isActive: false,
      unreadCount: 0
    });
    expect(result.current.activeTabId).toBe(result.current.tabs[0].id);
    expect(result.current.isOpen).toBe(true);
  });

  it('should activate existing tab when adding same user', () => {
    const { result } = renderHook(() => useChatTabsStore());
    
    // Add tab first time
    act(() => {
      result.current.addTab(mockTargetUser1);
    });
    
    const firstTabId = result.current.tabs[0].id;
    
    // Add another tab to change active tab
    act(() => {
      result.current.addTab(mockTargetUser2);
    });
    
    expect(result.current.activeTabId).not.toBe(firstTabId);
    
    // Add same user again - should activate existing tab
    act(() => {
      result.current.addTab(mockTargetUser1);
    });
    
    expect(result.current.tabs).toHaveLength(2); // Should not create new tab
    expect(result.current.activeTabId).toBe(firstTabId);
    expect(result.current.isOpen).toBe(true);
  });

  it('should enforce max tabs limit', () => {
    const { result } = renderHook(() => useChatTabsStore());
    
    // Add maximum number of tabs
    for (let i = 0; i < 6; i++) {
      act(() => {
        result.current.addTab({
          id: `user-${i}`,
          name: `User ${i}`,
          avatar: `https://example.com/avatar${i}.jpg`,
          role: 'professional'
        });
      });
    }
    
    // Should only have 5 tabs (maxTabs)
    expect(result.current.tabs).toHaveLength(5);
    
    // First tab should be removed (oldest)
    expect(result.current.tabs[0].targetUserId).toBe('user-1'); // user-0 was removed
  });

  it('should remove a tab', () => {
    const { result } = renderHook(() => useChatTabsStore());
    
    // Add two tabs
    act(() => {
      result.current.addTab(mockTargetUser1);
    });
    
    act(() => {
      result.current.addTab(mockTargetUser2);
    });
    
    const firstTabId = result.current.tabs[0].id;
    const secondTabId = result.current.tabs[1].id;
    
    // Remove first tab
    act(() => {
      result.current.removeTab(firstTabId);
    });
    
    expect(result.current.tabs).toHaveLength(1);
    expect(result.current.tabs[0].id).toBe(secondTabId);
  });

  it('should update active tab when removing active tab', () => {
    const { result } = renderHook(() => useChatTabsStore());
    
    // Add two tabs
    act(() => {
      result.current.addTab(mockTargetUser1);
    });
    
    const firstTabId = result.current.tabs[0].id;
    
    act(() => {
      result.current.addTab(mockTargetUser2);
    });
    
    const secondTabId = result.current.tabs[1].id;
    
    // Second tab should be active
    expect(result.current.activeTabId).toBe(secondTabId);
    
    // Remove active (second) tab
    act(() => {
      result.current.removeTab(secondTabId);
    });
    
    // First tab should become active
    expect(result.current.activeTabId).toBe(firstTabId);
  });

  it('should close drawer when all tabs are removed', () => {
    const { result } = renderHook(() => useChatTabsStore());
    
    // Add a tab
    act(() => {
      result.current.addTab(mockTargetUser1);
    });
    
    expect(result.current.isOpen).toBe(true);
    
    const tabId = result.current.tabs[0].id;
    
    // Remove the only tab
    act(() => {
      result.current.removeTab(tabId);
    });
    
    expect(result.current.tabs).toHaveLength(0);
    expect(result.current.activeTabId).toBeNull();
    expect(result.current.isOpen).toBe(false);
  });

  it('should switch active tab', () => {
    const { result } = renderHook(() => useChatTabsStore());
    
    // Add two tabs
    act(() => {
      result.current.addTab(mockTargetUser1);
    });
    
    const firstTabId = result.current.tabs[0].id;
    
    act(() => {
      result.current.addTab(mockTargetUser2);
    });
    
    const secondTabId = result.current.tabs[1].id;
    
    // Switch to first tab
    act(() => {
      result.current.switchTab(firstTabId);
    });
    
    expect(result.current.activeTabId).toBe(firstTabId);
    expect(result.current.isOpen).toBe(true);
  });

  it('should update unread count', () => {
    const { result } = renderHook(() => useChatTabsStore());
    
    // Add a tab
    act(() => {
      result.current.addTab(mockTargetUser1);
    });
    
    const tabId = result.current.tabs[0].id;
    
    // Update unread count
    act(() => {
      result.current.updateUnreadCount(tabId, 5);
    });
    
    expect(result.current.tabs[0].unreadCount).toBe(5);
  });

  it('should not allow negative unread count', () => {
    const { result } = renderHook(() => useChatTabsStore());
    
    // Add a tab
    act(() => {
      result.current.addTab(mockTargetUser1);
    });
    
    const tabId = result.current.tabs[0].id;
    
    // Try to set negative unread count
    act(() => {
      result.current.updateUnreadCount(tabId, -3);
    });
    
    expect(result.current.tabs[0].unreadCount).toBe(0);
  });

  it('should clear all tabs', () => {
    const { result } = renderHook(() => useChatTabsStore());
    
    // Add multiple tabs
    act(() => {
      result.current.addTab(mockTargetUser1);
    });
    
    act(() => {
      result.current.addTab(mockTargetUser2);
    });
    
    expect(result.current.tabs).toHaveLength(2);
    expect(result.current.isOpen).toBe(true);
    
    // Clear all tabs
    act(() => {
      result.current.clearAllTabs();
    });
    
    expect(result.current.tabs).toHaveLength(0);
    expect(result.current.activeTabId).toBeNull();
    expect(result.current.isOpen).toBe(false);
  });

  it('should open drawer when setting isOpen to true', () => {
    const { result } = renderHook(() => useChatTabsStore());
    
    expect(result.current.isOpen).toBe(false);
    
    act(() => {
      result.current.setIsOpen(true);
    });
    
    expect(result.current.isOpen).toBe(true);
  });

  it('should close drawer when setting isOpen to false', () => {
    const { result } = renderHook(() => useChatTabsStore());
    
    // Add a tab to open drawer
    act(() => {
      result.current.addTab(mockTargetUser1);
    });
    
    expect(result.current.isOpen).toBe(true);
    
    act(() => {
      result.current.setIsOpen(false);
    });
    
    expect(result.current.isOpen).toBe(false);
  });

  it('should ignore switch to non-existent tab', () => {
    const { result } = renderHook(() => useChatTabsStore());
    
    // Add a tab
    act(() => {
      result.current.addTab(mockTargetUser1);
    });
    
    const validTabId = result.current.tabs[0].id;
    
    // Try to switch to non-existent tab
    act(() => {
      result.current.switchTab('non-existent-tab');
    });
    
    // Should remain on current active tab
    expect(result.current.activeTabId).toBe(validTabId);
  });

  it('should ignore unread count update for non-existent tab', () => {
    const { result } = renderHook(() => useChatTabsStore());
    
    // Add a tab
    act(() => {
      result.current.addTab(mockTargetUser1);
    });
    
    const originalTab = result.current.tabs[0];
    
    // Try to update non-existent tab
    act(() => {
      result.current.updateUnreadCount('non-existent-tab', 5);
    });
    
    // Tab should remain unchanged
    expect(result.current.tabs[0]).toEqual(originalTab);
  });
});