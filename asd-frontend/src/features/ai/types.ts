// AI Assistant Types
export interface Thread {
  id: string;
  userId: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
  lastMessageAt: Date;
  messageCount: number;
  isActive: boolean;
  metadata?: {
    tags?: string[];
    category?: string;
    summary?: string;
  };
}

export interface ThreadMessage {
  id: string;
  threadId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  metadata?: {
    tokens?: number;
    model?: string;
    reasoning?: string;
  };
}

export interface CreateThreadRequest {
  title?: string;
  initialMessage?: string;
  metadata?: Thread['metadata'];
}

export interface ThreadListResponse {
  threads: Thread[];
  total: number;
  hasMore: boolean;
}

// AI Assistant Page State Types
export interface AIAssistantState {
  // Current state
  activeThreadId: string | null;
  sidebarCollapsed: boolean;
  sidebarWidth: number;
  
  // UI interaction state
  isCreatingThread: boolean;
  isDeletingThread: string | null;
  searchQuery: string;
  selectedThreads: Set<string>;
  
  // Filter and sort
  threadFilter: {
    category?: string;
    dateRange?: { start: Date; end: Date };
    hasMessages?: boolean;
  };
  
  threadSort: 'lastMessage' | 'created' | 'title' | 'messageCount';
  
  // Operation state
  exportingThreads: boolean;
  importingThreads: boolean;
}

// AI Memory System Types
export interface UserMemory {
  id: string;
  userId: string;
  memoryType: 'preference' | 'behavior' | 'interaction' | 'context';
  category: 'matching' | 'collaboration' | 'chat' | 'general';
  content: string;
  metadata: {
    importance: number; // 1-10 重要性评分
    confidence: number; // 0-1 置信度
    lastUpdated: Date;
    triggerEvents: string[]; // 触发更新的事件类型
    relatedEntities: string[]; // 相关的用户、组织、课程等ID
  };
  isActive: boolean;
  isUserVisible: boolean; // 用户是否可见
  isUserEditable: boolean; // 用户是否可编辑
  createdAt: Date;
  updatedAt: Date;
}

export interface MemoryInsight {
  id: string;
  type: 'preference_trend' | 'behavior_pattern' | 'collaboration_style';
  title: string;
  description: string;
  confidence: number;
  supportingMemories: string[]; // memory IDs
  insights: string[];
  recommendations: string[];
  createdAt: Date;
}

export interface UserPreferences {
  // 匹配偏好
  matching: {
    preferredCommunicationStyle: 'formal' | 'casual' | 'mixed';
    preferredMeetingMode: 'online' | 'offline' | 'hybrid';
    preferredTimeSlots: string[];
    serviceTypePreferences: Record<string, number>; // 服务类型偏好权重
    locationPreferences: {
      maxDistance: number;
      preferredRegions: string[];
    };
  };
  
  // 协作偏好
  collaboration: {
    communicationFrequency: 'high' | 'medium' | 'low';
    feedbackStyle: 'detailed' | 'concise' | 'mixed';
    progressTrackingPreference: 'frequent' | 'milestone' | 'final';
    paymentPreferences: {
      preferredMethods: string[];
      budgetRanges: Record<string, [number, number]>;
    };
  };
  
  // AI交互偏好
  ai: {
    responseLength: 'brief' | 'detailed' | 'adaptive';
    explanationLevel: 'simple' | 'technical' | 'adaptive';
    suggestionStyle: 'conservative' | 'innovative' | 'balanced';
    privacyLevel: 'minimal' | 'standard' | 'comprehensive';
  };
}

export interface MemoryPrivacySettings {
  allowMemoryStorage: boolean;
  allowPersonalization: boolean;
  allowCrossFunctionSharing: boolean;
  memoryRetentionDays: number;
}

// 记忆管理状态模型
export interface AIMemoryState {
  // 记忆数据状态
  userMemories: UserMemory[];
  memoryInsights: MemoryInsight[];
  userPreferences: UserPreferences | null;
  
  // 记忆管理UI状态
  selectedCategory: 'all' | 'matching' | 'collaboration' | 'chat' | 'general';
  selectedTimeRange: 'week' | 'month' | 'quarter' | 'year' | 'all';
  showOnlyEditableMemories: boolean;
  
  // 记忆操作状态
  isLoadingMemories: boolean;
  isUpdatingMemory: boolean;
  isDeletingMemory: boolean;
  memoryError: string | null;
  
  // 隐私控制状态
  privacySettings: MemoryPrivacySettings;
  
  // 记忆触发状态
  recentMemoryTriggers: {
    eventType: string;
    timestamp: Date;
    memoryUpdates: string[];
  }[];
}