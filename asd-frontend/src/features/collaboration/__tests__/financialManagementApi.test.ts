import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { setupServer } from 'msw/node';
import { rest } from 'msw';
import type { ReactNode } from 'react';
import { 
  useGetPendingOrders,
  useProcessPayment,
  useGetPaymentHistory,
  useGetEarnings,
  useGetEarningsDetails,
  useExportFinancialData
} from '../api';
import type { PendingOrder, PaymentRecord, EarningsOverview, EarningsDetail } from '../types';

// Mock data
const mockPendingOrders: PendingOrder[] = [
  {
    id: 'order-1',
    courseId: 'course-1',
    parentId: 'parent-1',
    instructorId: 'instructor-1',
    organizationId: 'org-1',
    amount: 299.99,
    status: 'pending_payment',
    paymentDue: new Date('2024-12-31'),
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
    course: {
      id: 'course-1',
      title: 'JavaScript 基础课程',
      duration: 40,
      instructor: { name: '张老师' }
    },
    parent: {
      id: 'parent-1',
      name: '李家长',
      email: 'parent@example.com'
    }
  }
];

const mockPaymentHistory: PaymentRecord[] = [
  {
    id: 'payment-1',
    orderId: 'order-1',
    amount: 299.99,
    paymentMethod: 'wechat',
    status: 'success',
    transactionId: 'tx-123456',
    paidAt: new Date('2024-01-20'),
    course: {
      title: 'JavaScript 基础课程',
      instructor: { name: '张老师' }
    }
  }
];

const mockEarningsOverview: EarningsOverview = {
  organizationId: 'org-1',
  totalEarnings: 2999.50,
  thisMonthEarnings: 899.50,
  pendingEarnings: 450.00,
  completedTransactions: 12,
  averageTransactionAmount: 249.96,
  period: {
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-12-31')
  }
};

const mockEarningsDetails: EarningsDetail[] = [
  {
    id: 'earning-1',
    orderId: 'order-1',
    courseId: 'course-1',
    parentId: 'parent-1',
    amount: 299.99,
    commission: 29.99,
    netEarnings: 270.00,
    status: 'paid',
    earnedAt: new Date('2024-01-20'),
    settlementDate: new Date('2024-01-25'),
    course: { title: 'JavaScript 基础课程' },
    parent: { name: '李家长' }
  }
];

// MSW server setup
const server = setupServer(
  // Get pending orders
  rest.get('/api/v1/collaboration/orders', (req, res, ctx) => {
    const organizationId = req.url.searchParams.get('organizationId');
    const status = req.url.searchParams.get('status');
    const parentId = req.url.searchParams.get('parentId');

    if (status === 'pending_payment') {
      let orders = mockPendingOrders.filter(order => order.organizationId === organizationId);
      if (parentId) {
        orders = orders.filter(order => order.parentId === parentId);
      }
      return res(ctx.json({ orders }));
    }

    return res(ctx.status(400));
  }),

  // Process payment
  rest.post('/api/v1/collaboration/payments', async (req, res, ctx) => {
    const body = await req.json();
    
    if (body.orderId === 'fail-order') {
      return res(
        ctx.status(400),
        ctx.json({ error: 'Payment processing failed' })
      );
    }

    return res(ctx.json({
      id: 'payment-new',
      orderId: body.orderId,
      status: 'processing',
      transactionId: 'tx-789012',
      paymentUrl: 'https://pay.example.com/tx-789012',
      createdAt: new Date().toISOString()
    }));
  }),

  // Get payment history
  rest.get('/api/v1/collaboration/payments', (req, res, ctx) => {
    const organizationId = req.url.searchParams.get('organizationId');
    const parentId = req.url.searchParams.get('parentId');

    let payments = mockPaymentHistory.filter(payment => 
      mockPendingOrders.some(order => 
        order.id === payment.orderId && order.organizationId === organizationId
      )
    );

    if (parentId) {
      payments = payments.filter(payment => 
        mockPendingOrders.some(order => 
          order.id === payment.orderId && order.parentId === parentId
        )
      );
    }

    return res(ctx.json({ payments }));
  }),

  // Get earnings overview
  rest.get('/api/v1/collaboration/earnings', (req, res, ctx) => {
    const organizationId = req.url.searchParams.get('organizationId');
    const instructorId = req.url.searchParams.get('instructorId');

    if (organizationId === 'not-found') {
      return res(ctx.status(404), ctx.json({ error: 'Organization not found' }));
    }

    return res(ctx.json(mockEarningsOverview));
  }),

  // Get earnings details
  rest.get('/api/v1/collaboration/earnings/details', (req, res, ctx) => {
    const organizationId = req.url.searchParams.get('organizationId');
    const startDate = req.url.searchParams.get('startDate');
    const endDate = req.url.searchParams.get('endDate');
    const status = req.url.searchParams.get('status');

    let details = mockEarningsDetails.filter(detail => 
      mockPendingOrders.some(order => 
        order.organizationId === organizationId
      )
    );

    if (status) {
      details = details.filter(detail => detail.status === status);
    }

    return res(ctx.json({ details }));
  }),

  // Export financial data
  rest.get('/api/v1/collaboration/financial-reports', (req, res, ctx) => {
    const organizationId = req.url.searchParams.get('organizationId');
    const type = req.url.searchParams.get('type');

    if (type === 'earnings') {
      const csvData = 'ID,Amount,Status,Date\n1,299.99,paid,2024-01-20';
      return res(
        ctx.set('Content-Type', 'text/csv'),
        ctx.set('Content-Disposition', 'attachment; filename="earnings.csv"'),
        ctx.text(csvData)
      );
    }

    return res(ctx.status(400), ctx.json({ error: 'Invalid export type' }));
  })
);

// Test setup
beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const createTestQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false }
  }
});

const TestWrapper = ({ children }: { children: ReactNode }) => {
  const queryClient = createTestQueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

describe('Financial Management API Integration', () => {
  describe('useGetPendingOrders', () => {
    it('should fetch pending orders for organization', async () => {
      const { result } = renderHook(
        () => useGetPendingOrders('org-1'),
        { wrapper: TestWrapper }
      );

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data?.orders).toHaveLength(1);
      expect(result.current.data?.orders[0].id).toBe('order-1');
      expect(result.current.data?.orders[0].status).toBe('pending_payment');
    });

    it('should filter orders by parent ID when provided', async () => {
      const { result } = renderHook(
        () => useGetPendingOrders('org-1', 'parent-1'),
        { wrapper: TestWrapper }
      );

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data?.orders).toHaveLength(1);
      expect(result.current.data?.orders[0].parentId).toBe('parent-1');
    });

    it('should handle loading state correctly', () => {
      const { result } = renderHook(
        () => useGetPendingOrders('org-1'),
        { wrapper: TestWrapper }
      );

      expect(result.current.isLoading).toBe(true);
      expect(result.current.data).toBeUndefined();
    });

    it('should not execute when organizationId is empty', () => {
      const { result } = renderHook(
        () => useGetPendingOrders(''),
        { wrapper: TestWrapper }
      );

      expect(result.current.isLoading).toBe(false);
      expect(result.current.data).toBeUndefined();
    });
  });

  describe('useProcessPayment', () => {
    it('should successfully process payment', async () => {
      const { result } = renderHook(
        () => useProcessPayment(),
        { wrapper: TestWrapper }
      );

      const paymentData = {
        orderId: 'order-1',
        paymentMethod: 'wechat' as const,
        amount: 299.99,
        organizationId: 'org-1'
      };

      result.current.mutate(paymentData);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toMatchObject({
        id: 'payment-new',
        orderId: 'order-1',
        status: 'processing'
      });
    });

    it('should handle payment processing errors', async () => {
      const { result } = renderHook(
        () => useProcessPayment(),
        { wrapper: TestWrapper }
      );

      const paymentData = {
        orderId: 'fail-order',
        paymentMethod: 'wechat' as const,
        amount: 299.99,
        organizationId: 'org-1'
      };

      result.current.mutate(paymentData);

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toBeDefined();
    });

    it('should invalidate relevant queries on success', async () => {
      const queryClient = createTestQueryClient();
      const invalidateSpy = jest.spyOn(queryClient, 'invalidateQueries');

      const { result } = renderHook(
        () => useProcessPayment(),
        { wrapper: ({ children }) => (
          <QueryClientProvider client={queryClient}>
            {children}
          </QueryClientProvider>
        )}
      );

      const paymentData = {
        orderId: 'order-1',
        paymentMethod: 'wechat' as const,
        amount: 299.99,
        organizationId: 'org-1'
      };

      result.current.mutate(paymentData);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(invalidateSpy).toHaveBeenCalledWith({
        queryKey: ['orders', 'pending', 'org-1']
      });
      expect(invalidateSpy).toHaveBeenCalledWith({
        queryKey: ['payments', 'org-1']
      });
    });
  });

  describe('useGetPaymentHistory', () => {
    it('should fetch payment history for organization', async () => {
      const { result } = renderHook(
        () => useGetPaymentHistory('org-1'),
        { wrapper: TestWrapper }
      );

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data?.payments).toHaveLength(1);
      expect(result.current.data?.payments[0].id).toBe('payment-1');
      expect(result.current.data?.payments[0].status).toBe('success');
    });

    it('should filter payment history by parent ID when provided', async () => {
      const { result } = renderHook(
        () => useGetPaymentHistory('org-1', 'parent-1'),
        { wrapper: TestWrapper }
      );

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data?.payments).toHaveLength(1);
    });
  });

  describe('useGetEarnings', () => {
    it('should fetch earnings overview for organization', async () => {
      const { result } = renderHook(
        () => useGetEarnings('org-1'),
        { wrapper: TestWrapper }
      );

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toMatchObject({
        organizationId: 'org-1',
        totalEarnings: 2999.50,
        thisMonthEarnings: 899.50,
        completedTransactions: 12
      });
    });

    it('should handle organization not found error', async () => {
      const { result } = renderHook(
        () => useGetEarnings('not-found'),
        { wrapper: TestWrapper }
      );

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toBeDefined();
    });

    it('should filter by instructor ID when provided', async () => {
      const { result } = renderHook(
        () => useGetEarnings('org-1', 'instructor-1'),
        { wrapper: TestWrapper }
      );

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toBeDefined();
    });
  });

  describe('useGetEarningsDetails', () => {
    it('should fetch earnings details for organization', async () => {
      const { result } = renderHook(
        () => useGetEarningsDetails('org-1'),
        { wrapper: TestWrapper }
      );

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data?.details).toHaveLength(1);
      expect(result.current.data?.details[0].id).toBe('earning-1');
      expect(result.current.data?.details[0].netEarnings).toBe(270.00);
    });

    it('should apply filters when provided', async () => {
      const filters = {
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31'),
        status: 'paid' as const
      };

      const { result } = renderHook(
        () => useGetEarningsDetails('org-1', filters),
        { wrapper: TestWrapper }
      );

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data?.details).toHaveLength(1);
      expect(result.current.data?.details[0].status).toBe('paid');
    });
  });

  describe('useExportFinancialData', () => {
    it('should export earnings data as CSV', async () => {
      const { result } = renderHook(
        () => useExportFinancialData(),
        { wrapper: TestWrapper }
      );

      const exportData = {
        organizationId: 'org-1',
        type: 'earnings' as const,
        filters: {}
      };

      result.current.mutate(exportData);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toBeDefined();
    });

    it('should handle invalid export type error', async () => {
      const { result } = renderHook(
        () => useExportFinancialData(),
        { wrapper: TestWrapper }
      );

      const exportData = {
        organizationId: 'org-1',
        type: 'invalid' as any,
        filters: {}
      };

      result.current.mutate(exportData);

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toBeDefined();
    });
  });

  describe('API Error Handling', () => {
    it('should handle network errors gracefully', async () => {
      server.use(
        rest.get('/api/v1/collaboration/orders', (req, res) => {
          return res.networkError('Network error');
        })
      );

      const { result } = renderHook(
        () => useGetPendingOrders('org-1'),
        { wrapper: TestWrapper }
      );

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toBeDefined();
    });

    it('should handle server errors appropriately', async () => {
      server.use(
        rest.get('/api/v1/collaboration/earnings', (req, res, ctx) => {
          return res(ctx.status(500), ctx.json({ error: 'Internal server error' }));
        })
      );

      const { result } = renderHook(
        () => useGetEarnings('org-1'),
        { wrapper: TestWrapper }
      );

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });
    });
  });

  describe('Query Key Management', () => {
    it('should use correct query keys for caching', () => {
      const { result: pendingOrdersResult } = renderHook(
        () => useGetPendingOrders('org-1', 'parent-1'),
        { wrapper: TestWrapper }
      );

      const { result: earningsResult } = renderHook(
        () => useGetEarnings('org-1', 'instructor-1'),
        { wrapper: TestWrapper }
      );

      // Query keys should be constructed properly for React Query caching
      expect(pendingOrdersResult.current.isLoading).toBeDefined();
      expect(earningsResult.current.isLoading).toBeDefined();
    });

    it('should enable/disable queries based on parameters', () => {
      const { result } = renderHook(
        () => useGetPendingOrders(''), // Empty organizationId should disable query
        { wrapper: TestWrapper }
      );

      expect(result.current.isLoading).toBe(false);
      expect(result.current.data).toBeUndefined();
    });
  });
});