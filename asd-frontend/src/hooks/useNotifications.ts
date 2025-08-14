import { useState, useEffect, useCallback } from 'react';
import { notificationService } from '@/services/notificationService';
import type { AnalysisNotification, NotificationEventHandler } from '@/services/notificationService';

interface UseNotificationsOptions {
  autoConnect?: boolean;
  userId?: string;
}

interface NotificationState {
  notifications: AnalysisNotification[];
  unreadCount: number;
  isConnected: boolean;
  connectionStatus: {
    isConnected: boolean;
    reconnectAttempts: number;
  };
}

export function useNotifications(options: UseNotificationsOptions = {}) {
  const { autoConnect = true, userId } = options;

  const [state, setState] = useState<NotificationState>({
    notifications: [],
    unreadCount: 0,
    isConnected: false,
    connectionStatus: { isConnected: false, reconnectAttempts: 0 }
  });

  // Handle incoming notifications
  const handleNotification: NotificationEventHandler = useCallback((notification) => {
    setState(prev => ({
      ...prev,
      notifications: [notification, ...prev.notifications].slice(0, 100), // Keep last 100
      unreadCount: prev.unreadCount + 1
    }));
  }, []);

  // Update connection status
  const updateConnectionStatus = useCallback(() => {
    const status = notificationService.getConnectionStatus();
    setState(prev => ({
      ...prev,
      isConnected: status.isConnected,
      connectionStatus: status
    }));
  }, []);

  // Connect to notifications
  const connect = useCallback(() => {
    notificationService.connect(userId);
    updateConnectionStatus();
  }, [userId, updateConnectionStatus]);

  // Disconnect from notifications
  const disconnect = useCallback(() => {
    notificationService.disconnect();
    updateConnectionStatus();
  }, [updateConnectionStatus]);

  // Mark notifications as read
  const markAsRead = useCallback((notificationIds?: string[]) => {
    setState(prev => {
      if (!notificationIds) {
        // Mark all as read
        return {
          ...prev,
          unreadCount: 0
        };
      } else {
        // Mark specific notifications as read
        const readCount = prev.notifications.filter(n => 
          notificationIds.includes(n.analysisId)
        ).length;
        return {
          ...prev,
          unreadCount: Math.max(0, prev.unreadCount - readCount)
        };
      }
    });
  }, []);

  // Clear all notifications
  const clearNotifications = useCallback(() => {
    setState(prev => ({
      ...prev,
      notifications: [],
      unreadCount: 0
    }));
    notificationService.clearStoredNotifications();
  }, []);

  // Request notification permission
  const requestPermission = useCallback(async () => {
    return await notificationService.requestNotificationPermission();
  }, []);

  // Load stored notifications on mount
  useEffect(() => {
    const storedNotifications = notificationService.getStoredNotifications();
    if (storedNotifications.length > 0) {
      setState(prev => ({
        ...prev,
        notifications: storedNotifications
      }));
    }
  }, []);

  // Set up notification subscription
  useEffect(() => {
    const unsubscribe = notificationService.subscribe(handleNotification);
    
    // Update connection status periodically
    const statusInterval = setInterval(updateConnectionStatus, 5000);

    return () => {
      unsubscribe();
      clearInterval(statusInterval);
    };
  }, [handleNotification, updateConnectionStatus]);

  // Auto-connect if enabled
  useEffect(() => {
    if (autoConnect) {
      connect();
    }

    return () => {
      if (autoConnect) {
        disconnect();
      }
    };
  }, [autoConnect, connect, disconnect]);

  return {
    notifications: state.notifications,
    unreadCount: state.unreadCount,
    isConnected: state.isConnected,
    connectionStatus: state.connectionStatus,
    connect,
    disconnect,
    markAsRead,
    clearNotifications,
    requestPermission
  };
}