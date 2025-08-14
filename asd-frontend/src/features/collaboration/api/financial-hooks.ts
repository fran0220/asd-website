import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { 
  PendingOrder,
  PaymentRequest,
  PaymentResponse,
  PaymentRecord,
  EarningsOverview,
  EarningsDetail,
  EarningsFilter
} from '../types';

// =================== FINANCIAL MANAGEMENT API HOOKS ===================

// Mock financial data functions
const mockGetPendingOrders = async (organizationId: string, parentId?: string): Promise<PendingOrder[]> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 800));
  
  // Mock data
  return [];
};

const mockProcessPayment = async (paymentData: PaymentRequest): Promise<PaymentResponse> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  return {
    id: `payment_${Date.now()}`,
    orderId: paymentData.orderId,
    status: 'success',
    transactionId: `txn_${Date.now()}`,
    createdAt: new Date()
  };
};

const mockGetPaymentHistory = async (organizationId: string, parentId?: string): Promise<PaymentRecord[]> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 600));
  
  return [];
};

const mockGetEarnings = async (organizationId: string, instructorId?: string): Promise<EarningsOverview> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 700));
  
  return {
    organizationId,
    totalEarnings: 0,
    thisMonthEarnings: 0,
    pendingEarnings: 0,
    completedTransactions: 0,
    averageTransactionAmount: 0,
    period: {
      startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      endDate: new Date()
    }
  };
};

const mockGetEarningsDetails = async (organizationId: string, filters?: EarningsFilter): Promise<EarningsDetail[]> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 900));
  
  return [];
};

// Financial API Hooks with enhanced caching strategies
export const useGetPendingOrders = (organizationId: string, parentId?: string) => {
  return useQuery({
    queryKey: ['orders', 'pending', organizationId, parentId],
    queryFn: () => mockGetPendingOrders(organizationId, parentId),
    enabled: !!organizationId,
    staleTime: 1 * 60 * 1000, // 1 minute - shorter for financial data
    gcTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: true, // Refetch when user returns to tab
    refetchOnReconnect: true, // Refetch when network reconnects
    retry: (failureCount, error) => {
      if (failureCount < 2) {
        console.warn(`Pending orders fetch retry attempt ${failureCount + 1}:`, error);
        return true;
      }
      return false;
    },
    // Background refetch for real-time sync
    refetchInterval: 5 * 60 * 1000, // 5 minutes background sync
    refetchIntervalInBackground: false // Don't sync when tab is not visible
  });
};

export const useProcessPayment = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (paymentData: PaymentRequest) => mockProcessPayment(paymentData),
    onMutate: async (variables) => {
      // Cancel outgoing refetches for related queries
      await queryClient.cancelQueries({ 
        queryKey: ['orders', 'pending', variables.organizationId] 
      });
      await queryClient.cancelQueries({ 
        queryKey: ['payments', variables.organizationId] 
      });
      
      // Get previous data for potential rollback
      const previousOrders = queryClient.getQueryData<PendingOrder[]>([
        'orders', 'pending', variables.organizationId
      ]);
      
      // Optimistically update orders - remove the paid order
      if (previousOrders) {
        const updatedOrders = previousOrders.filter(order => order.id !== variables.orderId);
        queryClient.setQueryData(
          ['orders', 'pending', variables.organizationId],
          updatedOrders
        );
      }
      
      return { previousOrders, variables };
    },
    onSuccess: (data, variables) => {
      // Update payment history cache optimistically
      queryClient.setQueryData<PaymentRecord[]>(
        ['payments', variables.organizationId],
        (oldPayments = []) => {
          const newPayment: PaymentRecord = {
            id: data.id,
            orderId: variables.orderId,
            amount: variables.amount,
            paymentMethod: variables.paymentMethod,
            status: 'success',
            transactionId: data.transactionId || '',
            paidAt: new Date(),
            course: {
              title: 'Course Title', // TODO: Get from order data
              instructor: {
                name: 'Instructor Name' // TODO: Get from order data
              }
            }
          };
          return [newPayment, ...oldPayments];
        }
      );
      
      // Invalidate related queries for fresh data
      queryClient.invalidateQueries({ 
        queryKey: ['orders', 'pending', variables.organizationId] 
      });
      queryClient.invalidateQueries({ 
        queryKey: ['payments', variables.organizationId] 
      });
      queryClient.invalidateQueries({ 
        queryKey: ['earnings', variables.organizationId] 
      });
      
      // Update earnings cache if instructor data is available
      queryClient.invalidateQueries({ 
        queryKey: ['earnings', 'details', variables.organizationId] 
      });
    },
    onError: (error, variables, context) => {
      console.error('Payment processing failed:', error);
      
      // Restore previous orders data
      if (context?.previousOrders && context?.variables) {
        queryClient.setQueryData(
          ['orders', 'pending', context.variables.organizationId],
          context.previousOrders
        );
      }
      
      // Remove any optimistic updates from payment history
      queryClient.invalidateQueries({ 
        queryKey: ['payments', variables.organizationId] 
      });
    },
    // Enhanced retry logic for payment operations
    retry: (failureCount, error) => {
      if (failureCount < 2) {
        console.warn(`Payment retry attempt ${failureCount + 1}:`, error);
        return true;
      }
      return false;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000) // Exponential backoff
  });
};

export const useGetPaymentHistory = (organizationId: string, parentId?: string) => {
  return useQuery({
    queryKey: ['payments', organizationId, parentId],
    queryFn: () => mockGetPaymentHistory(organizationId, parentId),
    enabled: !!organizationId,
    staleTime: 3 * 60 * 1000, // 3 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    retry: (failureCount, error) => {
      if (failureCount < 2) {
        console.warn(`Payment history fetch retry attempt ${failureCount + 1}:`, error);
        return true;
      }
      return false;
    },
    // Less frequent background sync for history data
    refetchInterval: 10 * 60 * 1000, // 10 minutes
    refetchIntervalInBackground: false
  });
};

export const useGetEarnings = (organizationId: string, instructorId?: string) => {
  return useQuery({
    queryKey: ['earnings', organizationId, instructorId],
    queryFn: () => mockGetEarnings(organizationId, instructorId),
    enabled: !!organizationId,
    staleTime: 2 * 60 * 1000, // 2 minutes - fresher data for earnings overview
    gcTime: 8 * 60 * 1000, // 8 minutes
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    retry: (failureCount, error) => {
      if (failureCount < 2) {
        console.warn(`Earnings fetch retry attempt ${failureCount + 1}:`, error);
        return true;
      }
      return false;
    },
    // Regular background sync for earnings data
    refetchInterval: 5 * 60 * 1000, // 5 minutes
    refetchIntervalInBackground: false
  });
};

export const useGetEarningsDetails = (organizationId: string, filters?: EarningsFilter) => {
  return useQuery({
    queryKey: ['earnings', 'details', organizationId, filters],
    queryFn: () => mockGetEarningsDetails(organizationId, filters),
    enabled: !!organizationId,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 8 * 60 * 1000, // 8 minutes
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    retry: (failureCount, error) => {
      if (failureCount < 2) {
        console.warn(`Earnings details fetch retry attempt ${failureCount + 1}:`, error);
        return true;
      }
      return false;
    },
    // Background sync disabled for filtered data to avoid unnecessary requests
    refetchInterval: false,
    refetchIntervalInBackground: false
  });
};

export const useExportFinancialData = () => {
  return useMutation({
    mutationFn: async ({ organizationId, type, filters }: {
      organizationId: string;
      type: 'earnings' | 'payments';
      filters?: any;
    }) => {
      // Simulate export delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock blob response
      const mockData = JSON.stringify({ 
        type, 
        organizationId, 
        filters,
        exportedAt: new Date().toISOString(),
        data: []
      }, null, 2);
      
      return new Blob([mockData], { type: 'application/json' });
    },
    onSuccess: (blob, variables) => {
      // Auto-download the exported file
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${variables.type}_export_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    }
  });
};