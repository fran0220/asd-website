import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { MatchingDisplayParams, MatchingDisplayResponse, UserRole, SearchParams, ChatMessage, UserProfileDetail, CollaborationInvite, InviteRequest } from './types';
import { useMemo } from 'react';
import { useDebounce } from '../../hooks/useDebounce';

// Mock search endpoint handler
const handleSearchEndpoint = async (params: SearchParams) => {
  const { userRole, page = 1, limit = 10, ...filters } = params;
  
  // Apply filters to mock data
  const applyFilters = (items: Record<string, unknown>[]) => {
    let filtered = items;
    
    if (userRole === 'parent') {
      // Filter professionals based on parent criteria
      if (filters.specialties?.length) {
        filtered = filtered.filter(item => {
          const specialties = item.specialties as string[] | undefined;
          return filters.specialties!.some(specialty => 
            specialties?.some((s: string) => s.includes(specialty))
          );
        });
      }
      if (filters.serviceType && filters.serviceType !== 'both') {
        filtered = filtered.filter(item => {
          const availability = item.availability as string;
          return availability === filters.serviceType || availability === 'both';
        });
      }
      if (filters.hourlyRateRange) {
        filtered = filtered.filter(item => {
          const hourlyRate = item.hourlyRate as number;
          return hourlyRate >= filters.hourlyRateRange![0] && 
                 hourlyRate <= filters.hourlyRateRange![1];
        });
      }
      if (filters.location) {
        filtered = filtered.filter(item => {
          const location = item.location as string;
          return location.includes(filters.location!) || filters.location === 'online';
        });
      }
    } else {
      // Filter parent needs based on professional criteria
      if (filters.urgency) {
        filtered = filtered.filter(item => {
          const urgency = item.urgency as string;
          return urgency === filters.urgency;
        });
      }
      if (filters.budgetRange) {
        filtered = filtered.filter(item => {
          const budget = item.budget as number;
          return budget >= filters.budgetRange![0] && 
                 budget <= filters.budgetRange![1];
        });
      }
      if (filters.location) {
        filtered = filtered.filter(item => {
          const location = item.location as string;
          return location.includes(filters.location!) || filters.location === 'online';
        });
      }
    }
    
    return filtered;
  };

  // Generate base mock data
  const baseItems = Array.from({ length: 50 }, (_, i) => {
    if (userRole === 'parent') {
      return {
        id: `professional-search-${i}`,
        avatar: `https://via.placeholder.com/60x60?text=${i + 1}`,
        name: `专业老师 ${i + 1}`,
        specialties: [['数学', '物理'], ['英语', '语文'], ['编程', '科学'], ['艺术', '音乐'], ['体育', '健康']][i % 5],
        location: `${['北京', '上海', '广州', '深圳', '杭州'][i % 5]}`,
        hourlyRate: 300 + (i * 20),
        rating: 4.2 + (i * 0.1) % 1,
        availability: (['online', 'offline', 'both'] as const)[i % 3],
        experience: 3 + (i % 8),
        certificationStatus: 'approved' as const
      };
    } else {
      return {
        id: `parent-need-search-${i}`,
        parentName: `家长 ${i + 1}`,
        childAge: 8 + (i % 5),
        needTitle: `${['数学辅导', '英语培训', '编程启蒙', '艺术培养', '体育训练'][i % 5]}需求`,
        location: `${['北京', '上海', '广州', '深圳', '杭州'][i % 5]}`,
        budget: 200 + (i * 30),
        urgency: (['low', 'medium', 'high'] as const)[i % 3],
        serviceType: (['online', 'offline', 'both'] as const)[i % 3],
        createdAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
        description: `孩子${8 + (i % 5)}岁，希望找专业老师进行针对性指导。`
      };
    }
  });

  const filteredItems = applyFilters(baseItems);
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedItems = filteredItems.slice(startIndex, endIndex);

  return {
    data: {
      data: paginatedItems,
      pagination: {
        page,
        limit,
        total: filteredItems.length,
        hasMore: endIndex < filteredItems.length
      }
    }
  };
};

// Mock API client - replace with real API client
const apiClient = {
  get: async (endpoint: string, options?: { params?: Record<string, unknown> }) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Handle search endpoint
    if (endpoint === '/matching/search') {
      return handleSearchEndpoint(options?.params || {});
    }
    
    // Mock response based on user role for display endpoint
    const { userRole, page = 1, limit = 10 } = options?.params || {};
    
    if (userRole === 'professional') {
      // Mock parent needs for professionals
      const mockParentNeeds = Array.from({ length: limit }, (_, i) => ({
        id: `parent-need-${page}-${i}`,
        parentName: `家长 ${page * limit + i + 1}`,
        childAge: 8 + (i % 5),
        needTitle: `${['数学辅导', '英语培训', '编程启蒙', '艺术培养', '体育训练'][i % 5]}需求`,
        location: `${['北京', '上海', '广州', '深圳', '杭州'][i % 5]}`,
        budget: 200 + (i * 50),
        urgency: (['low', 'medium', 'high'] as const)[i % 3],
        serviceType: (['online', 'offline', 'both'] as const)[i % 3],
        createdAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
        description: `孩子${8 + (i % 5)}岁，希望找专业老师进行针对性指导。`
      }));
      
      return {
        data: {
          data: mockParentNeeds,
          pagination: {
            page,
            limit,
            total: 50,
            hasMore: page < 5
          }
        }
      };
    } else {
      // Mock professionals for parents
      const mockProfessionals = Array.from({ length: limit }, (_, i) => ({
        id: `professional-${page}-${i}`,
        avatar: `https://via.placeholder.com/60x60?text=${page * limit + i + 1}`,
        name: `专业老师 ${page * limit + i + 1}`,
        specialties: [['数学', '物理'], ['英语', '语文'], ['编程', '科学'], ['艺术', '音乐'], ['体育', '健康']][i % 5],
        location: `${['北京', '上海', '广州', '深圳', '杭州'][i % 5]}`,
        hourlyRate: 300 + (i * 100),
        rating: 4.2 + (i * 0.1),
        availability: (['online', 'offline', 'both'] as const)[i % 3],
        experience: 3 + (i % 8),
        certificationStatus: 'approved' as const
      }));
      
      return {
        data: {
          data: mockProfessionals,
          pagination: {
            page,
            limit,
            total: 50,
            hasMore: page < 5
          }
        }
      };
    }
  }
};

// API function
const getMatchingDisplay = async (params: MatchingDisplayParams): Promise<MatchingDisplayResponse> => {
  const response = await apiClient.get('/matching/display', { params });
  return response.data;
};

// React Query hook for paginated data
export const useGetMatchingDisplay = (userRole: UserRole, page = 1) => {
  return useQuery({
    queryKey: ['matching', 'display', userRole, page],
    queryFn: () => getMatchingDisplay({ userRole, page }),
    enabled: !!userRole,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};

// React Query hook for infinite scroll
export const useGetMatchingDisplayInfinite = (userRole: UserRole) => {
  return useInfiniteQuery({
    queryKey: ['matching', 'display-infinite', userRole],
    queryFn: ({ pageParam = 1 }) => 
      getMatchingDisplay({ userRole, page: pageParam as number }),
    getNextPageParam: (lastPage: MatchingDisplayResponse) => 
      lastPage.pagination.hasMore ? lastPage.pagination.page + 1 : undefined,
    initialPageParam: 1,
    enabled: !!userRole,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Search API function
const searchMatching = async (params: SearchParams): Promise<MatchingDisplayResponse> => {
  const response = await apiClient.get('/matching/search', { params });
  return response.data;
};

// React Query hook for search with debounce
export const useSearchMatching = (searchParams: SearchParams) => {
  // Debounce search parameters to avoid excessive API calls
  const debouncedParams = useDebounce(searchParams, 300);
  
  // Create stable query key for React Query caching
  const queryKey = useMemo(() => {
    const { userRole, page = 1, limit = 10, ...filters } = debouncedParams;
    // Remove undefined values to create consistent cache keys
    const cleanFilters = Object.fromEntries(
      Object.entries(filters).filter(([, value]) => 
        value !== undefined && value !== null && value !== ''
      )
    );
    return ['matching', 'search', userRole, page, limit, cleanFilters];
  }, [debouncedParams]);

  return useQuery({
    queryKey,
    queryFn: () => searchMatching(debouncedParams),
    enabled: !!debouncedParams.userRole,
    staleTime: 1 * 60 * 1000, // 1 minute
    gcTime: 3 * 60 * 1000, // 3 minutes
    retry: (failureCount, error) => {
      // Retry up to 3 times for network errors
      if (failureCount < 3) {
        console.warn(`Search API retry attempt ${failureCount + 1}:`, {
          error: error instanceof Error ? error.message : 'Unknown error',
          params: debouncedParams
        });
        return true;
      }
      return false;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
  });
};

// Chat API Types
interface CreateChatConversationRequest {
  targetUserId: string;
}

interface CreateChatConversationResponse {
  chatId: string;
  createdAt: string;
}

interface SendMessageRequest {
  chatId: string;
  content: string;
}

interface SendMessageResponse {
  messageId: string;
  timestamp: string;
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

// Chat API functions
const createChatConversation = async (request: CreateChatConversationRequest): Promise<CreateChatConversationResponse> => {
  // Mock API delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Mock response
  return {
    chatId: `chat-${request.targetUserId}-${Date.now()}`,
    createdAt: new Date().toISOString()
  };
};

const sendMessage = async (request: SendMessageRequest): Promise<SendMessageResponse> => {
  // Mock API delay
  await new Promise(resolve => setTimeout(resolve, 800));
  
  // Simulate potential failure (5% chance)
  if (Math.random() < 0.05) {
    throw new Error('Message sending failed');
  }
  
  // Mock response
  return {
    messageId: `msg-${Date.now()}`,
    timestamp: new Date().toISOString()
  };
};

const getChatMessages = async (chatId: string, page = 1, limit = 50): Promise<GetChatMessagesResponse> => {
  // Mock API delay
  await new Promise(resolve => setTimeout(resolve, 600));
  
  // Mock messages - generate based on chatId
  const totalMessages = 15;
  const startIndex = (page - 1) * limit;
  const endIndex = Math.min(startIndex + limit, totalMessages);
  
  const mockMessages: ChatMessage[] = Array.from({ length: endIndex - startIndex }, (_, i) => {
    const messageIndex = startIndex + i;
    const isOwnMessage = messageIndex % 3 === 0; // Every 3rd message is from current user
    
    return {
      id: `${chatId}-msg-${messageIndex}`,
      chatId,
      senderId: isOwnMessage ? 'current-user-id' : chatId.split('-')[1], // Extract target user ID from chatId
      receiverId: isOwnMessage ? chatId.split('-')[1] : 'current-user-id',
      content: isOwnMessage 
        ? `这是我发送的第${messageIndex + 1}条消息。`
        : `这是对方发送的第${messageIndex + 1}条消息，感谢您的咨询。`,
      type: 'text',
      status: isOwnMessage ? 'read' : 'sent',
      timestamp: new Date(Date.now() - (totalMessages - messageIndex) * 60000), // 1 minute intervals
    };
  });
  
  return {
    messages: mockMessages,
    pagination: {
      page,
      limit,
      total: totalMessages,
      hasMore: endIndex < totalMessages
    }
  };
};

const markMessagesRead = async (_chatId: string): Promise<void> => {
  // Mock API delay
  await new Promise(resolve => setTimeout(resolve, 200));
  // No response needed for mark as read
};

// Chat React Query hooks
export const useCreateChatConversation = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: createChatConversation,
    onSuccess: (data, _variables) => {
      console.log('Chat conversation created:', data);
      // Invalidate related queries if needed
      queryClient.invalidateQueries({ 
        queryKey: ['chat', 'conversations'] 
      });
    },
    onError: (error) => {
      console.error('Failed to create chat conversation:', error);
    }
  });
};

export const useSendMessage = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: sendMessage,
    onMutate: async (variables) => {
      // Cancel outgoing refetches for messages
      await queryClient.cancelQueries({ 
        queryKey: ['chat', 'messages', variables.chatId] 
      });

      // Snapshot previous value
      const previousMessages = queryClient.getQueryData<GetChatMessagesResponse>([
        'chat', 'messages', variables.chatId
      ]);

      // Optimistically update with new message
      const optimisticMessage: ChatMessage = {
        id: `temp-${Date.now()}`,
        chatId: variables.chatId,
        senderId: 'current-user-id',
        receiverId: variables.chatId.split('-')[1],
        content: variables.content,
        type: 'text',
        status: 'sending',
        timestamp: new Date(),
      };

      if (previousMessages) {
        queryClient.setQueryData<GetChatMessagesResponse>(
          ['chat', 'messages', variables.chatId],
          {
            ...previousMessages,
            messages: [...previousMessages.messages, optimisticMessage]
          }
        );
      }

      return { previousMessages };
    },
    onError: (error, variables, context) => {
      console.error('Failed to send message:', error);
      
      // Rollback on error
      if (context?.previousMessages) {
        queryClient.setQueryData(
          ['chat', 'messages', variables.chatId],
          context.previousMessages
        );
      }
    },
    onSuccess: (data, variables) => {
      console.log('Message sent successfully:', data);
      
      // Update optimistic message with real data
      const currentData = queryClient.getQueryData<GetChatMessagesResponse>([
        'chat', 'messages', variables.chatId
      ]);
      
      if (currentData) {
        const updatedMessages = currentData.messages.map(msg => 
          msg.status === 'sending' && msg.content === variables.content
            ? { ...msg, id: data.messageId, status: 'sent' as const }
            : msg
        );
        
        queryClient.setQueryData<GetChatMessagesResponse>(
          ['chat', 'messages', variables.chatId],
          { ...currentData, messages: updatedMessages }
        );
      }
    }
  });
};

export const useChatMessages = (chatId: string) => {
  return useQuery({
    queryKey: ['chat', 'messages', chatId],
    queryFn: () => getChatMessages(chatId),
    enabled: !!chatId,
    staleTime: 30 * 1000, // 30 seconds
    gcTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: false, // Rely on SSE for real-time updates
    retry: (failureCount, error) => {
      if (failureCount < 2) {
        console.warn(`Chat messages retry attempt ${failureCount + 1}:`, error);
        return true;
      }
      return false;
    }
  });
};

export const useMarkMessagesRead = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: markMessagesRead,
    onSuccess: (data, chatId) => {
      // Update messages status to read in cache
      const currentData = queryClient.getQueryData<GetChatMessagesResponse>([
        'chat', 'messages', chatId
      ]);
      
      if (currentData) {
        const updatedMessages = currentData.messages.map(msg => 
          msg.receiverId === 'current-user-id' ? { ...msg, status: 'read' as const } : msg
        );
        
        queryClient.setQueryData<GetChatMessagesResponse>(
          ['chat', 'messages', chatId],
          { ...currentData, messages: updatedMessages }
        );
      }
    }
  });
};

// User Profile API functions
const getUserProfile = async (userId: string): Promise<UserProfileDetail> => {
  // Mock API delay
  await new Promise(resolve => setTimeout(resolve, 800));
  
  // Simulate potential error (2% chance)
  if (Math.random() < 0.02) {
    throw new Error('Failed to load user profile');
  }
  
  // Generate mock profile based on userId
  const isParent = userId.includes('parent');
  const userNumber = parseInt(userId.replace(/\D/g, ''), 10) || 1;
  
  const baseProfile: UserProfileDetail = {
    id: userId,
    name: isParent ? `家长用户 ${userNumber}` : `专业老师 ${userNumber}`,
    avatar: `https://via.placeholder.com/120x120?text=${userNumber}`,
    email: isParent ? `parent${userNumber}@example.com` : `teacher${userNumber}@example.com`,
    role: isParent ? 'parent' : 'professional',
    location: ['北京', '上海', '广州', '深圳', '杭州'][userNumber % 5],
    createdAt: new Date(Date.now() - userNumber * 30 * 24 * 60 * 60 * 1000), // userNumber months ago
    lastActive: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000), // Within last day
  };

  if (isParent) {
    baseProfile.parentInfo = {
      children: [
        {
          name: '小明',
          age: 8 + (userNumber % 5),
          needs: [['数学', '阅读'], ['英语', '写作'], ['编程', '科学'], ['艺术', '音乐'], ['体育', '健康']][userNumber % 5]
        }
      ],
      budget: 200 + (userNumber * 50),
      preferredServiceType: (['online', 'offline', 'both'] as const)[userNumber % 3],
      urgency: (['low', 'medium', 'high'] as const)[userNumber % 3],
      description: `希望为${8 + (userNumber % 5)}岁的孩子找到合适的老师，重点关注学习习惯和兴趣培养。我们家长非常重视教育质量，期待与专业老师长期合作。`
    };
  } else {
    baseProfile.professionalInfo = {
      specialties: [['数学', '物理'], ['英语', '语文'], ['编程', '科学'], ['艺术', '音乐'], ['体育', '健康']][userNumber % 5],
      hourlyRate: 300 + (userNumber * 50),
      experience: 3 + (userNumber % 8),
      certifications: [
        '教师资格证',
        '心理咨询师二级证书',
        `${[['数学', '物理'], ['英语', '语文'], ['编程', '科学'], ['艺术', '音乐'], ['体育', '健康']][userNumber % 5][0]}教学专业证书`
      ],
      availability: (['online', 'offline', 'both'] as const)[userNumber % 3],
      bio: `拥有${3 + (userNumber % 8)}年丰富教学经验，专注于个性化教学方法，帮助学生建立学习兴趣和自信心。我相信每个孩子都有无限潜力，通过因材施教的方式，让孩子在轻松愉快的氛围中成长学习。`,
      rating: 4.2 + ((userNumber * 0.1) % 0.8),
      completedSessions: 50 + (userNumber * 15)
    };
  }

  return baseProfile;
};

const createCollaborationInvite = async (request: InviteRequest): Promise<CollaborationInvite> => {
  // Mock API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Simulate potential error (3% chance)
  if (Math.random() < 0.03) {
    throw new Error('Failed to send collaboration invitation');
  }
  
  // Mock response
  const inviteId = `invite-${Date.now()}`;
  return {
    id: inviteId,
    senderId: 'current-user-id',
    receiverId: request.receiverId,
    senderInfo: {
      name: '当前用户', // In real app, get from auth context
      avatar: 'https://via.placeholder.com/60x60?text=Me',
      role: 'parent' // In real app, get from auth context
    },
    message: request.message,
    status: 'pending',
    createdAt: new Date(),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
  };
};

const checkInviteStatus = async (_senderId: string, _receiverId: string): Promise<{ hasInvite: boolean; status?: string }> => {
  // Mock API delay
  await new Promise(resolve => setTimeout(resolve, 300));
  
  // Mock response - randomly return existing invite or none
  const hasExistingInvite = Math.random() < 0.1; // 10% chance of existing invite
  
  if (hasExistingInvite) {
    return {
      hasInvite: true,
      status: (['pending', 'accepted', 'declined'] as const)[Math.floor(Math.random() * 3)]
    };
  }
  
  return { hasInvite: false };
};

// User Profile React Query hooks
export const useGetUserProfile = (userId: string) => {
  return useQuery({
    queryKey: ['users', 'profile', userId],
    queryFn: () => getUserProfile(userId),
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: (failureCount, error) => {
      if (failureCount < 2) {
        console.warn(`User profile retry attempt ${failureCount + 1}:`, error);
        return true;
      }
      return false;
    }
  });
};

export const useCreateCollaborationInvite = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: createCollaborationInvite,
    onSuccess: (data, _variables) => {
      console.log('Collaboration invite sent:', data);
      
      // Invalidate related queries
      queryClient.invalidateQueries({ 
        queryKey: ['collaboration', 'invites'] 
      });
    },
    onError: (error) => {
      console.error('Failed to send collaboration invite:', error);
    }
  });
};

export const useCheckInviteStatus = (senderId: string, receiverId: string) => {
  return useQuery({
    queryKey: ['collaboration', 'invites', 'check', senderId, receiverId],
    queryFn: () => checkInviteStatus(senderId, receiverId),
    enabled: !!(senderId && receiverId),
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Export AI search functionality
export { useAISearch, useSearchSuggestions, useSearchHistory, useFindProfessionals } from './ai-search';