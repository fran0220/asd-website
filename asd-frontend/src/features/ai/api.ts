import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { 
  Thread, 
  ThreadMessage, 
  CreateThreadRequest, 
  ThreadListResponse 
} from './types';

// Mock API client - in production, this would use actual API endpoints
const mockApiClient = {
  get: async (url: string, params?: Record<string, unknown>) => {
    // Mock implementation for development
    console.log(`Mock GET: ${url}`, params);
    
    if (url.includes('/copilotkit/threads')) {
      // Return mock threads data
      const mockThreads: Thread[] = [
        {
          id: '1',
          userId: 'user-1',
          title: '新建对话',
          createdAt: new Date(),
          updatedAt: new Date(),
          lastMessageAt: new Date(),
          messageCount: 5,
          isActive: true,
          metadata: { tags: ['general'], category: 'chat' }
        },
        {
          id: '2', 
          userId: 'user-1',
          title: '技术咨询',
          createdAt: new Date(Date.now() - 86400000),
          updatedAt: new Date(Date.now() - 86400000),
          lastMessageAt: new Date(Date.now() - 86400000),
          messageCount: 12,
          isActive: false,
          metadata: { tags: ['tech'], category: 'consultation' }
        }
      ];
      
      return {
        data: {
          threads: mockThreads,
          total: mockThreads.length,
          hasMore: false
        }
      };
    }
    
    if (url.includes('/messages')) {
      // Return mock messages for a thread
      const mockMessages: ThreadMessage[] = [
        {
          id: 'msg-1',
          threadId: '1',
          role: 'user',
          content: '你好，我需要一些帮助',
          timestamp: new Date(),
        },
        {
          id: 'msg-2',
          threadId: '1', 
          role: 'assistant',
          content: '你好！我很乐意帮助你。请告诉我你需要什么帮助？',
          timestamp: new Date(),
        }
      ];
      
      return { data: mockMessages };
    }
    
    throw new Error(`Mock API: Unknown endpoint ${url}`);
  },
  
  post: async (url: string, data: Record<string, unknown>) => {
    console.log(`Mock POST: ${url}`, data);
    
    if (url.includes('/copilotkit/threads')) {
      // Create new thread
      const newThread: Thread = {
        id: Date.now().toString(),
        userId: 'user-1',
        title: data.title || '新对话',
        createdAt: new Date(),
        updatedAt: new Date(),
        lastMessageAt: new Date(),
        messageCount: 0,
        isActive: true,
        metadata: data.metadata || {}
      };
      
      return { data: newThread };
    }
    
    throw new Error(`Mock API: Unknown POST endpoint ${url}`);
  },
  
  delete: async (url: string) => {
    console.log(`Mock DELETE: ${url}`);
    
    if (url.includes('/copilotkit/threads/')) {
      // Delete thread - just return success
      return { data: { success: true } };
    }
    
    throw new Error(`Mock API: Unknown DELETE endpoint ${url}`);
  }
};

// Query hooks
export const useGetThreads = (params?: {
  limit?: number;
  offset?: number;
  sort?: string;
}) => {
  return useQuery({
    queryKey: ['threads', params],
    queryFn: () => mockApiClient.get('/copilotkit/threads', { params }),
    staleTime: 30000, // 30 seconds
    select: (response) => response.data as ThreadListResponse
  });
};

export const useGetThreadMessages = (threadId: string) => {
  return useQuery({
    queryKey: ['thread', threadId, 'messages'],
    queryFn: () => mockApiClient.get(`/copilotkit/threads/${threadId}/messages`),
    enabled: !!threadId,
    select: (response) => response.data as ThreadMessage[]
  });
};

// Mutation hooks
export const useCreateThread = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreateThreadRequest) => 
      mockApiClient.post('/copilotkit/threads', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['threads'] });
    },
    onError: (error) => {
      console.error('创建对话失败:', error);
    }
  });
};

export const useDeleteThread = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (threadId: string) => 
      mockApiClient.delete(`/copilotkit/threads/${threadId}`),
    onSuccess: (_, threadId) => {
      queryClient.invalidateQueries({ queryKey: ['threads'] });
      queryClient.removeQueries({ queryKey: ['thread', threadId] });
    },
    onError: (error) => {
      console.error('删除对话失败:', error);
    }
  });
};