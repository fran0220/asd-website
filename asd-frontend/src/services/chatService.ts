import { QueryClient } from '@tanstack/react-query';
import type { ChatMessage } from '../features/matching/types';

interface ChatServiceConfig {
  queryClient: QueryClient;
  userId?: string;
}

interface GetChatMessagesResponse {
  messages: ChatMessage[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

class ChatService {
  private eventSource: EventSource | null = null;
  private queryClient: QueryClient;
  private userId: string | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000; // Start with 1 second
  private isConnecting = false;

  constructor(config: ChatServiceConfig) {
    this.queryClient = config.queryClient;
    this.userId = config.userId || null;
  }

  /**
   * Start listening for real-time chat messages via SSE
   */
  startListening(userId: string) {
    if (this.isConnecting || (this.eventSource && this.eventSource.readyState !== EventSource.CLOSED)) {
      console.log('Chat service already connected or connecting');
      return;
    }

    this.userId = userId;
    this.connect();
  }

  /**
   * Stop listening for real-time messages
   */
  stopListening() {
    if (this.eventSource) {
      console.log('Stopping chat service connection');
      this.eventSource.close();
      this.eventSource = null;
    }
    this.isConnecting = false;
    this.reconnectAttempts = 0;
  }

  /**
   * Update user ID and reconnect if necessary
   */
  updateUserId(userId: string) {
    if (this.userId !== userId) {
      this.userId = userId;
      if (this.eventSource) {
        this.stopListening();
        this.startListening(userId);
      }
    }
  }

  /**
   * Get connection status
   */
  isConnected(): boolean {
    return this.eventSource?.readyState === EventSource.OPEN;
  }

  /**
   * Simulate incoming message for testing purposes
   */
  simulateIncomingMessage(chatId: string, content: string, senderId: string) {
    const mockMessage: ChatMessage = {
      id: `sim-${Date.now()}`,
      chatId,
      senderId,
      receiverId: this.userId || 'current-user-id',
      content,
      type: 'text',
      status: 'sent',
      timestamp: new Date(),
    };

    this.handleIncomingMessage(mockMessage);
  }

  private connect() {
    if (!this.userId || this.isConnecting) {
      return;
    }

    this.isConnecting = true;
    
    try {
      // Real SSE endpoint for chat streaming
      const sseUrl = `/api/v1/chat/stream/${this.userId}`;
      
      console.log(`Connecting to chat SSE: ${sseUrl}`);
      
      // Use real EventSource for production
      this.eventSource = new EventSource(sseUrl);
      
      this.eventSource.onopen = this.handleOpen.bind(this);
      this.eventSource.onmessage = this.handleMessage.bind(this);
      this.eventSource.onerror = this.handleError.bind(this);
      
    } catch (error) {
      console.error('Failed to create EventSource:', error);
      this.handleConnectionFailure();
    }
  }


  private handleOpen(event: Event) {
    console.log('Chat SSE connection opened');
    this.isConnecting = false;
    this.reconnectAttempts = 0;
    this.reconnectDelay = 1000; // Reset delay
  }

  private handleMessage(event: MessageEvent) {
    try {
      const messageData = JSON.parse(event.data);
      console.log('Received chat message:', messageData);
      
      // Validate message structure
      if (this.isValidChatMessage(messageData)) {
        this.handleIncomingMessage(messageData);
      } else {
        console.warn('Invalid message format received:', messageData);
      }
    } catch (error) {
      console.error('Failed to parse SSE message:', error, event.data);
    }
  }

  private handleError(event: Event) {
    console.error('Chat SSE connection error:', event);
    
    if (this.eventSource?.readyState === EventSource.CLOSED) {
      this.handleConnectionFailure();
    }
  }

  private handleConnectionFailure() {
    this.isConnecting = false;
    
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`Attempting to reconnect chat service (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
      
      setTimeout(() => {
        if (this.userId) {
          this.connect();
        }
      }, this.reconnectDelay);
      
      // Exponential backoff
      this.reconnectDelay = Math.min(this.reconnectDelay * 2, 30000);
    } else {
      console.error('Max reconnection attempts reached for chat service');
    }
  }

  private isValidChatMessage(data: any): data is ChatMessage {
    return (
      data &&
      typeof data.id === 'string' &&
      typeof data.chatId === 'string' &&
      typeof data.senderId === 'string' &&
      typeof data.receiverId === 'string' &&
      typeof data.content === 'string' &&
      ['text', 'system'].includes(data.type) &&
      ['sending', 'sent', 'failed', 'read'].includes(data.status)
    );
  }

  private handleIncomingMessage(message: ChatMessage) {
    // Update React Query cache with the new message
    this.queryClient.setQueryData<GetChatMessagesResponse>(
      ['chat', 'messages', message.chatId],
      (oldData) => {
        if (!oldData) {
          return {
            messages: [message],
            pagination: {
              page: 1,
              limit: 50,
              total: 1,
              hasMore: false
            }
          };
        }

        // Check if message already exists (prevent duplicates)
        const messageExists = oldData.messages.some(msg => msg.id === message.id);
        if (messageExists) {
          return oldData;
        }

        return {
          ...oldData,
          messages: [...oldData.messages, message],
          pagination: {
            ...oldData.pagination,
            total: oldData.pagination.total + 1
          }
        };
      }
    );

    // Update unread count in chat tabs if the message is for current user
    if (message.receiverId === this.userId) {
      // This would be handled by the chat tabs store
      console.log('New message received for chat:', message.chatId);
    }
  }
}

// Singleton instance
let chatServiceInstance: ChatService | null = null;

/**
 * Get or create the chat service instance
 */
export const getChatService = (queryClient: QueryClient, userId?: string): ChatService => {
  if (!chatServiceInstance) {
    chatServiceInstance = new ChatService({ queryClient, userId });
  }
  
  // Update user ID if provided
  if (userId && userId !== chatServiceInstance['userId']) {
    chatServiceInstance.updateUserId(userId);
  }
  
  return chatServiceInstance;
};

/**
 * Cleanup chat service (call on app unmount)
 */
export const cleanupChatService = () => {
  if (chatServiceInstance) {
    chatServiceInstance.stopListening();
    chatServiceInstance = null;
  }
};

export default ChatService;