/**
 * 项目通知类型定义
 */

// 项目通知类型
export type ProjectNotificationType = 
  | 'project_milestone_completed'
  | 'project_member_added'
  | 'project_member_role_changed'
  | 'project_status_changed'
  | 'project_deadline_reminder'
  | 'document_collaboration_activity'
  | 'project_workspace_activity';

// 通知渠道
export type NotificationChannel = 'sse' | 'email' | 'sms' | 'push';

// 通知频率
export type NotificationFrequency = 'immediate' | 'hourly' | 'daily' | 'weekly';

// 项目通知数据接口
export interface ProjectNotification {
  id: string;
  userId: string;
  type: ProjectNotificationType;
  title: string;
  content: string;
  data?: Record<string, any>;
  read: boolean;
  createdAt: string;
  readAt?: string;
  projectId?: string;
  projectName?: string;
}

// 通知偏好设置
export interface NotificationPreferences {
  userId: string;
  projectId?: string;
  enabledTypes: ProjectNotificationType[];
  deliveryChannels: NotificationChannel[];
  frequency: NotificationFrequency;
  quietHours?: {
    start: string; // HH:mm format
    end: string;   // HH:mm format
  };
}

// 通知订阅请求
export interface CreateSubscriptionRequest {
  projectId: string;
  notificationTypes: ProjectNotificationType[];
  deliveryChannels: NotificationChannel[];
  frequency: NotificationFrequency;
}

// 通知订阅响应
export interface NotificationSubscription {
  id: string;
  userId: string;
  projectId: string;
  notificationTypes: ProjectNotificationType[];
  deliveryChannels: NotificationChannel[];
  frequency: NotificationFrequency;
  createdAt: string;
  updatedAt: string;
}

// 通知列表查询参数
export interface NotificationQuery {
  read?: boolean;
  type?: ProjectNotificationType;
  projectId?: string;
  limit?: number;
  offset?: number;
  startDate?: string;
  endDate?: string;
}

// 通知列表响应
export interface NotificationListResponse {
  notifications: ProjectNotification[];
  total: number;
  unreadCount: number;
  hasMore: boolean;
}

// 项目活动摘要
export interface ProjectActivitySummary {
  projectId: string;
  projectName: string;
  timeRange: 'day' | 'week' | 'month';
  activityCount: number;
  activitySummary: string;
  activityBreakdown: Array<{
    type: string;
    count: number;
  }>;
  period: {
    start: string;
    end: string;
  };
}

// 通知中心状态
export interface NotificationCenterState {
  notifications: ProjectNotification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  preferences: NotificationPreferences | null;
  subscriptions: NotificationSubscription[];
}

// 通知操作
export type NotificationAction = 
  | { type: 'FETCH_NOTIFICATIONS_START' }
  | { type: 'FETCH_NOTIFICATIONS_SUCCESS'; payload: NotificationListResponse }
  | { type: 'FETCH_NOTIFICATIONS_ERROR'; payload: string }
  | { type: 'MARK_AS_READ'; payload: string }
  | { type: 'MARK_ALL_AS_READ' }
  | { type: 'DELETE_NOTIFICATION'; payload: string }
  | { type: 'ADD_NOTIFICATION'; payload: ProjectNotification }
  | { type: 'UPDATE_PREFERENCES'; payload: NotificationPreferences }
  | { type: 'UPDATE_SUBSCRIPTIONS'; payload: NotificationSubscription[] };

// 通知事件处理器
export type ProjectNotificationEventHandler = (notification: ProjectNotification) => void;