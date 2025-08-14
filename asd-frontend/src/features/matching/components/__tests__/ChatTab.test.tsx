import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ChakraProvider, defaultSystem } from '@chakra-ui/react';
import { ChatTab } from '../ChatTab';
import { useChatMessages, useSendMessage, useCreateChatConversation } from '../../api';
import type { ChatTab as ChatTabData } from '../../types';

// Mock the API hooks
vi.mock('../../api', () => ({
  useChatMessages: vi.fn(),
  useSendMessage: vi.fn(),
  useCreateChatConversation: vi.fn()
}));

// Mock ChatMessage component
vi.mock('../ChatMessage', () => ({
  ChatMessage: ({ message, isOwn }: { message: any; isOwn: boolean }) => (
    <div data-testid={`message-${message.id}`} data-is-own={isOwn}>
      {message.content}
    </div>
  )
}));

const mockUseChatMessages = vi.mocked(useChatMessages);
const mockUseSendMessage = vi.mocked(useSendMessage);
const mockUseCreateChatConversation = vi.mocked(useCreateChatConversation);

describe('ChatTab', () => {
  let queryClient: QueryClient;
  let user: ReturnType<typeof userEvent.setup>;

  const mockTab: ChatTabData = {
    id: 'tab-1',
    targetUserId: 'user-1',
    targetUserInfo: {
      id: 'user-1',
      name: '张医生',
      avatar: 'https://example.com/avatar.jpg',
      role: 'professional'
    },
    isActive: true,
    unreadCount: 0,
    createdAt: new Date('2025-01-01T10:00:00Z')
  };

  const mockMessages = [
    {
      id: 'msg-1',
      chatId: 'chat-user-1-tab-1',
      senderId: 'user-1',
      receiverId: 'current-user-id',
      content: '您好！我是张医生，很高兴为您服务。',
      type: 'text' as const,
      status: 'read' as const,
      timestamp: new Date('2025-01-01T10:00:00Z')
    },
    {
      id: 'msg-2',
      chatId: 'chat-user-1-tab-1',
      senderId: 'current-user-id',
      receiverId: 'user-1',
      content: '您好，我想咨询一下关于孩子教育的问题。',
      type: 'text' as const,
      status: 'sent' as const,
      timestamp: new Date('2025-01-01T10:01:00Z')
    }
  ];

  const defaultMockMessagesQuery = {
    data: {
      messages: mockMessages,
      pagination: {
        page: 1,
        limit: 50,
        total: 2,
        hasMore: false
      }
    },
    isLoading: false,
    error: null
  };

  const defaultMockSendMutation = {
    mutateAsync: vi.fn(),
    isPending: false,
    error: null,
    reset: vi.fn()
  };

  const defaultMockCreateMutation = {
    mutate: vi.fn(),
    isPending: false,
    error: null
  };

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    });
    
    user = userEvent.setup();
    
    // Reset all mocks
    vi.clearAllMocks();
    
    // Setup default mocks
    mockUseChatMessages.mockReturnValue(defaultMockMessagesQuery);
    mockUseSendMessage.mockReturnValue(defaultMockSendMutation);
    mockUseCreateChatConversation.mockReturnValue(defaultMockCreateMutation);
  });

  const renderComponent = (props = {}) => {
    return render(
      <QueryClientProvider client={queryClient}>
        <ChakraProvider value={defaultSystem}>
          <ChatTab tab={mockTab} {...props} />
        </ChakraProvider>
      </QueryClientProvider>
    );
  };

  it('should render chat header with user info', () => {
    renderComponent();

    expect(screen.getByText('张医生')).toBeInTheDocument();
    expect(screen.getByText('专业咨询师')).toBeInTheDocument();
    expect(screen.getByText('在线')).toBeInTheDocument();
  });

  it('should render loading state when messages are loading', () => {
    mockUseChatMessages.mockReturnValue({
      ...defaultMockMessagesQuery,
      isLoading: true,
      data: undefined
    });

    renderComponent();

    expect(screen.getByText('加载聊天记录...')).toBeInTheDocument();
  });

  it('should render error state when messages fail to load', () => {
    mockUseChatMessages.mockReturnValue({
      ...defaultMockMessagesQuery,
      error: new Error('Network error'),
      data: undefined
    });

    renderComponent();

    expect(screen.getByText('加载消息失败')).toBeInTheDocument();
    expect(screen.getByText('请检查网络连接或稍后重试')).toBeInTheDocument();
  });

  it('should render empty state when no messages', () => {
    mockUseChatMessages.mockReturnValue({
      ...defaultMockMessagesQuery,
      data: {
        ...defaultMockMessagesQuery.data!,
        messages: []
      }
    });

    renderComponent();

    expect(screen.getByText('开始与 张医生 的对话')).toBeInTheDocument();
  });

  it('should render messages when data is available', () => {
    renderComponent();

    expect(screen.getByTestId('message-msg-1')).toBeInTheDocument();
    expect(screen.getByTestId('message-msg-2')).toBeInTheDocument();
    expect(screen.getByText('您好！我是张医生，很高兴为您服务。')).toBeInTheDocument();
    expect(screen.getByText('您好，我想咨询一下关于孩子教育的问题。')).toBeInTheDocument();
  });

  it('should identify own messages correctly', () => {
    renderComponent();

    const firstMessage = screen.getByTestId('message-msg-1');
    const secondMessage = screen.getByTestId('message-msg-2');

    // First message is from other user (not own)
    expect(firstMessage).toHaveAttribute('data-is-own', 'false');
    // Second message is from current user (own)
    expect(secondMessage).toHaveAttribute('data-is-own', 'true');
  });

  it('should render message input form', () => {
    renderComponent();

    const messageInput = screen.getByPlaceholderText('输入消息...');
    const sendButton = screen.getByRole('button', { name: /发送消息/ });

    expect(messageInput).toBeInTheDocument();
    expect(sendButton).toBeInTheDocument();
    expect(sendButton).toBeDisabled(); // Initially disabled with empty input
  });

  it('should enable send button when message is typed', async () => {
    renderComponent();

    const messageInput = screen.getByPlaceholderText('输入消息...');
    const sendButton = screen.getByRole('button', { name: /发送消息/ });

    await user.type(messageInput, '测试消息');

    expect(sendButton).toBeEnabled();
  });

  it('should send message when form is submitted', async () => {
    const mockMutateAsync = vi.fn().mockResolvedValue({
      messageId: 'new-msg-id',
      timestamp: new Date().toISOString()
    });

    mockUseSendMessage.mockReturnValue({
      ...defaultMockSendMutation,
      mutateAsync: mockMutateAsync
    });

    renderComponent();

    const messageInput = screen.getByPlaceholderText('输入消息...');
    const sendButton = screen.getByRole('button', { name: /发送消息/ });

    await user.type(messageInput, '测试消息');
    await user.click(sendButton);

    expect(mockMutateAsync).toHaveBeenCalledWith({
      chatId: 'chat-user-1-tab-1',
      content: '测试消息'
    });
  });

  it('should clear input after successful message send', async () => {
    const mockMutateAsync = vi.fn().mockResolvedValue({
      messageId: 'new-msg-id',
      timestamp: new Date().toISOString()
    });

    mockUseSendMessage.mockReturnValue({
      ...defaultMockSendMutation,
      mutateAsync: mockMutateAsync
    });

    renderComponent();

    const messageInput = screen.getByPlaceholderText('输入消息...');

    await user.type(messageInput, '测试消息');
    await user.click(screen.getByRole('button', { name: /发送消息/ }));

    await waitFor(() => {
      expect(messageInput).toHaveValue('');
    });
  });

  it('should send message when Enter is pressed', async () => {
    const mockMutateAsync = vi.fn().mockResolvedValue({
      messageId: 'new-msg-id',
      timestamp: new Date().toISOString()
    });

    mockUseSendMessage.mockReturnValue({
      ...defaultMockSendMutation,
      mutateAsync: mockMutateAsync
    });

    renderComponent();

    const messageInput = screen.getByPlaceholderText('输入消息...');

    await user.type(messageInput, '测试消息');
    await user.keyboard('{Enter}');

    expect(mockMutateAsync).toHaveBeenCalledWith({
      chatId: 'chat-user-1-tab-1',
      content: '测试消息'
    });
  });

  it('should not send message when Shift+Enter is pressed', async () => {
    const mockMutateAsync = vi.fn();

    mockUseSendMessage.mockReturnValue({
      ...defaultMockSendMutation,
      mutateAsync: mockMutateAsync
    });

    renderComponent();

    const messageInput = screen.getByPlaceholderText('输入消息...');

    await user.type(messageInput, '测试消息');
    await user.keyboard('{Shift>}{Enter}{/Shift}');

    expect(mockMutateAsync).not.toHaveBeenCalled();
  });

  it('should disable send button when message is being sent', () => {
    mockUseSendMessage.mockReturnValue({
      ...defaultMockSendMutation,
      isPending: true
    });

    renderComponent();

    const sendButton = screen.getByRole('button', { name: /发送消息/ });
    expect(sendButton).toHaveAttribute('data-loading', '');
  });

  it('should not send empty messages', async () => {
    const mockMutateAsync = vi.fn();

    mockUseSendMessage.mockReturnValue({
      ...defaultMockSendMutation,
      mutateAsync: mockMutateAsync
    });

    renderComponent();

    const messageInput = screen.getByPlaceholderText('输入消息...');
    const sendButton = screen.getByRole('button', { name: /发送消息/ });

    // Try to send empty message
    await user.type(messageInput, '   '); // Only spaces
    await user.click(sendButton);

    expect(mockMutateAsync).not.toHaveBeenCalled();
  });

  it('should handle message send error gracefully', async () => {
    const mockMutateAsync = vi.fn().mockRejectedValue(new Error('Send failed'));
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    mockUseSendMessage.mockReturnValue({
      ...defaultMockSendMutation,
      mutateAsync: mockMutateAsync
    });

    renderComponent();

    const messageInput = screen.getByPlaceholderText('输入消息...');

    await user.type(messageInput, '测试消息');
    await user.click(screen.getByRole('button', { name: /发送消息/ }));

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith('Failed to send message:', expect.any(Error));
    });

    consoleSpy.mockRestore();
  });

  it('should display parent role badge correctly', () => {
    const parentTab = {
      ...mockTab,
      targetUserInfo: {
        ...mockTab.targetUserInfo,
        role: 'parent' as const
      }
    };

    renderComponent({ tab: parentTab });

    expect(screen.getByText('家长')).toBeInTheDocument();
    expect(screen.queryByText('专业咨询师')).not.toBeInTheDocument();
  });
});