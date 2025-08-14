import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';
import { 
  useCreateChatConversation, 
  useSendMessage, 
  useChatMessages, 
  useMarkMessagesRead 
} from '../api';

// Mock console methods to avoid noise in tests
const consoleSpy = {
  log: vi.spyOn(console, 'log').mockImplementation(() => {}),
  error: vi.spyOn(console, 'error').mockImplementation(() => {})
};

describe('Chat API Hooks', () => {
  let queryClient: QueryClient;
  
  const createWrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
        mutations: {
          retry: false,
        },
      },
    });
    
    vi.clearAllMocks();
  });

  afterAll(() => {
    consoleSpy.log.mockRestore();
    consoleSpy.error.mockRestore();
  });

  describe('useCreateChatConversation', () => {
    it('should create a chat conversation successfully', async () => {
      const { result } = renderHook(() => useCreateChatConversation(), {
        wrapper: createWrapper,
      });

      expect(result.current.isPending).toBe(false);

      // Trigger mutation
      result.current.mutate({ targetUserId: 'user-123' });

      expect(result.current.isPending).toBe(true);

      // Wait for mutation to complete
      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toMatchObject({
        chatId: expect.stringContaining('chat-user-123'),
        createdAt: expect.any(String)
      });
    });

    it('should log success message', async () => {
      const { result } = renderHook(() => useCreateChatConversation(), {
        wrapper: createWrapper,
      });

      result.current.mutate({ targetUserId: 'user-123' });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(consoleSpy.log).toHaveBeenCalledWith(
        'Chat conversation created:',
        expect.objectContaining({
          chatId: expect.stringContaining('chat-user-123')
        })
      );
    });

    it('should invalidate conversations queries on success', async () => {
      const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');
      
      const { result } = renderHook(() => useCreateChatConversation(), {
        wrapper: createWrapper,
      });

      result.current.mutate({ targetUserId: 'user-123' });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(invalidateSpy).toHaveBeenCalledWith({
        queryKey: ['chat', 'conversations']
      });
    });
  });

  describe('useSendMessage', () => {
    const mockChatId = 'chat-user-123-456';
    const mockContent = '测试消息内容';

    it('should send a message successfully', async () => {
      const { result } = renderHook(() => useSendMessage(), {
        wrapper: createWrapper,
      });

      expect(result.current.isPending).toBe(false);

      // Trigger mutation
      result.current.mutate({ chatId: mockChatId, content: mockContent });

      expect(result.current.isPending).toBe(true);

      // Wait for mutation to complete
      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toMatchObject({
        messageId: expect.stringMatching(/^msg-/),
        timestamp: expect.any(String)
      });
    });

    it('should perform optimistic update on mutation', () => {
      // Set initial messages data
      queryClient.setQueryData(['chat', 'messages', mockChatId], {
        messages: [],
        pagination: { page: 1, limit: 50, total: 0, hasMore: false }
      });

      const { result } = renderHook(() => useSendMessage(), {
        wrapper: createWrapper,
      });

      // Trigger mutation
      result.current.mutate({ chatId: mockChatId, content: mockContent });

      // Check optimistic update
      const updatedData = queryClient.getQueryData(['chat', 'messages', mockChatId]);
      expect(updatedData).toMatchObject({
        messages: [
          {
            chatId: mockChatId,
            content: mockContent,
            senderId: 'current-user-id',
            type: 'text',
            status: 'sending'
          }
        ]
      });
    });

    it('should update message status after successful send', async () => {
      // Set initial messages data
      queryClient.setQueryData(['chat', 'messages', mockChatId], {
        messages: [],
        pagination: { page: 1, limit: 50, total: 0, hasMore: false }
      });

      const { result } = renderHook(() => useSendMessage(), {
        wrapper: createWrapper,
      });

      result.current.mutate({ chatId: mockChatId, content: mockContent });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      // Check that message status was updated
      const finalData = queryClient.getQueryData(['chat', 'messages', mockChatId]);
      expect(finalData).toMatchObject({
        messages: [
          expect.objectContaining({
            content: mockContent,
            status: 'sent'
          })
        ]
      });
    });

    it('should rollback on error', async () => {
      const originalMessages = [
        { id: 'existing-msg', content: '现有消息', status: 'sent' }
      ];
      
      // Set initial messages data
      queryClient.setQueryData(['chat', 'messages', mockChatId], {
        messages: originalMessages,
        pagination: { page: 1, limit: 50, total: 1, hasMore: false }
      });

      // Mock a failing API call
      vi.spyOn(Math, 'random').mockReturnValue(0.01); // Force failure (< 0.05)

      const { result } = renderHook(() => useSendMessage(), {
        wrapper: createWrapper,
      });

      result.current.mutate({ chatId: mockChatId, content: mockContent });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      // Check that data was rolled back
      const rolledBackData = queryClient.getQueryData(['chat', 'messages', mockChatId]);
      expect(rolledBackData).toMatchObject({
        messages: originalMessages
      });

      vi.spyOn(Math, 'random').mockRestore();
    });
  });

  describe('useChatMessages', () => {
    const mockChatId = 'chat-user-123-456';

    it('should fetch chat messages successfully', async () => {
      const { result } = renderHook(() => useChatMessages(mockChatId), {
        wrapper: createWrapper,
      });

      expect(result.current.isLoading).toBe(true);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toMatchObject({
        messages: expect.arrayContaining([
          expect.objectContaining({
            id: expect.any(String),
            chatId: mockChatId,
            content: expect.any(String),
            type: 'text'
          })
        ]),
        pagination: expect.objectContaining({
          page: 1,
          limit: 50,
          total: expect.any(Number)
        })
      });
    });

    it('should not fetch when chatId is empty', () => {
      const { result } = renderHook(() => useChatMessages(''), {
        wrapper: createWrapper,
      });

      expect(result.current.isLoading).toBe(false);
      expect(result.current.data).toBeUndefined();
    });

    it('should generate consistent mock messages', async () => {
      const { result } = renderHook(() => useChatMessages(mockChatId), {
        wrapper: createWrapper,
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      const messages = result.current.data?.messages || [];
      
      // Should have some messages
      expect(messages.length).toBeGreaterThan(0);
      
      // Messages should alternate between users (every 3rd is from current user)
      const ownMessages = messages.filter(msg => msg.senderId === 'current-user-id');
      const otherMessages = messages.filter(msg => msg.senderId !== 'current-user-id');
      
      expect(ownMessages.length).toBeGreaterThan(0);
      expect(otherMessages.length).toBeGreaterThan(0);
    });

    it('should have proper message timestamps', async () => {
      const { result } = renderHook(() => useChatMessages(mockChatId), {
        wrapper: createWrapper,
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      const messages = result.current.data?.messages || [];
      
      // All messages should have valid timestamps
      messages.forEach(message => {
        expect(message.timestamp).toBeInstanceOf(Date);
      });
      
      // Messages should be in chronological order (newest first or oldest first)
      if (messages.length > 1) {
        const firstTime = messages[0].timestamp.getTime();
        const lastTime = messages[messages.length - 1].timestamp.getTime();
        expect(firstTime).toBeLessThan(lastTime); // Oldest first order
      }
    });
  });

  describe('useMarkMessagesRead', () => {
    const mockChatId = 'chat-user-123-456';

    it('should mark messages as read successfully', async () => {
      const { result } = renderHook(() => useMarkMessagesRead(), {
        wrapper: createWrapper,
      });

      expect(result.current.isPending).toBe(false);

      // Trigger mutation
      result.current.mutate(mockChatId);

      expect(result.current.isPending).toBe(true);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });
    });

    it('should update message statuses in cache', async () => {
      // Set initial messages with unread status
      const initialMessages = [
        {
          id: 'msg-1',
          chatId: mockChatId,
          senderId: 'other-user',
          receiverId: 'current-user-id',
          content: '消息1',
          status: 'sent'
        },
        {
          id: 'msg-2', 
          chatId: mockChatId,
          senderId: 'current-user-id',
          receiverId: 'other-user',
          content: '消息2',
          status: 'sent'
        }
      ];

      queryClient.setQueryData(['chat', 'messages', mockChatId], {
        messages: initialMessages,
        pagination: { page: 1, limit: 50, total: 2, hasMore: false }
      });

      const { result } = renderHook(() => useMarkMessagesRead(), {
        wrapper: createWrapper,
      });

      result.current.mutate(mockChatId);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      // Check that received messages were marked as read
      const updatedData = queryClient.getQueryData(['chat', 'messages', mockChatId]);
      expect(updatedData).toMatchObject({
        messages: [
          {
            id: 'msg-1',
            status: 'read' // Should be updated
          },
          {
            id: 'msg-2',
            status: 'sent' // Should remain unchanged (own message)
          }
        ]
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle network errors gracefully', async () => {
      // Mock a network failure for sendMessage
      vi.spyOn(Math, 'random').mockReturnValue(0.01); // Force failure

      const { result } = renderHook(() => useSendMessage(), {
        wrapper: createWrapper,
      });

      result.current.mutate({ 
        chatId: 'chat-test',
        content: '测试消息'
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toBeInstanceOf(Error);
      expect(result.current.error?.message).toBe('Message sending failed');

      expect(consoleSpy.error).toHaveBeenCalledWith(
        'Failed to send message:',
        expect.any(Error)
      );

      vi.spyOn(Math, 'random').mockRestore();
    });

    it('should retry chat messages query on failure', async () => {
      const { result } = renderHook(() => useChatMessages('failing-chat-id'), {
        wrapper: createWrapper,
      });

      // Initially loading
      expect(result.current.isLoading).toBe(true);

      // Should eventually fail after retries
      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      }, { timeout: 5000 });
    });
  });
});