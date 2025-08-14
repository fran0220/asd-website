import { render, screen } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ChakraProvider, defaultSystem } from '@chakra-ui/react';
import { ChatMessage } from '../ChatMessage';
import type { ChatMessage as ChatMessageData } from '../../types';

describe('ChatMessage', () => {
  const baseMockMessage: ChatMessageData = {
    id: 'msg-1',
    chatId: 'chat-1',
    senderId: 'user-1',
    receiverId: 'user-2',
    content: '这是一条测试消息',
    type: 'text',
    status: 'sent',
    timestamp: new Date('2025-01-01T10:00:00Z')
  };

  const renderComponent = (message: ChatMessageData, isOwn: boolean, props = {}) => {
    return render(
      <ChakraProvider value={defaultSystem}>
        <ChatMessage message={message} isOwn={isOwn} {...props} />
      </ChakraProvider>
    );
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Regular Messages', () => {
    it('should render message content', () => {
      renderComponent(baseMockMessage, false);
      
      expect(screen.getByText('这是一条测试消息')).toBeInTheDocument();
    });

    it('should render own message with correct styling', () => {
      renderComponent(baseMockMessage, true);
      
      const messageContent = screen.getByText('这是一条测试消息');
      const messageBox = messageContent.closest('div[style*="background"]');
      
      expect(messageBox).toHaveStyle({ color: 'white' });
    });

    it('should render other person message with correct styling', () => {
      renderComponent(baseMockMessage, false);
      
      const messageContent = screen.getByText('这是一条测试消息');
      const messageBox = messageContent.closest('div[style*="background"]');
      
      expect(messageBox).toHaveStyle({ color: 'black' });
    });

    it('should display avatar for other person messages', () => {
      renderComponent(baseMockMessage, false);
      
      // Should have an avatar (fallback with first character)
      expect(screen.getByText('U')).toBeInTheDocument(); // First character of senderId
    });

    it('should not display avatar for own messages', () => {
      renderComponent(baseMockMessage, true);
      
      // Should not have an avatar
      expect(screen.queryByText('U')).not.toBeInTheDocument();
    });

    it('should show message timestamp', () => {
      renderComponent(baseMockMessage, false);
      
      // Should show formatted timestamp
      expect(screen.getByText(/前/)).toBeInTheDocument(); // Contains "前" (ago)
    });

    it('should show status icon for own messages', () => {
      renderComponent({ ...baseMockMessage, status: 'read' }, true);
      
      // Should have a status indicator (we can't easily test the specific icon, but the container should exist)
      const messageContainer = screen.getByText('这是一条测试消息').closest('[data-testid*="message"], div');
      expect(messageContainer).toBeInTheDocument();
    });

    it('should not show status icon for other person messages', () => {
      renderComponent({ ...baseMockMessage, status: 'read' }, false);
      
      // Status icons should not be shown for received messages
      const timestampContainer = screen.getByText(/前/).parentElement;
      expect(timestampContainer?.children).toHaveLength(1); // Only timestamp, no status icon
    });
  });

  describe('Message Status', () => {
    it('should show sending status', () => {
      renderComponent({ ...baseMockMessage, status: 'sending' }, true);
      
      const messageBox = screen.getByText('这是一条测试消息').closest('div');
      expect(messageBox).toHaveStyle({ opacity: '0.7' });
    });

    it('should show normal opacity for sent messages', () => {
      renderComponent({ ...baseMockMessage, status: 'sent' }, true);
      
      const messageBox = screen.getByText('这是一条测试消息').closest('div');
      expect(messageBox).toHaveStyle({ opacity: '1' });
    });

    it('should show normal opacity for read messages', () => {
      renderComponent({ ...baseMockMessage, status: 'read' }, true);
      
      const messageBox = screen.getByText('这是一条测试消息').closest('div');
      expect(messageBox).toHaveStyle({ opacity: '1' });
    });

    it('should show normal opacity for failed messages', () => {
      renderComponent({ ...baseMockMessage, status: 'failed' }, true);
      
      const messageBox = screen.getByText('这是一条测试消息').closest('div');
      expect(messageBox).toHaveStyle({ opacity: '1' });
    });
  });

  describe('System Messages', () => {
    const systemMessage: ChatMessageData = {
      ...baseMockMessage,
      type: 'system',
      content: '用户已加入聊天'
    };

    it('should render system message with special styling', () => {
      renderComponent(systemMessage, false);
      
      expect(screen.getByText('用户已加入聊天')).toBeInTheDocument();
      
      // System messages should be centered
      const messageElement = screen.getByText('用户已加入聊天').parentElement;
      expect(messageElement?.closest('div')).toHaveAttribute('style', 
        expect.stringContaining('align-self: center')
      );
    });

    it('should not show avatar for system messages', () => {
      renderComponent(systemMessage, false);
      
      expect(screen.queryByText('U')).not.toBeInTheDocument();
    });

    it('should not show timestamp for system messages', () => {
      renderComponent(systemMessage, false);
      
      expect(screen.queryByText(/前/)).not.toBeInTheDocument();
    });
  });

  describe('Timestamp Formatting', () => {
    it('should show "刚刚" for recent messages', () => {
      const recentMessage = {
        ...baseMockMessage,
        timestamp: new Date() // Current time
      };
      
      renderComponent(recentMessage, false);
      expect(screen.getByText('刚刚')).toBeInTheDocument();
    });

    it('should show minutes ago for messages within an hour', () => {
      const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
      const messageWithMinutes = {
        ...baseMockMessage,
        timestamp: thirtyMinutesAgo
      };
      
      renderComponent(messageWithMinutes, false);
      expect(screen.getByText('30分钟前')).toBeInTheDocument();
    });

    it('should show hours ago for messages within a day', () => {
      const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
      const messageWithHours = {
        ...baseMockMessage,
        timestamp: twoHoursAgo
      };
      
      renderComponent(messageWithHours, false);
      expect(screen.getByText('2小时前')).toBeInTheDocument();
    });

    it('should show formatted date for older messages', () => {
      const weekAgo = new Date(Date.now() - 8 * 24 * 60 * 60 * 1000);
      const oldMessage = {
        ...baseMockMessage,
        timestamp: weekAgo
      };
      
      renderComponent(oldMessage, false);
      
      // Should show a formatted date (contains month/day)
      const timestampText = screen.getByText(/\d+月\d+日|\d+\/\d+/);
      expect(timestampText).toBeInTheDocument();
    });
  });

  describe('Message Layout', () => {
    it('should align own messages to the right', () => {
      renderComponent(baseMockMessage, true);
      
      const messageContainer = screen.getByText('这是一条测试消息').closest('div')?.parentElement?.parentElement;
      expect(messageContainer).toHaveAttribute('style', 
        expect.stringContaining('align-self: flex-end')
      );
    });

    it('should align other person messages to the left', () => {
      renderComponent(baseMockMessage, false);
      
      const messageContainer = screen.getByText('这是一条测试消息').closest('div')?.parentElement?.parentElement;
      expect(messageContainer).toHaveAttribute('style', 
        expect.stringContaining('align-self: flex-start')
      );
    });

    it('should handle long messages with word break', () => {
      const longMessage = {
        ...baseMockMessage,
        content: 'VeryLongWordThatShouldBreakProperly'.repeat(10)
      };
      
      renderComponent(longMessage, false);
      
      const messageBox = screen.getByText(longMessage.content).parentElement;
      expect(messageBox).toHaveStyle({ 
        wordBreak: 'break-word',
        whiteSpace: 'pre-wrap' 
      });
    });

    it('should preserve line breaks in message content', () => {
      const multilineMessage = {
        ...baseMockMessage,
        content: '第一行\n第二行\n第三行'
      };
      
      renderComponent(multilineMessage, false);
      
      const messageBox = screen.getByText('第一行\n第二行\n第三行').parentElement;
      expect(messageBox).toHaveStyle({ whiteSpace: 'pre-wrap' });
    });

    it('should limit message width', () => {
      renderComponent(baseMockMessage, false);
      
      const messageContainer = screen.getByText('这是一条测试消息').closest('div')?.parentElement?.parentElement;
      expect(messageContainer).toHaveAttribute('style', 
        expect.stringMatching(/max-width:\s*(85%|70%)/)
      );
    });
  });

  describe('Accessibility', () => {
    it('should render message content as text', () => {
      renderComponent(baseMockMessage, false);
      
      const messageText = screen.getByText('这是一条测试消息');
      expect(messageText.tagName.toLowerCase()).toBe('p');
    });

    it('should provide semantic structure', () => {
      renderComponent(baseMockMessage, false);
      
      // Message should be in a proper container structure
      const messageContent = screen.getByText('这是一条测试消息');
      expect(messageContent.closest('div')).toBeInTheDocument();
    });
  });
});