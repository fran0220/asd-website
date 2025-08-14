/**
 * 项目通知API钩子
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { 
  NotificationQuery, 
  NotificationListResponse, 
  CreateSubscriptionRequest,
  NotificationSubscription,
  ProjectActivitySummary,
  ProjectNotificationType 
} from '../types';

const API_BASE = '/api/v1/notifications';

// API 函数
const notificationApi = {
  // 获取通知列表
  getNotifications: async (query: NotificationQuery): Promise<NotificationListResponse> => {
    const params = new URLSearchParams();
    
    if (query.read !== undefined) params.append('read', query.read.toString());
    if (query.type) params.append('type', query.type);
    if (query.projectId) params.append('projectId', query.projectId);
    if (query.limit) params.append('limit', query.limit.toString());
    if (query.offset) params.append('offset', query.offset.toString());
    if (query.startDate) params.append('startDate', query.startDate);
    if (query.endDate) params.append('endDate', query.endDate);

    const response = await fetch(`${API_BASE}?${params}`);
    if (!response.ok) {
      throw new Error('获取通知列表失败');
    }
    
    const result = await response.json();
    return result.data;
  },

  // 获取未读通知数量
  getUnreadCount: async (userId: string): Promise<number> => {
    const response = await fetch(`${API_BASE}/unread-count/${userId}`);
    if (!response.ok) {
      throw new Error('获取未读通知数量失败');
    }
    
    const result = await response.json();
    return result.data.count;
  },

  // 标记通知为已读
  markAsRead: async (notificationId: string, userId: string): Promise<void> => {
    const response = await fetch(`${API_BASE}/${notificationId}/read`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ notificationId, userId }),
    });

    if (!response.ok) {
      throw new Error('标记已读失败');
    }
  },

  // 标记所有通知为已读
  markAllAsRead: async (userId: string, type?: ProjectNotificationType): Promise<number> => {
    const response = await fetch(`${API_BASE}/read-all`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId, type }),
    });

    if (!response.ok) {
      throw new Error('标记所有已读失败');
    }
    
    const result = await response.json();
    return result.data.count;
  },

  // 删除通知
  deleteNotification: async (notificationId: string, userId: string): Promise<void> => {
    const response = await fetch(`${API_BASE}/${notificationId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ notificationId, userId }),
    });

    if (!response.ok) {
      throw new Error('删除通知失败');
    }
  },

  // 创建项目通知订阅
  createProjectSubscription: async (
    projectId: string, 
    userId: string, 
    data: CreateSubscriptionRequest
  ): Promise<NotificationSubscription> => {
    const response = await fetch(`${API_BASE}/project/${projectId}/subscribe?userId=${userId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('创建项目通知订阅失败');
    }
    
    const result = await response.json();
    return result.data;
  },

  // 获取用户的项目通知订阅
  getUserProjectSubscriptions: async (userId: string): Promise<NotificationSubscription[]> => {
    const response = await fetch(`${API_BASE}/project/subscriptions?userId=${userId}`);
    if (!response.ok) {
      throw new Error('获取项目通知订阅失败');
    }
    
    const result = await response.json();
    return result.data;
  },

  // 更新项目通知订阅
  updateProjectSubscription: async (
    subscriptionId: string, 
    data: Partial<CreateSubscriptionRequest>
  ): Promise<NotificationSubscription> => {
    const response = await fetch(`${API_BASE}/project/subscriptions/${subscriptionId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('更新项目通知订阅失败');
    }
    
    const result = await response.json();
    return result.data;
  },

  // 删除项目通知订阅
  deleteProjectSubscription: async (subscriptionId: string, userId: string): Promise<void> => {
    const response = await fetch(`${API_BASE}/project/subscriptions/${subscriptionId}?userId=${userId}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new Error('删除项目通知订阅失败');
    }
  },

  // 获取项目活动摘要
  getProjectActivity: async (
    projectId: string, 
    timeRange: 'day' | 'week' | 'month' = 'day'
  ): Promise<ProjectActivitySummary> => {
    const response = await fetch(`${API_BASE}/project/${projectId}/activity?timeRange=${timeRange}`);
    if (!response.ok) {
      throw new Error('获取项目活动摘要失败');
    }
    
    const result = await response.json();
    return result.data;
  },
};

// React Query 钩子

/**
 * 获取通知列表
 */
export const useNotifications = (query: NotificationQuery) => {
  return useQuery({
    queryKey: ['notifications', query],
    queryFn: () => notificationApi.getNotifications(query),
    staleTime: 1000 * 60 * 5, // 5分钟
  });
};

/**
 * 获取未读通知数量
 */
export const useUnreadCount = (userId: string, enabled = true) => {
  return useQuery({
    queryKey: ['notifications', 'unread-count', userId],
    queryFn: () => notificationApi.getUnreadCount(userId),
    enabled,
    refetchInterval: 1000 * 60, // 每分钟刷新
  });
};

/**
 * 标记通知为已读
 */
export const useMarkAsRead = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ notificationId, userId }: { notificationId: string; userId: string }) =>
      notificationApi.markAsRead(notificationId, userId),
    onSuccess: () => {
      // 刷新通知列表和未读数量
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
};

/**
 * 标记所有通知为已读
 */
export const useMarkAllAsRead = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ userId, type }: { userId: string; type?: ProjectNotificationType }) =>
      notificationApi.markAllAsRead(userId, type),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
};

/**
 * 删除通知
 */
export const useDeleteNotification = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ notificationId, userId }: { notificationId: string; userId: string }) =>
      notificationApi.deleteNotification(notificationId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
};

/**
 * 创建项目通知订阅
 */
export const useCreateProjectSubscription = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ 
      projectId, 
      userId, 
      data 
    }: { 
      projectId: string; 
      userId: string; 
      data: CreateSubscriptionRequest 
    }) =>
      notificationApi.createProjectSubscription(projectId, userId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-subscriptions'] });
    },
  });
};

/**
 * 获取用户的项目通知订阅
 */
export const useUserProjectSubscriptions = (userId: string, enabled = true) => {
  return useQuery({
    queryKey: ['project-subscriptions', userId],
    queryFn: () => notificationApi.getUserProjectSubscriptions(userId),
    enabled,
  });
};

/**
 * 更新项目通知订阅
 */
export const useUpdateProjectSubscription = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ 
      subscriptionId, 
      data 
    }: { 
      subscriptionId: string; 
      data: Partial<CreateSubscriptionRequest> 
    }) =>
      notificationApi.updateProjectSubscription(subscriptionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-subscriptions'] });
    },
  });
};

/**
 * 删除项目通知订阅
 */
export const useDeleteProjectSubscription = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ subscriptionId, userId }: { subscriptionId: string; userId: string }) =>
      notificationApi.deleteProjectSubscription(subscriptionId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-subscriptions'] });
    },
  });
};

/**
 * 获取项目活动摘要
 */
export const useProjectActivity = (
  projectId: string, 
  timeRange: 'day' | 'week' | 'month' = 'day',
  enabled = true
) => {
  return useQuery({
    queryKey: ['project-activity', projectId, timeRange],
    queryFn: () => notificationApi.getProjectActivity(projectId, timeRange),
    enabled,
    staleTime: 1000 * 60 * 10, // 10分钟
  });
};