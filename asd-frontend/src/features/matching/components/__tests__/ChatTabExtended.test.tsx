import { render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { ChakraProvider } from '@chakra-ui/react';
import { ChatTab } from '../ChatTab';
import * as api from '../../api';
import * as chatTabsStore from '../../store/chatTabsStore';

// Mock all API hooks
vi.mock('../../api', () => ({
  useChatMessages: vi.fn(),
  useSendMessage: vi.fn(),
  useCreateChatConversation: vi.fn(),
  useGetUserProfile: vi.fn()
}));

// Mock the store
vi.mock('../../store/chatTabsStore', () => ({
  useChatTabsStore: vi.fn()
}));

// Mock child components to focus on integration
vi.mock('../UserProfileModal', () => ({
  UserProfileModal: ({ isOpen, userId }: any) => 
    isOpen ? <div data-testid="user-profile-modal">Profile Modal for {userId}</div> : null
}));

vi.mock('../CollaborationInviteModal', () => ({
  CollaborationInviteModal: ({ isOpen, receiverName }: any) => 
    isOpen ? <div data-testid="collaboration-invite-modal">Invite Modal for {receiverName}</div> : null
}));

const mockUseChatMessages = vi.mocked(api.useChatMessages);
const mockUseSendMessage = vi.mocked(api.useSendMessage);
const mockUseCreateChatConversation = vi.mocked(api.useCreateChatConversation);
const mockUseGetUserProfile = vi.mocked(api.useGetUserProfile);
const mockUseChatTabsStore = vi.mocked(chatTabsStore.useChatTabsStore);

// Test wrapper with required providers
const TestWrapper = ({ children }: { children: React.ReactNode }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  });

  return (
    <QueryClientProvider client={queryClient}>
      <ChakraProvider>
        {children}
      </ChakraProvider>
    </QueryClientProvider>
  );
};

describe('ChatTab Extended Features', () => {
  const mockTab = {
    id: 'chat-tab-123',
    targetUserId: 'professional-1',
    targetUserInfo: {
      id: 'professional-1',
      name: '专业老师 1',
      avatar: 'https://example.com/avatar.jpg',
      role: 'professional' as const
    },
    isActive: true,
    unreadCount: 0,
    createdAt: new Date()
  };

  const mockSetProfileModalOpen = vi.fn();
  const mockSetInviteSent = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    // Mock store with default values
    mockUseChatTabsStore.mockReturnValue({
      profileModalOpen: {},
      setProfileModalOpen: mockSetProfileModalOpen,
      inviteSentStatus: {},
      setInviteSent: mockSetInviteSent
    } as any);

    // Mock API hooks with default responses
    mockUseChatMessages.mockReturnValue({
      data: { messages: [], pagination: { page: 1, limit: 50, total: 0, hasMore: false } },
      isLoading: false,
      error: null
    } as any);

    mockUseSendMessage.mockReturnValue({
      mutateAsync: vi.fn().mockResolvedValue({}),
      isPending: false
    } as any);

    mockUseCreateChatConversation.mockReturnValue({
      mutate: vi.fn()
    } as any);

    mockUseGetUserProfile.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: null
    } as any);
  });

  it('renders user info header with clickable area', () => {
    render(
      <TestWrapper>
        <ChatTab tab={mockTab} />
      </TestWrapper>
    );

    expect(screen.getByText('专业老师 1')).toBeInTheDocument();
    expect(screen.getByText('专业咨询师')).toBeInTheDocument();
    expect(screen.getByLabelText('查看用户资料')).toBeInTheDocument();
  });

  it('renders collaboration invite button', () => {
    render(
      <TestWrapper>
        <ChatTab tab={mockTab} />
      </TestWrapper>
    );

    const inviteButton = screen.getByRole('button', { name: /合作邀请/i });
    expect(inviteButton).toBeInTheDocument();
    expect(inviteButton).not.toBeDisabled();
    expect(screen.getByText('合作邀请')).toBeInTheDocument();
  });

  it('shows "已邀请" when invite has been sent', () => {
    mockUseChatTabsStore.mockReturnValue({
      profileModalOpen: {},
      setProfileModalOpen: mockSetProfileModalOpen,
      inviteSentStatus: { [mockTab.id]: true },
      setInviteSent: mockSetInviteSent
    } as any);

    render(
      <TestWrapper>
        <ChatTab tab={mockTab} />
      </TestWrapper>
    );

    const inviteButton = screen.getByRole('button', { name: /合作邀请/i });
    expect(inviteButton).toBeDisabled();
    expect(screen.getByText('已邀请')).toBeInTheDocument();
  });

  it('opens profile modal when user info is clicked', async () => {
    const user = userEvent.setup();

    render(
      <TestWrapper>
        <ChatTab tab={mockTab} />
      </TestWrapper>
    );

    const userInfoArea = screen.getByLabelText('查看用户资料');
    await user.click(userInfoArea);

    expect(mockSetProfileModalOpen).toHaveBeenCalledWith(mockTab.id, true);
  });

  it('opens invite modal when invite button is clicked', async () => {
    const user = userEvent.setup();

    render(
      <TestWrapper>
        <ChatTab tab={mockTab} />
      </TestWrapper>
    );

    const inviteButton = screen.getByRole('button', { name: /合作邀请/i });
    await user.click(inviteButton);

    // Should show the invite modal
    await waitFor(() => {
      expect(screen.getByTestId('collaboration-invite-modal')).toBeInTheDocument();
    });
  });

  it('shows profile modal when state is open', () => {
    mockUseChatTabsStore.mockReturnValue({
      profileModalOpen: { [mockTab.id]: true },
      setProfileModalOpen: mockSetProfileModalOpen,
      inviteSentStatus: {},
      setInviteSent: mockSetInviteSent
    } as any);

    render(
      <TestWrapper>
        <ChatTab tab={mockTab} />
      </TestWrapper>
    );

    expect(screen.getByTestId('user-profile-modal')).toBeInTheDocument();
    expect(screen.getByText(`Profile Modal for ${mockTab.targetUserInfo.id}`)).toBeInTheDocument();
  });

  it('does not show profile modal when state is closed', () => {
    mockUseChatTabsStore.mockReturnValue({
      profileModalOpen: { [mockTab.id]: false },
      setProfileModalOpen: mockSetProfileModalOpen,
      inviteSentStatus: {},
      setInviteSent: mockSetInviteSent
    } as any);

    render(
      <TestWrapper>
        <ChatTab tab={mockTab} />
      </TestWrapper>
    );

    expect(screen.queryByTestId('user-profile-modal')).not.toBeInTheDocument();
  });

  it('handles hover effect on user info area', async () => {
    const user = userEvent.setup();

    render(
      <TestWrapper>
        <ChatTab tab={mockTab} />
      </TestWrapper>
    );

    const userInfoArea = screen.getByLabelText('查看用户资料');
    
    // Verify it has hover styling classes
    expect(userInfoArea).toHaveStyle('cursor: pointer');
  });

  it('renders correct badge for parent users', () => {
    const parentTab = {
      ...mockTab,
      targetUserInfo: {
        ...mockTab.targetUserInfo,
        role: 'parent' as const
      }
    };

    render(
      <TestWrapper>
        <ChatTab tab={parentTab} />
      </TestWrapper>
    );

    expect(screen.getByText('家长')).toBeInTheDocument();
  });

  it('passes correct props to UserProfileModal', () => {
    mockUseChatTabsStore.mockReturnValue({
      profileModalOpen: { [mockTab.id]: true },
      setProfileModalOpen: mockSetProfileModalOpen,
      inviteSentStatus: {},
      setInviteSent: mockSetInviteSent
    } as any);

    render(
      <TestWrapper>
        <ChatTab tab={mockTab} />
      </TestWrapper>
    );

    const modal = screen.getByTestId('user-profile-modal');
    expect(modal).toBeInTheDocument();
  });

  it('passes correct props to CollaborationInviteModal', async () => {
    const user = userEvent.setup();

    render(
      <TestWrapper>
        <ChatTab tab={mockTab} />
      </TestWrapper>
    );

    const inviteButton = screen.getByRole('button', { name: /合作邀请/i });
    await user.click(inviteButton);

    await waitFor(() => {
      const modal = screen.getByTestId('collaboration-invite-modal');
      expect(modal).toBeInTheDocument();
      expect(modal).toHaveTextContent(`Invite Modal for ${mockTab.targetUserInfo.name}`);
    });
  });

  it('maintains existing chat functionality', () => {
    render(
      <TestWrapper>
        <ChatTab tab={mockTab} />
      </TestWrapper>
    );

    // Verify existing chat elements are still present
    expect(screen.getByPlaceholderText('输入消息...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /发送消息/i })).toBeInTheDocument();
    expect(screen.getByText('按 Enter 发送，Shift + Enter 换行')).toBeInTheDocument();
  });

  it('handles missing store state gracefully', () => {
    mockUseChatTabsStore.mockReturnValue({
      profileModalOpen: {},
      setProfileModalOpen: mockSetProfileModalOpen,
      inviteSentStatus: {},
      setInviteSent: mockSetInviteSent
    } as any);

    render(
      <TestWrapper>
        <ChatTab tab={mockTab} />
      </TestWrapper>
    );

    // Should render without errors
    expect(screen.getByText('专业老师 1')).toBeInTheDocument();
    expect(screen.getByText('合作邀请')).toBeInTheDocument();
  });

  it('updates aria-label correctly for user info area', () => {
    render(
      <TestWrapper>
        <ChatTab tab={mockTab} />
      </TestWrapper>
    );

    const userInfoArea = screen.getByLabelText('查看用户资料');
    expect(userInfoArea).toHaveAttribute('aria-label', '查看用户资料');
  });

  it('updates aria-label correctly for invite button', () => {
    render(
      <TestWrapper>
        <ChatTab tab={mockTab} />
      </TestWrapper>
    );

    const inviteButton = screen.getByLabelText('发起合作邀请');
    expect(inviteButton).toHaveAttribute('aria-label', '发起合作邀请');
  });
});