import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { 
  UserMemory, 
  MemoryInsight, 
  UserPreferences,
  MemoryPrivacySettings
} from './types';

// Mock API client for memory system - in production, this would use actual API endpoints
const mockMemoryApiClient = {
  get: async (url: string, params?: Record<string, unknown>) => {
    console.log(`Mock Memory GET: ${url}`, params);
    
    if (url.includes('/ai/memory') && !url.includes('/insights') && !url.includes('/privacy')) {
      // Return mock memories data
      const mockMemories: UserMemory[] = [
        {
          id: 'mem-1',
          userId: 'user-1',
          memoryType: 'preference',
          category: 'matching',
          content: '用户偏好与技术专家进行在线咨询，特别是在软件开发和系统架构方面',
          metadata: {
            importance: 8,
            confidence: 0.9,
            lastUpdated: new Date(),
            triggerEvents: ['successful_match', 'positive_feedback'],
            relatedEntities: ['tech-expert-123', 'software-dev-course-456']
          },
          isActive: true,
          isUserVisible: true,
          isUserEditable: true,
          createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          updatedAt: new Date()
        },
        {
          id: 'mem-2',
          userId: 'user-1',
          memoryType: 'behavior',
          category: 'collaboration',
          content: '用户在协作项目中表现出高频次的沟通需求，喜欢详细的进度报告',
          metadata: {
            importance: 7,
            confidence: 0.85,
            lastUpdated: new Date(),
            triggerEvents: ['collaboration_completed', 'feedback_given'],
            relatedEntities: ['collaboration-789']
          },
          isActive: true,
          isUserVisible: true,
          isUserEditable: true,
          createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
          updatedAt: new Date()
        },
        {
          id: 'mem-3',
          userId: 'user-1',
          memoryType: 'interaction',
          category: 'chat',
          content: '用户倾向于询问关于React和前端开发的技术问题',
          metadata: {
            importance: 6,
            confidence: 0.8,
            lastUpdated: new Date(),
            triggerEvents: ['chat_interaction', 'technical_question'],
            relatedEntities: ['thread-1', 'thread-2']
          },
          isActive: true,
          isUserVisible: true,
          isUserEditable: false,
          createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          updatedAt: new Date()
        }
      ];

      // Apply category filter if provided
      const { category } = params || {};
      const filteredMemories = category && category !== 'all' 
        ? mockMemories.filter(m => m.category === category)
        : mockMemories;
      
      return { data: filteredMemories };
    }
    
    if (url.includes('/ai/memory/insights')) {
      // Return mock insights data
      const mockInsights: MemoryInsight[] = [
        {
          id: 'insight-1',
          type: 'preference_trend',
          title: '技术专业偏好',
          description: '您显示出对前端技术和软件架构的强烈兴趣',
          confidence: 0.9,
          supportingMemories: ['mem-1', 'mem-3'],
          insights: ['偏好React相关技术', '关注系统架构设计'],
          recommendations: ['推荐高级React课程', '推荐系统设计专家'],
          createdAt: new Date()
        },
        {
          id: 'insight-2',
          type: 'collaboration_style',
          title: '协作沟通模式',
          description: '您倾向于高频次、详细的协作沟通方式',
          confidence: 0.85,
          supportingMemories: ['mem-2'],
          insights: ['喜欢详细进度汇报', '重视及时沟通'],
          recommendations: ['匹配沟通积极的专家', '选择支持频繁互动的协作模式'],
          createdAt: new Date()
        }
      ];
      
      return { data: mockInsights };
    }
    
    if (url.includes('/ai/memory/privacy')) {
      // Return mock privacy settings
      const mockPrivacySettings: MemoryPrivacySettings = {
        allowMemoryStorage: true,
        allowPersonalization: true,
        allowCrossFunctionSharing: true,
        memoryRetentionDays: 365
      };
      
      return { data: mockPrivacySettings };
    }

    if (url.includes('/ai/preferences')) {
      // Return mock user preferences
      const mockUserPreferences: UserPreferences = {
        matching: {
          preferredCommunicationStyle: 'mixed',
          preferredMeetingMode: 'hybrid',
          preferredTimeSlots: ['09:00-12:00', '14:00-17:00'],
          serviceTypePreferences: {
            'software_development': 0.9,
            'system_architecture': 0.8,
            'tech_consulting': 0.7
          },
          locationPreferences: {
            maxDistance: 50,
            preferredRegions: ['北京', '上海', '深圳']
          }
        },
        collaboration: {
          communicationFrequency: 'high',
          feedbackStyle: 'detailed',
          progressTrackingPreference: 'frequent',
          paymentPreferences: {
            preferredMethods: ['支付宝', '微信支付'],
            budgetRanges: {
              'hourly_consultation': [200, 500],
              'project_development': [5000, 20000]
            }
          }
        },
        ai: {
          responseLength: 'adaptive',
          explanationLevel: 'technical',
          suggestionStyle: 'balanced',
          privacyLevel: 'standard'
        }
      };
      
      return { data: mockUserPreferences };
    }
    
    throw new Error(`Mock Memory API: Unknown endpoint ${url}`);
  },
  
  put: async (url: string, data: Record<string, unknown>) => {
    console.log(`Mock Memory PUT: ${url}`, data);
    
    if (url.includes('/ai/memory/') && !url.includes('/privacy')) {
      // Update memory
      return { data: { ...data, updatedAt: new Date() } };
    }
    
    if (url.includes('/ai/memory/privacy')) {
      // Update privacy settings
      return { data: { ...data, updatedAt: new Date() } };
    }
    
    throw new Error(`Mock Memory API: Unknown PUT endpoint ${url}`);
  },
  
  delete: async (url: string) => {
    console.log(`Mock Memory DELETE: ${url}`);
    
    if (url.includes('/ai/memory/')) {
      // Delete memory
      return { data: { success: true } };
    }
    
    throw new Error(`Mock Memory API: Unknown DELETE endpoint ${url}`);
  },

  post: async (url: string, data: Record<string, unknown>) => {
    console.log(`Mock Memory POST: ${url}`, data);
    
    if (url.includes('/ai/memory/trigger')) {
      // Memory trigger
      return { data: { success: true, triggeredAt: new Date() } };
    }
    
    throw new Error(`Mock Memory API: Unknown POST endpoint ${url}`);
  }
};

// 获取用户记忆数据
export const useUserMemories = (category?: string) => {
  return useQuery({
    queryKey: ['user-memories', category],
    queryFn: () => mockMemoryApiClient.get('/ai/memory', { category }),
    staleTime: 300000, // 5分钟缓存
    select: (response) => response.data as UserMemory[]
  });
};

// 获取记忆洞察
export const useMemoryInsights = () => {
  return useQuery({
    queryKey: ['memory-insights'],
    queryFn: () => mockMemoryApiClient.get('/ai/memory/insights'),
    staleTime: 600000, // 10分钟缓存
    select: (response) => response.data as MemoryInsight[]
  });
};

// 获取用户偏好设置
export const useUserPreferences = () => {
  return useQuery({
    queryKey: ['user-preferences'],
    queryFn: () => mockMemoryApiClient.get('/ai/preferences'),
    staleTime: 300000, // 5分钟缓存
    select: (response) => response.data as UserPreferences
  });
};

// 更新记忆数据
export const useUpdateMemory = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (memoryUpdate: Partial<UserMemory> & { id: string }) =>
      mockMemoryApiClient.put(`/ai/memory/${memoryUpdate.id}`, memoryUpdate),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-memories'] });
      queryClient.invalidateQueries({ queryKey: ['memory-insights'] });
    },
    onError: (error) => {
      console.error('更新记忆失败:', error);
    }
  });
};

// 删除记忆数据
export const useDeleteMemory = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (memoryId: string) =>
      mockMemoryApiClient.delete(`/ai/memory/${memoryId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-memories'] });
    },
    onError: (error) => {
      console.error('删除记忆失败:', error);
    }
  });
};

// 获取和更新隐私设置
export const useMemoryPrivacySettings = () => {
  const queryClient = useQueryClient();
  
  const { data: privacySettings, ...query } = useQuery({
    queryKey: ['memory-privacy-settings'],
    queryFn: () => mockMemoryApiClient.get('/ai/memory/privacy'),
    select: (response) => response.data as MemoryPrivacySettings
  });
  
  const updateSettings = useMutation({
    mutationFn: (settings: Partial<MemoryPrivacySettings>) =>
      mockMemoryApiClient.put('/ai/memory/privacy', settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['memory-privacy-settings'] });
    },
    onError: (error) => {
      console.error('更新隐私设置失败:', error);
    }
  });
  
  return { privacySettings, ...query, updateSettings };
};

// 触发记忆更新
export const useTriggerMemoryUpdate = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (trigger: { eventType: string; context: Record<string, unknown> }) =>
      mockMemoryApiClient.post('/ai/memory/trigger', {
        eventType: trigger.eventType,
        context: trigger.context,
        timestamp: new Date(),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-memories'] });
      queryClient.invalidateQueries({ queryKey: ['memory-insights'] });
    },
    onError: (error) => {
      console.error('触发记忆更新失败:', error);
    }
  });
};