import { useEffect, useCallback, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '@chakra-ui/react';
import { useFinancialEvents, usePaymentStatusEvents, useEarningsEvents } from './useFinancialEvents';
import type { PendingOrder, PaymentRecord, EarningsDetail, PaymentNotification } from '../types';

/**
 * Real-time order status synchronization hook
 * Manages WebSocket connections, server-sent events, and automatic status updates
 */

interface OrderStatusUpdate {
  orderId: string;
  newStatus: 'pending_payment' | 'paid' | 'cancelled' | 'completed' | 'processing' | 'expired' | 'refunded';
  previousStatus: string;
  timestamp: Date;
  reason?: string;
  metadata?: Record<string, any>;
}

interface PaymentStatusUpdate {
  paymentId: string;
  orderId: string;
  status: 'processing' | 'success' | 'failed';
  transactionId?: string;
  error?: string;
  timestamp: Date;
}

export const useOrderStatusSync = (
  organizationId: string,
  userId: string,
  userRole: 'parent' | 'professional',
  options?: {
    enableWebSocket?: boolean;
    enableSSE?: boolean;
    enablePolling?: boolean;
    pollingInterval?: number;
    onStatusChange?: (update: OrderStatusUpdate) => void;
    onPaymentUpdate?: (update: PaymentStatusUpdate) => void;
  }
) => {
  const {
    enableWebSocket = false, // Disabled for now as we don't have WebSocket backend
    enableSSE = false, // Disabled for now as we don't have SSE backend
    enablePolling = true,
    pollingInterval = 30000, // 30 seconds
    onStatusChange,
    onPaymentUpdate
  } = options || {};

  const queryClient = useQueryClient();
  const toast = useToast();
  const wsRef = useRef<WebSocket | null>(null);
  const sseRef = useRef<EventSource | null>(null);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  const { emitPaymentSuccess, emitPaymentFailed } = usePaymentStatusEvents(organizationId, userId);
  const { emitEarningsUpdated, emitNewEarningAdded } = useEarningsEvents(organizationId, userId);

  // Toast notification handlers
  const showOrderStatusToast = useCallback((update: OrderStatusUpdate) => {
    const statusMessages = {
      pending_payment: { title: '等待支付', description: '订单等待支付确认', status: 'warning' as const },
      processing: { title: '处理中', description: '订单正在处理中', status: 'info' as const },
      paid: { title: '支付成功', description: '订单支付已确认', status: 'success' as const },
      completed: { title: '订单完成', description: '订单已成功完成', status: 'success' as const },
      cancelled: { title: '订单取消', description: '订单已被取消', status: 'warning' as const },
      expired: { title: '订单过期', description: '订单支付期限已过', status: 'error' as const },
      refunded: { title: '已退款', description: '订单款项已退回', status: 'info' as const }
    };\n\n    const config = statusMessages[update.newStatus];\n    \n    toast({\n      title: config.title,\n      description: `${config.description}${update.reason ? `: ${update.reason}` : ''}`,\n      status: config.status,\n      duration: 5000,\n      isClosable: true,\n      position: 'top-right'\n    });\n  }, [toast]);\n\n  const showPaymentStatusToast = useCallback((update: PaymentStatusUpdate) => {\n    const statusMessages = {\n      processing: { title: '支付处理中', description: '正在处理您的支付请求', status: 'info' as const },\n      success: { title: '支付成功', description: '您的支付已成功处理', status: 'success' as const },\n      failed: { title: '支付失败', description: update.error || '支付处理失败', status: 'error' as const }\n    };\n\n    const config = statusMessages[update.status];\n    \n    toast({\n      title: config.title,\n      description: config.description,\n      status: config.status,\n      duration: config.status === 'error' ? 8000 : 5000,\n      isClosable: true,\n      position: 'top-right'\n    });\n  }, [toast]);\n\n  // Handle order status updates\n  const handleOrderStatusUpdate = useCallback((update: OrderStatusUpdate) => {\n    // Update order cache\n    queryClient.setQueriesData(\n      { queryKey: ['orders'] },\n      (oldData: any) => {\n        if (!oldData) return oldData;\n        \n        // Handle different data structures\n        if (Array.isArray(oldData)) {\n          return oldData.map(order => \n            order.id === update.orderId \n              ? { ...order, status: update.newStatus, updatedAt: update.timestamp }\n              : order\n          );\n        }\n        \n        if (oldData.orders && Array.isArray(oldData.orders)) {\n          return {\n            ...oldData,\n            orders: oldData.orders.map(order => \n              order.id === update.orderId \n                ? { ...order, status: update.newStatus, updatedAt: update.timestamp }\n                : order\n            )\n          };\n        }\n        \n        return oldData;\n      }\n    );\n\n    // Remove from pending orders if no longer pending\n    if (update.newStatus !== 'pending_payment') {\n      queryClient.setQueriesData(\n        { queryKey: ['orders', 'pending'] },\n        (oldOrders: PendingOrder[] | undefined) => {\n          if (!oldOrders) return oldOrders;\n          return oldOrders.filter(order => order.id !== update.orderId);\n        }\n      );\n    }\n\n    // Show toast notification\n    showOrderStatusToast(update);\n\n    // Call external handler\n    if (onStatusChange) {\n      onStatusChange(update);\n    }\n  }, [queryClient, showOrderStatusToast, onStatusChange]);\n\n  // Handle payment status updates\n  const handlePaymentStatusUpdate = useCallback((update: PaymentStatusUpdate) => {\n    // Update payment cache\n    queryClient.setQueriesData(\n      { queryKey: ['payments'] },\n      (oldData: any) => {\n        if (!oldData) return oldData;\n        \n        if (Array.isArray(oldData)) {\n          return oldData.map(payment => \n            payment.id === update.paymentId \n              ? { ...payment, status: update.status, updatedAt: update.timestamp }\n              : payment\n          );\n        }\n        \n        return oldData;\n      }\n    );\n\n    // Emit global events\n    if (update.status === 'success') {\n      emitPaymentSuccess(update.orderId, 0, 'unknown'); // Amount will be updated by real API\n    } else if (update.status === 'failed') {\n      emitPaymentFailed(update.orderId, update.error || '支付失败');\n    }\n\n    // Show toast notification\n    showPaymentStatusToast(update);\n\n    // Call external handler\n    if (onPaymentUpdate) {\n      onPaymentUpdate(update);\n    }\n  }, [queryClient, showPaymentStatusToast, onPaymentUpdate, emitPaymentSuccess, emitPaymentFailed]);\n\n  // WebSocket connection (placeholder for future implementation)\n  const connectWebSocket = useCallback(() => {\n    if (!enableWebSocket) return;\n\n    try {\n      const wsUrl = `wss://your-api.com/ws/orders/${organizationId}?userId=${userId}&role=${userRole}`;\n      const ws = new WebSocket(wsUrl);\n\n      ws.onopen = () => {\n        console.log('Order status WebSocket connected');\n      };\n\n      ws.onmessage = (event) => {\n        try {\n          const data = JSON.parse(event.data);\n          \n          if (data.type === 'order_status_update') {\n            handleOrderStatusUpdate(data.payload);\n          } else if (data.type === 'payment_status_update') {\n            handlePaymentStatusUpdate(data.payload);\n          }\n        } catch (error) {\n          console.error('Failed to parse WebSocket message:', error);\n        }\n      };\n\n      ws.onerror = (error) => {\n        console.error('WebSocket error:', error);\n      };\n\n      ws.onclose = () => {\n        console.log('WebSocket disconnected, attempting reconnection...');\n        // Reconnection logic\n        setTimeout(connectWebSocket, 5000);\n      };\n\n      wsRef.current = ws;\n    } catch (error) {\n      console.error('Failed to connect WebSocket:', error);\n    }\n  }, [enableWebSocket, organizationId, userId, userRole, handleOrderStatusUpdate, handlePaymentStatusUpdate]);\n\n  // Server-Sent Events connection (placeholder for future implementation)\n  const connectSSE = useCallback(() => {\n    if (!enableSSE) return;\n\n    try {\n      const sseUrl = `https://your-api.com/sse/orders/${organizationId}?userId=${userId}&role=${userRole}`;\n      const sse = new EventSource(sseUrl);\n\n      sse.onopen = () => {\n        console.log('Order status SSE connected');\n      };\n\n      sse.addEventListener('order_status_update', (event) => {\n        try {\n          const update: OrderStatusUpdate = JSON.parse(event.data);\n          handleOrderStatusUpdate(update);\n        } catch (error) {\n          console.error('Failed to parse SSE order update:', error);\n        }\n      });\n\n      sse.addEventListener('payment_status_update', (event) => {\n        try {\n          const update: PaymentStatusUpdate = JSON.parse(event.data);\n          handlePaymentStatusUpdate(update);\n        } catch (error) {\n          console.error('Failed to parse SSE payment update:', error);\n        }\n      });\n\n      sse.onerror = (error) => {\n        console.error('SSE error:', error);\n        sse.close();\n        // Reconnection logic\n        setTimeout(connectSSE, 5000);\n      };\n\n      sseRef.current = sse;\n    } catch (error) {\n      console.error('Failed to connect SSE:', error);\n    }\n  }, [enableSSE, organizationId, userId, userRole, handleOrderStatusUpdate, handlePaymentStatusUpdate]);\n\n  // Polling for status updates\n  const startPolling = useCallback(() => {\n    if (!enablePolling) return;\n\n    const poll = () => {\n      // Invalidate relevant queries to force refresh\n      queryClient.invalidateQueries({\n        queryKey: ['orders', 'pending', organizationId]\n      });\n      \n      queryClient.invalidateQueries({\n        queryKey: ['payments', organizationId]\n      });\n\n      if (userRole === 'professional') {\n        queryClient.invalidateQueries({\n          queryKey: ['earnings', organizationId]\n        });\n      }\n    };\n\n    // Initial poll\n    poll();\n\n    // Set up interval\n    pollingRef.current = setInterval(poll, pollingInterval);\n  }, [enablePolling, pollingInterval, queryClient, organizationId, userRole]);\n\n  // Initialize connections\n  useEffect(() => {\n    connectWebSocket();\n    connectSSE();\n    startPolling();\n\n    return () => {\n      // Cleanup WebSocket\n      if (wsRef.current) {\n        wsRef.current.close();\n        wsRef.current = null;\n      }\n\n      // Cleanup SSE\n      if (sseRef.current) {\n        sseRef.current.close();\n        sseRef.current = null;\n      }\n\n      // Cleanup polling\n      if (pollingRef.current) {\n        clearInterval(pollingRef.current);\n        pollingRef.current = null;\n      }\n    };\n  }, [connectWebSocket, connectSSE, startPolling]);\n\n  // Manual sync function\n  const syncOrderStatus = useCallback(async () => {\n    await queryClient.invalidateQueries({\n      queryKey: ['orders', organizationId]\n    });\n    \n    await queryClient.invalidateQueries({\n      queryKey: ['payments', organizationId]\n    });\n\n    if (userRole === 'professional') {\n      await queryClient.invalidateQueries({\n        queryKey: ['earnings', organizationId]\n      });\n    }\n  }, [queryClient, organizationId, userRole]);\n\n  // Simulate status update (for testing)\n  const simulateStatusUpdate = useCallback((orderId: string, newStatus: OrderStatusUpdate['newStatus']) => {\n    const update: OrderStatusUpdate = {\n      orderId,\n      newStatus,\n      previousStatus: 'pending_payment',\n      timestamp: new Date(),\n      reason: '模拟更新'\n    };\n    \n    handleOrderStatusUpdate(update);\n  }, [handleOrderStatusUpdate]);\n\n  return {\n    isConnected: {\n      websocket: wsRef.current?.readyState === WebSocket.OPEN,\n      sse: sseRef.current?.readyState === EventSource.OPEN,\n      polling: !!pollingRef.current\n    },\n    syncOrderStatus,\n    simulateStatusUpdate // Remove this in production\n  };\n};