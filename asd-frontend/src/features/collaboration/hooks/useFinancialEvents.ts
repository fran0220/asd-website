import { useCallback, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '@chakra-ui/react';
import { useFinancialActions } from '../store/workspaceStore';
import { getFinancialCacheManager } from '../utils/financialCacheManager';

/**
 * Financial Events Hook
 * Handles global financial state updates and cross-component synchronization
 */

export interface PaymentStatusChangeEvent {
  type: 'payment_success' | 'payment_failed' | 'payment_processing';
  orderId: string;
  organizationId: string;
  parentId?: string;
  instructorId?: string;
  amount?: number;
  paymentMethod?: string;
  error?: string;
}

export interface EarningsUpdateEvent {
  type: 'earnings_updated' | 'new_earning_added';
  organizationId: string;
  instructorId: string;
  earningId?: string;
  amount?: number;
}

type FinancialEvent = PaymentStatusChangeEvent | EarningsUpdateEvent;

// Global event emitter for financial events
class FinancialEventEmitter {
  private listeners: Map<string, ((event: FinancialEvent) => void)[]> = new Map();

  on(eventType: string, listener: (event: FinancialEvent) => void) {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, []);
    }
    this.listeners.get(eventType)!.push(listener);
  }

  off(eventType: string, listener: (event: FinancialEvent) => void) {
    const eventListeners = this.listeners.get(eventType);
    if (eventListeners) {
      const index = eventListeners.indexOf(listener);
      if (index > -1) {
        eventListeners.splice(index, 1);
      }
    }
  }

  emit(eventType: string, event: FinancialEvent) {
    const eventListeners = this.listeners.get(eventType);
    if (eventListeners) {
      eventListeners.forEach(listener => listener(event));
    }
  }

  removeAllListeners() {
    this.listeners.clear();
  }
}

const financialEvents = new FinancialEventEmitter();

export const useFinancialEvents = (organizationId: string, userId: string, userRole: 'parent' | 'professional') => {
  const queryClient = useQueryClient();
  const toast = useToast();
  const { 
    removeProcessingPayment, 
    setPaymentModalOpen,
    clearFinancialState 
  } = useFinancialActions();

  // Payment status change handler
  const handlePaymentStatusChange = useCallback((event: PaymentStatusChangeEvent) => {
    // Only process events for the current organization
    if (event.organizationId !== organizationId) return;

    const cacheManager = getFinancialCacheManager();

    switch (event.type) {
      case 'payment_processing':
        // Processing state is handled by the UI components directly
        break;

      case 'payment_success':
        // Remove from processing set
        removeProcessingPayment(event.orderId);
        
        // Close payment modal if it's for this order
        setPaymentModalOpen(null);

        // Sync all related financial data
        cacheManager.syncFinancialData(event.organizationId, {
          includeOrders: true,
          includePayments: true,
          includeEarnings: event.instructorId !== undefined
        });

        // Update earnings if we have instructor info
        if (event.instructorId && event.amount) {
          cacheManager.updateEarningsFromPayment(
            event.organizationId, 
            event.instructorId, 
            event.amount
          );
        }

        // Show success notification
        toast({
          title: "支付成功",
          description: `订单支付完成，金额：¥${event.amount?.toFixed(2) || '未知'}`,
          status: "success",
          duration: 5000,
          isClosable: true,
        });
        break;

      case 'payment_failed':
        // Remove from processing set
        removeProcessingPayment(event.orderId);

        // Refresh data to ensure consistency
        cacheManager.syncFinancialData(event.organizationId, {
          includeOrders: true,
          includePayments: false,
          includeEarnings: false
        });

        // Show error notification
        toast({
          title: "支付失败",
          description: event.error || "支付过程中发生错误，请重试",
          status: "error",
          duration: 8000,
          isClosable: true,
        });
        break;
    }
  }, [organizationId, removeProcessingPayment, setPaymentModalOpen, toast]);

  // Earnings update handler
  const handleEarningsUpdate = useCallback((event: EarningsUpdateEvent) => {
    // Only process events for the current organization and professional users
    if (event.organizationId !== organizationId || userRole !== 'professional') return;
    if (event.instructorId !== userId) return;

    const cacheManager = getFinancialCacheManager();

    switch (event.type) {
      case 'earnings_updated':
        // Refresh earnings data
        cacheManager.syncFinancialData(event.organizationId, {
          includeOrders: false,
          includePayments: false,
          includeEarnings: true
        });

        toast({
          title: "收入已更新",
          description: "您的收入统计已更新",
          status: "info",
          duration: 3000,
          isClosable: true,
        });
        break;

      case 'new_earning_added':
        // Refresh earnings data
        cacheManager.syncFinancialData(event.organizationId, {
          includeOrders: false,
          includePayments: false,
          includeEarnings: true
        });

        toast({
          title: "新收入到账",
          description: `您收到了新的课程收入 ¥${event.amount?.toFixed(2) || ''}`,
          status: "success",
          duration: 5000,
          isClosable: true,
        });
        break;
    }
  }, [organizationId, userId, userRole, toast]);

  // Set up event listeners
  useEffect(() => {
    financialEvents.on('payment_status_change', handlePaymentStatusChange);
    financialEvents.on('earnings_update', handleEarningsUpdate);

    return () => {
      financialEvents.off('payment_status_change', handlePaymentStatusChange);
      financialEvents.off('earnings_update', handleEarningsUpdate);
    };
  }, [handlePaymentStatusChange, handleEarningsUpdate]);

  // Cleanup when component unmounts or organization changes
  useEffect(() => {
    return () => {
      clearFinancialState();
    };
  }, [organizationId, clearFinancialState]);

  // Event emitters for other components to use
  const emitPaymentStatusChange = useCallback((event: PaymentStatusChangeEvent) => {
    financialEvents.emit('payment_status_change', event);
  }, []);

  const emitEarningsUpdate = useCallback((event: EarningsUpdateEvent) => {
    financialEvents.emit('earnings_update', event);
  }, []);

  return {
    emitPaymentStatusChange,
    emitEarningsUpdate
  };
};

// Global state cleanup utility
export const cleanupFinancialEventListeners = () => {
  financialEvents.removeAllListeners();
};

// Convenience hooks for specific event types
export const usePaymentStatusEvents = (organizationId: string, userId: string) => {
  const { emitPaymentStatusChange } = useFinancialEvents(organizationId, userId, 'parent');
  
  return {
    emitPaymentSuccess: (orderId: string, amount: number, paymentMethod: string, instructorId?: string) =>
      emitPaymentStatusChange({
        type: 'payment_success',
        orderId,
        organizationId,
        parentId: userId,
        instructorId,
        amount,
        paymentMethod
      }),
    
    emitPaymentFailed: (orderId: string, error: string) =>
      emitPaymentStatusChange({
        type: 'payment_failed',
        orderId,
        organizationId,
        parentId: userId,
        error
      }),
    
    emitPaymentProcessing: (orderId: string) =>
      emitPaymentStatusChange({
        type: 'payment_processing',
        orderId,
        organizationId,
        parentId: userId
      })
  };
};

export const useEarningsEvents = (organizationId: string, instructorId: string) => {
  const { emitEarningsUpdate } = useFinancialEvents(organizationId, instructorId, 'professional');
  
  return {
    emitEarningsUpdated: () =>
      emitEarningsUpdate({
        type: 'earnings_updated',
        organizationId,
        instructorId
      }),
    
    emitNewEarningAdded: (earningId: string, amount: number) =>
      emitEarningsUpdate({
        type: 'new_earning_added',
        organizationId,
        instructorId,
        earningId,
        amount
      })
  };
};