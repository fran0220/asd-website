import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ChakraProvider, defaultSystem } from '@chakra-ui/react';
import { ChatTabSystem } from '../ChatTabSystem';
import { useChatTabsStore } from '../../store/chatTabsStore';
import type { ChatTab } from '../../types';

// Mock the store
const mockUseChatTabsStore = vi.mocked(useChatTabsStore);

// Mock zustand store
vi.mock('../../store/chatTabsStore', () => ({
  useChatTabsStore: vi.fn()
}));

// Mock ChatTab component
vi.mock('../ChatTab', () => ({
  ChatTab: ({ tab }: { tab: ChatTab }) => (
    <div data-testid={`chat-tab-${tab.id}`}>
      Mock ChatTab for {tab.targetUserInfo.name}
    </div>
  )
}));

describe('ChatTabSystem', () => {
  let queryClient: QueryClient;
  
  const mockTabs: ChatTab[] = [
    {
      id: 'tab-1',
      targetUserId: 'user-1',
      targetUserInfo: {
        id: 'user-1',
        name: '张医生',
        avatar: 'https://example.com/avatar1.jpg',
        role: 'professional'
      },
      isActive: true,
      unreadCount: 2,
      createdAt: new Date('2025-01-01T10:00:00Z')
    },
    {
      id: 'tab-2',
      targetUserId: 'user-2',
      targetUserInfo: {
        id: 'user-2',
        name: '李家长',
        avatar: 'https://example.com/avatar2.jpg',
        role: 'parent'
      },
      isActive: false,
      unreadCount: 0,
      createdAt: new Date('2025-01-01T11:00:00Z')
    }
  ];

  const defaultMockStore = {
    tabs: mockTabs,
    activeTabId: 'tab-1',
    isOpen: true,
    setIsOpen: vi.fn(),
    switchTab: vi.fn(),
    removeTab: vi.fn(),
    addTab: vi.fn(),
    updateUnreadCount: vi.fn(),
    clearAllTabs: vi.fn(),
    maxTabs: 5
  };

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    });
    
    // Reset all mocks
    vi.clearAllMocks();
    
    // Setup default mock store
    mockUseChatTabsStore.mockReturnValue(defaultMockStore);
  });

  const renderComponent = (props = {}) => {
    return render(
      <QueryClientProvider client={queryClient}>
        <ChakraProvider value={defaultSystem}>
          <ChatTabSystem {...props} />
        </ChakraProvider>
      </QueryClientProvider>
    );
  };

  it('should not render when there are no tabs', () => {
    mockUseChatTabsStore.mockReturnValue({
      ...defaultMockStore,
      tabs: [],
      isOpen: false
    });

    const { container } = renderComponent();
    expect(container.firstChild).toBeNull();
  });

  it('should render drawer with chat header when tabs exist', () => {
    renderComponent();

    expect(screen.getByText('聊天咨询')).toBeInTheDocument();
    expect(screen.getByText('2/5')).toBeInTheDocument(); // Tab count badge
  });

  it('should render all tabs in the tab list', () => {
    renderComponent();

    expect(screen.getByText('张医生')).toBeInTheDocument();
    expect(screen.getByText('李家长')).toBeInTheDocument();
  });

  it('should display unread count badge for tabs with unread messages', () => {
    renderComponent();

    // First tab has 2 unread messages
    const unreadBadge = screen.getByText('2');
    expect(unreadBadge).toBeInTheDocument();
  });

  it('should call switchTab when a tab is clicked', () => {
    const mockSwitchTab = vi.fn();
    mockUseChatTabsStore.mockReturnValue({
      ...defaultMockStore,
      switchTab: mockSwitchTab
    });

    renderComponent();

    const secondTab = screen.getByText('李家长');
    fireEvent.click(secondTab);

    expect(mockSwitchTab).toHaveBeenCalledWith('tab-2');
  });

  it('should call removeTab when close button is clicked', () => {
    const mockRemoveTab = vi.fn();
    mockUseChatTabsStore.mockReturnValue({
      ...defaultMockStore,
      removeTab: mockRemoveTab
    });

    renderComponent();

    // Find close buttons (there should be multiple, one for each tab)
    const closeButtons = screen.getAllByRole('button', { name: /关闭聊天/ });
    expect(closeButtons).toHaveLength(2);

    fireEvent.click(closeButtons[0]);

    expect(mockRemoveTab).toHaveBeenCalledWith('tab-1');
  });

  it('should call setIsOpen when minimize button is clicked', () => {
    const mockSetIsOpen = vi.fn();
    mockUseChatTabsStore.mockReturnValue({
      ...defaultMockStore,
      setIsOpen: mockSetIsOpen
    });

    renderComponent();

    const minimizeButton = screen.getByRole('button', { name: '最小化' });
    fireEvent.click(minimizeButton);

    expect(mockSetIsOpen).toHaveBeenCalledWith(false);
  });

  it('should render active chat tab content', () => {
    renderComponent();

    // Should render the ChatTab component for the active tab
    expect(screen.getByTestId('chat-tab-tab-1')).toBeInTheDocument();
    expect(screen.getByText('Mock ChatTab for 张医生')).toBeInTheDocument();
  });

  it('should handle tab switching correctly', async () => {
    const mockSwitchTab = vi.fn();
    mockUseChatTabsStore.mockReturnValue({
      ...defaultMockStore,
      switchTab: mockSwitchTab,
      activeTabId: 'tab-2' // Second tab is active
    });

    renderComponent();

    // Should render the second tab's content
    expect(screen.getByTestId('chat-tab-tab-2')).toBeInTheDocument();
    expect(screen.getByText('Mock ChatTab for 李家长')).toBeInTheDocument();
  });

  it('should handle empty active tab gracefully', () => {
    mockUseChatTabsStore.mockReturnValue({
      ...defaultMockStore,
      activeTabId: null
    });

    renderComponent();

    // Should still render the drawer but without active content
    expect(screen.getByText('聊天咨询')).toBeInTheDocument();
  });

  it('should handle max tabs limit display', () => {
    const manyTabs = Array.from({ length: 5 }, (_, i) => ({
      ...mockTabs[0],
      id: `tab-${i}`,
      targetUserId: `user-${i}`,
      targetUserInfo: {
        ...mockTabs[0].targetUserInfo,
        id: `user-${i}`,
        name: `用户${i}`
      }
    }));

    mockUseChatTabsStore.mockReturnValue({
      ...defaultMockStore,
      tabs: manyTabs
    });

    renderComponent();

    // Should show 5/5 in the badge
    expect(screen.getByText('5/5')).toBeInTheDocument();
  });

  it('should prevent tab close event from bubbling to tab switch', () => {
    const mockSwitchTab = vi.fn();
    const mockRemoveTab = vi.fn();
    
    mockUseChatTabsStore.mockReturnValue({
      ...defaultMockStore,
      switchTab: mockSwitchTab,
      removeTab: mockRemoveTab
    });

    renderComponent();

    const closeButton = screen.getAllByRole('button', { name: /关闭聊天/ })[0];
    fireEvent.click(closeButton);

    // Only removeTab should be called, not switchTab
    expect(mockRemoveTab).toHaveBeenCalledWith('tab-1');
    expect(mockSwitchTab).not.toHaveBeenCalled();
  });
});