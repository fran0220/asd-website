interface AnalysisNotification {
  type: 'analysis_completed' | 'analysis_failed' | 'analysis_started';
  analysisId: string;
  title: string;
  message: string;
  timestamp: string;
  data?: {
    analysisType?: 'multimodal' | 'scale';
    childProfileId?: string;
    resultUrl?: string;
  };
}

type NotificationEventHandler = (notification: AnalysisNotification) => void;

class NotificationService {
  private static instance: NotificationService | null = null;
  private eventSource: EventSource | null = null;
  private isConnected = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000; // Start with 1 second
  private listeners: Set<NotificationEventHandler> = new Set();
  private offlineNotifications: AnalysisNotification[] = [];

  private constructor() {
    // Private constructor for singleton pattern
    this.setupNetworkEventListeners();
  }

  private setupNetworkEventListeners(): void {
    // Listen for network status changes
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        console.log('Network connection restored');
        if (!this.isConnected && this.eventSource?.readyState !== EventSource.CONNECTING) {
          console.log('Attempting to reconnect due to network restoration');
          this.connect();
        }
        // Process any offline notifications
        this.processOfflineNotifications();
      });

      window.addEventListener('offline', () => {
        console.log('Network connection lost');
        this.isConnected = false;
      });

      // Handle visibility change to reconnect when page becomes visible again
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && !this.isConnected) {
          console.log('Page became visible, checking connection');
          setTimeout(() => {
            if (!this.isConnected) {
              this.connect();
            }
          }, 1000);
        }
      });
    }
  }

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  connect(userId?: string): void {
    if (this.eventSource && this.isConnected) {
      return; // Already connected
    }

    this.disconnect(); // Clean up any existing connection

    try {
      // Connect to the unified SSE endpoint with multimodal analysis channel
      const channels = ['general', 'notifications', 'multimodal_analysis'].join(',');
      const url = `/api/v1/sse/connect?channels=${encodeURIComponent(channels)}`;
      
      this.eventSource = new EventSource(url);

      this.eventSource.onopen = () => {
        console.log('SSE connection established');
        this.isConnected = true;
        this.reconnectAttempts = 0;
        this.reconnectDelay = 1000;
        
        // Process any offline notifications
        this.processOfflineNotifications();
        
        // Check for any stored notifications from previous sessions
        this.processStoredNotifications();
      };

      this.eventSource.onmessage = (event) => {
        try {
          const notification: AnalysisNotification = JSON.parse(event.data);
          this.handleNotification(notification);
        } catch (error) {
          console.error('Failed to parse SSE notification:', error);
        }
      };

      this.eventSource.addEventListener('analysis_completed', (event) => {
        try {
          const notification: AnalysisNotification = JSON.parse(event.data);
          this.handleNotification(notification);
        } catch (error) {
          console.error('Failed to parse analysis_completed notification:', error);
        }
      });

      this.eventSource.addEventListener('analysis_failed', (event) => {
        try {
          const notification: AnalysisNotification = JSON.parse(event.data);
          this.handleNotification(notification);
        } catch (error) {
          console.error('Failed to parse analysis_failed notification:', error);
        }
      });

      // Handle multimodal analysis completion events from SSE
      this.eventSource.addEventListener('multimodal_analysis_complete', (event) => {
        try {
          const sseEventData = JSON.parse(event.data);
          
          // Transform SSE event data to AnalysisNotification format
          const notification: AnalysisNotification = {
            type: sseEventData.status === 'completed' ? 'analysis_completed' : 'analysis_failed',
            analysisId: sseEventData.analysisId,
            title: sseEventData.status === 'completed' ? '多模态分析完成' : '多模态分析失败',
            message: sseEventData.status === 'completed' 
              ? `分析已成功完成，处理时间 ${(sseEventData.processingTime / 1000).toFixed(1)} 秒`
              : `分析失败: ${sseEventData.error?.message || '未知错误'}`,
            timestamp: sseEventData.completedAt,
            data: {
              analysisType: 'multimodal',
              childProfileId: sseEventData.childProfileId,
              resultUrl: sseEventData.status === 'completed' 
                ? `/multimodal-analysis/results?id=${sseEventData.analysisId}`
                : undefined
            }
          };
          
          this.handleNotification(notification);
        } catch (error) {
          console.error('Failed to parse multimodal_analysis_complete notification:', error);
        }
      });

      this.eventSource.onerror = (error) => {
        console.error('SSE connection error:', error);
        this.isConnected = false;
        
        // Attempt to reconnect
        this.attemptReconnect();
      };

    } catch (error) {
      console.error('Failed to establish SSE connection:', error);
      this.attemptReconnect();
    }
  }

  disconnect(): void {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
    this.isConnected = false;
  }

  private attemptReconnect(): void {
    // Don't reconnect if offline
    if (!navigator.onLine) {
      console.log('Skipping reconnect - device is offline');
      return;
    }

    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error(`Max reconnection attempts reached (${this.maxReconnectAttempts}). Will retry when network comes back online.`);
      this.reconnectAttempts = 0; // Reset for next network restoration
      return;
    }

    this.reconnectAttempts++;
    console.log(`Attempting to reconnect SSE (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);

    setTimeout(() => {
      // Check if we're still offline or already connected before retrying
      if (navigator.onLine && !this.isConnected) {
        this.connect();
      }
    }, this.reconnectDelay);

    // Exponential backoff
    this.reconnectDelay = Math.min(this.reconnectDelay * 2, 30000); // Max 30 seconds
  }

  private handleNotification(notification: AnalysisNotification): void {
    // Store notification for persistence
    this.storeNotification(notification);

    // Store notification for offline scenarios
    if (!navigator.onLine) {
      this.offlineNotifications.push(notification);
      return;
    }

    // Show browser notification if permission granted
    this.showBrowserNotification(notification);

    // Notify all registered listeners
    this.listeners.forEach(listener => {
      try {
        listener(notification);
      } catch (error) {
        console.error('Error in notification listener:', error);
      }
    });
  }

  private showBrowserNotification(notification: AnalysisNotification): void {
    if ('Notification' in window && Notification.permission === 'granted') {
      const browserNotification = new Notification(notification.title, {
        body: notification.message,
        icon: '/favicon.ico',
        tag: notification.analysisId, // Prevent duplicate notifications
        requireInteraction: true,
        data: {
          analysisId: notification.analysisId,
          type: notification.type,
          resultUrl: notification.data?.resultUrl
        }
      });

      browserNotification.onclick = () => {
        // Focus the window and navigate to the appropriate page
        window.focus();
        
        if (notification.type === 'analysis_completed' && notification.data?.resultUrl) {
          // Navigate to results page for completed analysis
          window.location.href = notification.data.resultUrl;
        } else if (notification.type === 'analysis_failed') {
          // Navigate to progress page for failed analysis
          window.location.href = `/multimodal-analysis/progress?id=${notification.analysisId}`;
        } else if (notification.data?.resultUrl) {
          // Fallback to result URL
          window.location.href = notification.data.resultUrl;
        }
        
        browserNotification.close();
      };

      // Auto-close after 10 seconds
      setTimeout(() => {
        browserNotification.close();
      }, 10000);
    }
  }

  private processOfflineNotifications(): void {
    if (this.offlineNotifications.length > 0) {
      console.log(`Processing ${this.offlineNotifications.length} offline notifications`);
      
      this.offlineNotifications.forEach(notification => {
        this.handleNotification(notification);
      });
      
      this.offlineNotifications = [];
    }
  }

  private processStoredNotifications(): void {
    try {
      const storedNotifications = this.getStoredNotifications();
      const recentNotifications = storedNotifications.filter(notification => {
        const notificationTime = new Date(notification.timestamp).getTime();
        const now = Date.now();
        const timeDiff = now - notificationTime;
        
        // Only process notifications from the last 24 hours
        return timeDiff < 24 * 60 * 60 * 1000;
      });

      if (recentNotifications.length > 0) {
        console.log(`Processing ${recentNotifications.length} stored notifications from previous sessions`);
        
        // Notify listeners about stored notifications (but don't show browser notifications)
        recentNotifications.forEach(notification => {
          this.listeners.forEach(listener => {
            try {
              listener(notification);
            } catch (error) {
              console.error('Error in notification listener for stored notification:', error);
            }
          });
        });
      }
    } catch (error) {
      console.error('Error processing stored notifications:', error);
    }
  }

  // Public methods for managing listeners
  subscribe(handler: NotificationEventHandler): () => void {
    this.listeners.add(handler);
    
    // Return unsubscribe function
    return () => {
      this.listeners.delete(handler);
    };
  }

  // Request browser notification permission
  static async requestNotificationPermission(): Promise<NotificationPermission> {
    if (!('Notification' in window)) {
      console.warn('This browser does not support notifications');
      return 'denied';
    }

    if (Notification.permission === 'default') {
      const permission = await Notification.requestPermission();
      return permission;
    }

    return Notification.permission;
  }

  // Get connection status
  getConnectionStatus(): { isConnected: boolean; reconnectAttempts: number } {
    return {
      isConnected: this.isConnected,
      reconnectAttempts: this.reconnectAttempts
    };
  }

  // Simulate notification for testing
  simulateNotification(notification: AnalysisNotification): void {
    this.handleNotification(notification);
  }

  // Get stored notifications (for offline scenarios)
  getStoredNotifications(): AnalysisNotification[] {
    try {
      const stored = localStorage.getItem('multimodal_notifications');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  // Store notification for persistence
  private storeNotification(notification: AnalysisNotification): void {
    try {
      const existing = this.getStoredNotifications();
      const updated = [notification, ...existing].slice(0, 50); // Keep last 50 notifications
      localStorage.setItem('multimodal_notifications', JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to store notification:', error);
    }
  }

  // Clear stored notifications
  clearStoredNotifications(): void {
    try {
      localStorage.removeItem('multimodal_notifications');
    } catch (error) {
      console.error('Failed to clear stored notifications:', error);
    }
  }
}

// Create and export singleton instance
export const notificationService = NotificationService.getInstance();
export { NotificationService };
export type { AnalysisNotification, NotificationEventHandler };