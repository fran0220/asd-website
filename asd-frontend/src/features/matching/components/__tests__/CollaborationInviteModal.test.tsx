import { render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { ChakraProvider } from '@chakra-ui/react';
import { CollaborationInviteModal } from '../CollaborationInviteModal';
import * as api from '../../api';
import * as chatTabsStore from '../../store/chatTabsStore';

// Mock the API module
vi.mock('../../api', () => ({
  useCreateCollaborationInvite: vi.fn()
}));

// Mock the store
vi.mock('../../store/chatTabsStore', () => ({
  useChatTabsStore: vi.fn()
}));

const mockUseCreateCollaborationInvite = vi.mocked(api.useCreateCollaborationInvite);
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

describe('CollaborationInviteModal', () => {
  const defaultProps = {
    isOpen: true,
    onClose: vi.fn(),
    receiverId: 'professional-1',
    receiverName: '专业老师 1',
    receiverAvatar: 'https://example.com/avatar.jpg',
    receiverRole: 'professional' as const,
    tabId: 'chat-tab-123',
    onSuccess: vi.fn()
  };

  const mockMutateAsync = vi.fn();
  const mockSetInviteSent = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    // Mock store
    mockUseChatTabsStore.mockReturnValue({
      setInviteSent: mockSetInviteSent
    } as any);

    // Mock API hook with default success state
    mockUseCreateCollaborationInvite.mockReturnValue({
      mutateAsync: mockMutateAsync,
      isPending: false,
      error: null
    } as any);

    mockMutateAsync.mockResolvedValue({
      id: 'invite-123',
      status: 'pending'
    });
  });

  it('renders modal correctly with receiver info', () => {
    render(
      <TestWrapper>
        <CollaborationInviteModal {...defaultProps} />
      </TestWrapper>
    );

    expect(screen.getByText('发起合作邀请')).toBeInTheDocument();
    expect(screen.getByText('专业老师 1')).toBeInTheDocument();
    expect(screen.getByText('专业咨询师')).toBeInTheDocument();
    expect(screen.getByText('邀请消息')).toBeInTheDocument();
    expect(screen.getByText('发送邀请')).toBeInTheDocument();
    expect(screen.getByText('取消')).toBeInTheDocument();
  });

  it('renders correct badge for parent user', () => {
    const parentProps = {
      ...defaultProps,
      receiverName: '家长用户 1',
      receiverRole: 'parent' as const
    };

    render(
      <TestWrapper>
        <CollaborationInviteModal {...parentProps} />
      </TestWrapper>
    );

    expect(screen.getByText('家长用户 1')).toBeInTheDocument();
    expect(screen.getByText('家长用户')).toBeInTheDocument();
  });

  it('shows default message for professional', () => {
    render(
      <TestWrapper>
        <CollaborationInviteModal {...defaultProps} />
      </TestWrapper>
    );

    const textbox = screen.getByRole('textbox');
    expect(textbox).toHaveValue(
      expect.stringContaining('您好 专业老师 1，我对您的专业服务很感兴趣')
    );
  });

  it('shows default message for parent', () => {
    const parentProps = {
      ...defaultProps,
      receiverName: '家长用户 1',
      receiverRole: 'parent' as const
    };

    render(
      <TestWrapper>
        <CollaborationInviteModal {...parentProps} />
      </TestWrapper>
    );

    const textbox = screen.getByRole('textbox');
    expect(textbox).toHaveValue(
      expect.stringContaining('您好 家长用户 1，我认为我的专业能力')
    );
  });

  it('updates character counter when typing', async () => {
    const user = userEvent.setup();

    render(
      <TestWrapper>
        <CollaborationInviteModal {...defaultProps} />
      </TestWrapper>
    );

    const textbox = screen.getByRole('textbox');
    
    // Clear and type new message
    await user.clear(textbox);
    await user.type(textbox, '测试消息');

    expect(screen.getByText('4 / 500')).toBeInTheDocument();
  });

  it('validates message length', async () => {
    const user = userEvent.setup();

    render(
      <TestWrapper>
        <CollaborationInviteModal {...defaultProps} />
      </TestWrapper>
    );

    const textbox = screen.getByRole('textbox');
    const sendButton = screen.getByRole('button', { name: /发送邀请/i });
    
    // Clear textbox (too short)
    await user.clear(textbox);
    await user.type(textbox, '短消息');

    await user.click(sendButton);

    await waitFor(() => {
      expect(screen.getByText('邀请消息至少需要10个字符')).toBeInTheDocument();
    });
  });

  it('validates empty message', async () => {
    const user = userEvent.setup();

    render(
      <TestWrapper>
        <CollaborationInviteModal {...defaultProps} />
      </TestWrapper>
    );

    const textbox = screen.getByRole('textbox');
    const sendButton = screen.getByRole('button', { name: /发送邀请/i });
    
    // Clear textbox completely
    await user.clear(textbox);

    await user.click(sendButton);

    await waitFor(() => {
      expect(screen.getByText('请输入邀请消息')).toBeInTheDocument();
    });
  });

  it('submits invitation successfully', async () => {
    const user = userEvent.setup();

    render(
      <TestWrapper>
        <CollaborationInviteModal {...defaultProps} />
      </TestWrapper>
    );

    const sendButton = screen.getByRole('button', { name: /发送邀请/i });
    
    await user.click(sendButton);

    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith({
        receiverId: 'professional-1',
        message: expect.stringContaining('您好 专业老师 1'),
        fromChatId: 'chat-professional-1-chat-tab-123'
      });
    });

    await waitFor(() => {
      expect(mockSetInviteSent).toHaveBeenCalledWith('chat-tab-123', true);
      expect(defaultProps.onSuccess).toHaveBeenCalled();
      expect(defaultProps.onClose).toHaveBeenCalled();
    });
  });

  it('shows loading state when submitting', async () => {
    const user = userEvent.setup();
    
    // Mock pending state
    mockUseCreateCollaborationInvite.mockReturnValue({
      mutateAsync: mockMutateAsync,
      isPending: true,
      error: null
    } as any);

    render(
      <TestWrapper>
        <CollaborationInviteModal {...defaultProps} />
      </TestWrapper>
    );

    const sendButton = screen.getByRole('button', { name: /发送邀请/i });
    expect(sendButton).toBeDisabled();
    
    const textbox = screen.getByRole('textbox');
    expect(textbox).toBeDisabled();
  });

  it('shows error message when submission fails', async () => {
    const user = userEvent.setup();
    const errorMessage = 'Failed to send invitation';
    
    // Mock error state
    mockUseCreateCollaborationInvite.mockReturnValue({
      mutateAsync: mockMutateAsync,
      isPending: false,
      error: new Error(errorMessage)
    } as any);

    render(
      <TestWrapper>
        <CollaborationInviteModal {...defaultProps} />
      </TestWrapper>
    );

    expect(screen.getByText('发送失败')).toBeInTheDocument();
    expect(screen.getByText(errorMessage)).toBeInTheDocument();
  });

  it('calls onClose when cancel button is clicked', async () => {
    const user = userEvent.setup();
    const onCloseMock = vi.fn();

    render(
      <TestWrapper>
        <CollaborationInviteModal {...defaultProps} onClose={onCloseMock} />
      </TestWrapper>
    );

    const cancelButton = screen.getByRole('button', { name: /取消/i });
    await user.click(cancelButton);

    expect(onCloseMock).toHaveBeenCalledOnce();
  });

  it('calls onClose when dialog close button is clicked', async () => {
    const user = userEvent.setup();
    const onCloseMock = vi.fn();

    render(
      <TestWrapper>
        <CollaborationInviteModal {...defaultProps} onClose={onCloseMock} />
      </TestWrapper>
    );

    const closeButton = screen.getByRole('button', { name: /close/i });
    await user.click(closeButton);

    expect(onCloseMock).toHaveBeenCalledOnce();
  });

  it('does not render when isOpen is false', () => {
    render(
      <TestWrapper>
        <CollaborationInviteModal {...defaultProps} isOpen={false} />
      </TestWrapper>
    );

    expect(screen.queryByText('发起合作邀请')).not.toBeInTheDocument();
  });

  it('disables send button when message is invalid', async () => {
    const user = userEvent.setup();

    render(
      <TestWrapper>
        <CollaborationInviteModal {...defaultProps} />
      </TestWrapper>
    );

    const textbox = screen.getByRole('textbox');
    const sendButton = screen.getByRole('button', { name: /发送邀请/i });
    
    // Clear textbox (invalid state)
    await user.clear(textbox);

    expect(sendButton).toBeDisabled();
  });

  it('handles submission error gracefully', async () => {
    const user = userEvent.setup();
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    
    // Mock rejection
    mockMutateAsync.mockRejectedValue(new Error('Network error'));

    render(
      <TestWrapper>
        <CollaborationInviteModal {...defaultProps} />
      </TestWrapper>
    );

    const sendButton = screen.getByRole('button', { name: /发送邀请/i });
    await user.click(sendButton);

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith('Invite submission failed:', expect.any(Error));
    });

    consoleSpy.mockRestore();
  });
});