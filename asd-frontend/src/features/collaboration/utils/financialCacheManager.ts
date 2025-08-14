import { QueryClient } from '@tanstack/react-query';
import type { PaymentRequest, PaymentRecord, PendingOrder, EarningsOverview, EarningsDetail } from '../types';

/**
 * Financial Cache Manager
 * Provides centralized cache management for financial data with optimistic updates and real-time sync
 */
export class FinancialCacheManager {
  private queryClient: QueryClient;

  constructor(queryClient: QueryClient) {
    this.queryClient = queryClient;
  }

  /**
   * Optimistically update payment-related caches when a payment is processed
   */
  async optimisticPaymentUpdate(organizationId: string, orderId: string, paymentData: PaymentRequest) {
    // Remove order from pending orders
    this.queryClient.setQueryData<PendingOrder[]>(
      ['orders', 'pending', organizationId],
      (oldOrders = []) => oldOrders.filter(order => order.id !== orderId)
    );

    // Add payment to payment history (will be replaced by real data on success)
    this.queryClient.setQueryData<PaymentRecord[]>(
      ['payments', organizationId],
      (oldPayments = []) => {
        const optimisticPayment: PaymentRecord = {
          id: `temp_${Date.now()}`,
          orderId,
          amount: paymentData.amount,
          paymentMethod: paymentData.paymentMethod,
          status: 'success',
          transactionId: `temp_txn_${Date.now()}`,
          paidAt: new Date(),
          course: {
            title: 'Processing...', // Will be updated with real data
            instructor: {
              name: 'Processing...'
            }
          }
        };
        return [optimisticPayment, ...oldPayments];
      }
    );
  }

  /**
   * Rollback optimistic updates on payment failure
   */
  async rollbackPaymentUpdate(organizationId: string, orderId: string, originalOrder: PendingOrder) {
    // Restore the order to pending orders
    this.queryClient.setQueryData<PendingOrder[]>(
      ['orders', 'pending', organizationId],
      (oldOrders = []) => {
        // Remove any existing instance and add back the original
        const filtered = oldOrders.filter(order => order.id !== orderId);
        return [originalOrder, ...filtered].sort((a, b) => 
          new Date(a.paymentDue).getTime() - new Date(b.paymentDue).getTime()
        );
      }
    );

    // Remove the temporary payment record
    this.queryClient.setQueryData<PaymentRecord[]>(
      ['payments', organizationId],
      (oldPayments = []) => oldPayments.filter(payment => payment.orderId !== orderId)
    );
  }

  /**
   * Synchronize financial data across all related queries
   */
  async syncFinancialData(organizationId: string, options?: {
    includeOrders?: boolean;
    includePayments?: boolean;
    includeEarnings?: boolean;
  }) {
    const { 
      includeOrders = true, 
      includePayments = true, 
      includeEarnings = true 
    } = options || {};

    const promises: Promise<any>[] = [];

    if (includeOrders) {
      promises.push(
        this.queryClient.invalidateQueries({ 
          queryKey: ['orders', 'pending', organizationId] 
        })
      );
    }

    if (includePayments) {
      promises.push(
        this.queryClient.invalidateQueries({ 
          queryKey: ['payments', organizationId] 
        })
      );
    }

    if (includeEarnings) {
      promises.push(
        this.queryClient.invalidateQueries({ 
          queryKey: ['earnings', organizationId] 
        }),
        this.queryClient.invalidateQueries({ 
          queryKey: ['earnings', 'details', organizationId] 
        })
      );
    }

    await Promise.all(promises);
  }

  /**
   * Update earnings data optimistically when new payments come in
   */
  async updateEarningsFromPayment(organizationId: string, instructorId: string, paymentAmount: number) {
    // Update earnings overview
    this.queryClient.setQueryData<EarningsOverview>(
      ['earnings', organizationId, instructorId],
      (oldEarnings) => {
        if (!oldEarnings) return oldEarnings;
        
        return {
          ...oldEarnings,
          totalEarnings: oldEarnings.totalEarnings + paymentAmount * 0.8, // Assuming 20% commission
          thisMonthEarnings: oldEarnings.thisMonthEarnings + paymentAmount * 0.8,
          completedTransactions: oldEarnings.completedTransactions + 1,
          averageTransactionAmount: (
            (oldEarnings.averageTransactionAmount * oldEarnings.completedTransactions + paymentAmount) /
            (oldEarnings.completedTransactions + 1)
          )
        };
      }
    );

    // Add new earnings detail
    this.queryClient.setQueryData<EarningsDetail[]>(
      ['earnings', 'details', organizationId],
      (oldDetails = []) => {
        const newEarning: EarningsDetail = {
          id: `temp_earning_${Date.now()}`,
          orderId: `unknown_${Date.now()}`,
          courseId: 'unknown',
          parentId: 'unknown',
          amount: paymentAmount,
          commission: paymentAmount * 0.2,
          netEarnings: paymentAmount * 0.8,
          status: 'paid',
          earnedAt: new Date(),
          settlementDate: new Date(),
          course: {
            title: 'Processing...'
          },
          parent: {
            name: 'Processing...'
          }
        };
        return [newEarning, ...oldDetails];
      }
    );
  }

  /**
   * Prefetch related financial data based on user actions
   */
  async prefetchRelatedData(organizationId: string, userRole: 'parent' | 'professional', userId: string) {
    if (userRole === 'parent') {
      // Prefetch payment history when viewing pending orders
      this.queryClient.prefetchQuery({
        queryKey: ['payments', organizationId, userId],
        staleTime: 3 * 60 * 1000 // 3 minutes
      });
    } else if (userRole === 'professional') {
      // Prefetch earnings details when viewing earnings overview
      this.queryClient.prefetchQuery({
        queryKey: ['earnings', 'details', organizationId],
        staleTime: 2 * 60 * 1000 // 2 minutes
      });
    }
  }

  /**
   * Clean up stale financial data
   */
  async cleanupStaleData(organizationId: string) {
    // Remove queries older than 30 minutes for this organization
    this.queryClient.removeQueries({
      queryKey: ['orders', 'pending', organizationId],
      type: 'inactive'
    });

    this.queryClient.removeQueries({
      queryKey: ['payments', organizationId],
      type: 'inactive'
    });

    this.queryClient.removeQueries({
      queryKey: ['earnings', organizationId],
      type: 'inactive'
    });
  }

  /**
   * Force refresh all financial data
   */
  async forceRefreshAll(organizationId: string) {
    await this.queryClient.refetchQueries({
      queryKey: ['orders', 'pending', organizationId]
    });

    await this.queryClient.refetchQueries({
      queryKey: ['payments', organizationId]
    });

    await this.queryClient.refetchQueries({
      queryKey: ['earnings', organizationId]
    });
  }
}

// Create a singleton instance
let cacheManagerInstance: FinancialCacheManager | null = null;

export const createFinancialCacheManager = (queryClient: QueryClient) => {
  if (!cacheManagerInstance) {
    cacheManagerInstance = new FinancialCacheManager(queryClient);
  }
  return cacheManagerInstance;
};

export const getFinancialCacheManager = () => {
  if (!cacheManagerInstance) {
    throw new Error('FinancialCacheManager not initialized. Call createFinancialCacheManager first.');
  }
  return cacheManagerInstance;
};