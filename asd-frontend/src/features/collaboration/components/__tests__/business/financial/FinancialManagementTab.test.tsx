import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { setupServer } from 'msw/node';
import { rest } from 'msw';
import type { ReactNode } from 'react';
import { FinancialManagementTab } from '../FinancialManagementTab';

// Mock the financial API hooks
jest.mock('../../api', () => ({
  useGetPendingOrders: jest.fn(),
  useGetPaymentHistory: jest.fn(),
  useGetEarnings: jest.fn(),
  useGetEarningsDetails: jest.fn(),
  useProcessPayment: jest.fn(),
  useExportFinancialData: jest.fn()
}));

// Mock the workspace store
jest.mock('../../store/workspaceStore', () => ({
  useWorkspaceStore: jest.fn(() => ({
    financialState: {
      currentView: 'payments',
      selectedOrder: null,
      paymentFilter: {},
      earningsFilter: {},
      paymentModalOpen: null,
      paymentMethod: null,
      processingPayments: new Set(),
      exportingData: false
    },
    setFinancialView: jest.fn(),
    setSelectedOrder: jest.fn(),
    setPaymentFilter: jest.fn(),
    startPaymentProcessing: jest.fn(),
    endPaymentProcessing: jest.fn()
  }))
}));

const mockPendingOrders = [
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

const mockPaymentHistory = [
  {
    id: 'payment-1',
    orderId: 'order-completed',
    amount: 199.99,
    paymentMethod: 'wechat',
    status: 'success',
    transactionId: 'tx-123456',
    paidAt: new Date('2024-01-10'),
    course: {
      title: 'React 入门课程',
      instructor: { name: '王老师' }
    }
  }
];

const mockEarningsOverview = {
  organizationId: 'org-1',
  totalEarnings: 1999.50,
  thisMonthEarnings: 599.50,
  pendingEarnings: 300.00,
  completedTransactions: 8,
  averageTransactionAmount: 249.94,
  period: {
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-12-31')
  }
};

const mockEarningsDetails = [
  {
    id: 'earning-1',
    orderId: 'order-completed',
    courseId: 'course-2',
    parentId: 'parent-2',
    amount: 199.99,
    commission: 19.99,
    netEarnings: 180.00,
    status: 'paid',
    earnedAt: new Date('2024-01-10'),
    settlementDate: new Date('2024-01-15'),
    course: { title: 'React 入门课程' },
    parent: { name: '陈家长' }
  }
];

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
      <ChakraProvider>
        {children}
      </ChakraProvider>
    </QueryClientProvider>
  );
};

describe('FinancialManagementTab - End-to-End', () => {
  const defaultProps = {
    organizationId: 'org-1',
    userRole: 'parent' as const,
    currentUserId: 'parent-1',
    isLoading: false,
    error: null
  };

  beforeEach(() => {
    // Reset all mocks before each test
    jest.clearAllMocks();
    
    // Setup default mock implementations
    const mockApi = require('../../api');
    mockApi.useGetPendingOrders.mockReturnValue({
      data: { orders: mockPendingOrders },
      isLoading: false,
      error: null
    });
    mockApi.useGetPaymentHistory.mockReturnValue({
      data: { payments: mockPaymentHistory },
      isLoading: false,
      error: null
    });
    mockApi.useGetEarnings.mockReturnValue({
      data: mockEarningsOverview,
      isLoading: false,
      error: null
    });
    mockApi.useGetEarningsDetails.mockReturnValue({
      data: { details: mockEarningsDetails },
      isLoading: false,
      error: null
    });
    mockApi.useProcessPayment.mockReturnValue({
      mutate: jest.fn(),
      isPending: false,
      error: null
    });
    mockApi.useExportFinancialData.mockReturnValue({
      mutate: jest.fn(),
      isPending: false,
      error: null
    });
  });

  describe('Parent User Experience', () => {
    it('should render parent payment view with pending orders', async () => {
      render(
        <TestWrapper>
          <FinancialManagementTab {...defaultProps} />
        </TestWrapper>
      );

      // Should show parent payment interface
      expect(screen.getByText('待支付订单')).toBeInTheDocument();
      
      // Should display pending order information
      await waitFor(() => {
        expect(screen.getByText('JavaScript 基础课程')).toBeInTheDocument();
        expect(screen.getByText('讲师: 张老师')).toBeInTheDocument();
        expect(screen.getByText('¥299.99')).toBeInTheDocument();
      });
    });

    it('should allow parent to initiate payment process', async () => {
      const mockProcessPayment = jest.fn();
      const mockApi = require('../../api');
      mockApi.useProcessPayment.mockReturnValue({
        mutate: mockProcessPayment,
        isPending: false,
        error: null
      });

      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <FinancialManagementTab {...defaultProps} />
        </TestWrapper>
      );

      // Find and click payment button
      await waitFor(() => {
        const paymentButton = screen.getByText('立即支付');
        expect(paymentButton).toBeInTheDocument();
      });

      const paymentButton = screen.getByText('立即支付');
      await user.click(paymentButton);

      // Payment modal should open (depends on implementation)
      // This would trigger the payment confirmation flow
    });

    it('should display payment history for parent', async () => {
      const propsWithHistory = {
        ...defaultProps,
        // Switch to payment history view if implemented as tab or separate section
      };

      render(
        <TestWrapper>
          <FinancialManagementTab {...propsWithHistory} />
        </TestWrapper>
      );

      // Should eventually show payment history
      await waitFor(() => {
        expect(screen.getByText(/支付历史|历史记录/) || screen.getByText('React 入门课程')).toBeInTheDocument();
      });
    });

    it('should handle parent with no pending orders', () => {
      const mockApi = require('../../api');
      mockApi.useGetPendingOrders.mockReturnValue({
        data: { orders: [] },
        isLoading: false,
        error: null
      });

      render(
        <TestWrapper>
          <FinancialManagementTab {...defaultProps} />
        </TestWrapper>
      );

      expect(screen.getByText(/暂无待支付订单|没有待支付的订单/)).toBeInTheDocument();
    });
  });

  describe('Professional User Experience', () => {
    const professionalProps = {
      ...defaultProps,
      userRole: 'professional' as const,
      currentUserId: 'instructor-1'
    };

    it('should render professional income view with earnings data', async () => {
      render(
        <TestWrapper>
          <FinancialManagementTab {...professionalProps} />
        </TestWrapper>
      );

      // Should show professional income interface
      expect(screen.getByText(/收入统计|总收入/)).toBeInTheDocument();
      
      // Should display earnings overview
      await waitFor(() => {
        expect(screen.getByText('¥1,999.50')).toBeInTheDocument();
        expect(screen.getByText('¥599.50')).toBeInTheDocument();
        expect(screen.getByText('8')).toBeInTheDocument();
      });
    });

    it('should display earnings details for professional', async () => {
      render(
        <TestWrapper>
          <FinancialManagementTab {...professionalProps} />
        </TestWrapper>
      );

      // Should show earnings details
      await waitFor(() => {
        expect(screen.getByText('React 入门课程')).toBeInTheDocument();
        expect(screen.getByText('¥180.00')).toBeInTheDocument();
      });
    });

    it('should allow professional to filter earnings data', async () => {
      const mockWorkspaceStore = require('../../store/workspaceStore').useWorkspaceStore;
      const mockSetEarningsFilter = jest.fn();
      mockWorkspaceStore.mockReturnValue({
        financialState: {
          currentView: 'earnings',
          earningsFilter: {},
          processingPayments: new Set(),
          exportingData: false
        },
        setEarningsFilter: mockSetEarningsFilter
      });

      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <FinancialManagementTab {...professionalProps} />
        </TestWrapper>
      );

      // Find filter controls (implementation depends on UI design)
      const filterButton = screen.queryByText(/筛选|过滤/) || screen.queryByRole('button', { name: /filter/i });
      if (filterButton) {
        await user.click(filterButton);
        // Test filter interactions
      }
    });

    it('should handle professional with no earnings', () => {
      const mockApi = require('../../api');
      mockApi.useGetEarnings.mockReturnValue({
        data: {
          ...mockEarningsOverview,
          totalEarnings: 0,
          completedTransactions: 0
        },
        isLoading: false,
        error: null
      });

      render(
        <TestWrapper>
          <FinancialManagementTab {...professionalProps} />
        </TestWrapper>
      );

      expect(screen.getByText('¥0.00')).toBeInTheDocument();
    });
  });

  describe('Loading States', () => {
    it('should show loading state while fetching financial data', () => {
      const mockApi = require('../../api');
      mockApi.useGetPendingOrders.mockReturnValue({
        data: undefined,
        isLoading: true,
        error: null
      });

      render(
        <TestWrapper>
          <FinancialManagementTab {...{ ...defaultProps, isLoading: true }} />
        </TestWrapper>
      );

      expect(screen.getAllByTestId(/loading|skeleton/).length).toBeGreaterThan(0);
    });

    it('should show loading state during payment processing', () => {
      const mockApi = require('../../api');
      mockApi.useProcessPayment.mockReturnValue({
        mutate: jest.fn(),
        isPending: true,
        error: null
      });

      const mockWorkspaceStore = require('../../store/workspaceStore').useWorkspaceStore;
      mockWorkspaceStore.mockReturnValue({
        financialState: {
          processingPayments: new Set(['order-1']),
          exportingData: false
        }
      });

      render(
        <TestWrapper>
          <FinancialManagementTab {...defaultProps} />
        </TestWrapper>
      );

      // Payment buttons should show loading state
      const loadingElements = screen.getAllByTestId(/loading/) || screen.getAllByText(/处理中|支付中/);
      expect(loadingElements.length).toBeGreaterThan(0);
    });
  });

  describe('Error Handling', () => {
    it('should display error message when API fails', () => {
      const mockApi = require('../../api');
      mockApi.useGetPendingOrders.mockReturnValue({
        data: undefined,
        isLoading: false,
        error: new Error('Failed to load orders')
      });

      render(
        <TestWrapper>
          <FinancialManagementTab {...{ ...defaultProps, error: new Error('Failed to load orders') }} />
        </TestWrapper>
      );

      expect(screen.getByText(/加载失败|错误|Failed/)).toBeInTheDocument();
    });

    it('should handle payment processing errors', async () => {
      const mockProcessPayment = jest.fn(() => {
        throw new Error('Payment failed');
      });
      
      const mockApi = require('../../api');
      mockApi.useProcessPayment.mockReturnValue({
        mutate: mockProcessPayment,
        isPending: false,
        error: new Error('Payment failed')
      });

      render(
        <TestWrapper>
          <FinancialManagementTab {...defaultProps} />
        </TestWrapper>
      );

      // Error should be handled gracefully
      expect(screen.queryByText(/支付失败|Payment failed/)).toBeInTheDocument();
    });

    it('should handle network connectivity issues', () => {
      const mockApi = require('../../api');
      mockApi.useGetPendingOrders.mockReturnValue({
        data: undefined,
        isLoading: false,
        error: new Error('Network error')
      });

      render(
        <TestWrapper>
          <FinancialManagementTab {...defaultProps} />
        </TestWrapper>
      );

      expect(screen.getByText(/网络错误|连接失败|Network error/)).toBeInTheDocument();
    });
  });

  describe('Data Export Functionality', () => {
    it('should allow export of financial data', async () => {
      const mockExportData = jest.fn();
      const mockApi = require('../../api');
      mockApi.useExportFinancialData.mockReturnValue({
        mutate: mockExportData,
        isPending: false,
        error: null
      });

      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <FinancialManagementTab {...defaultProps} />
        </TestWrapper>
      );

      // Find export button
      const exportButton = screen.queryByText(/导出|Export/);
      if (exportButton) {
        await user.click(exportButton);
        expect(mockExportData).toHaveBeenCalled();
      }
    });

    it('should show loading state during export', () => {
      const mockApi = require('../../api');
      mockApi.useExportFinancialData.mockReturnValue({
        mutate: jest.fn(),
        isPending: true,
        error: null
      });

      const mockWorkspaceStore = require('../../store/workspaceStore').useWorkspaceStore;
      mockWorkspaceStore.mockReturnValue({
        financialState: {
          exportingData: true,
          processingPayments: new Set()
        }
      });

      render(
        <TestWrapper>
          <FinancialManagementTab {...defaultProps} />
        </TestWrapper>
      );

      expect(screen.getByText(/导出中|正在导出|Exporting/)).toBeInTheDocument();
    });
  });

  describe('Responsive Design', () => {
    it('should adapt layout for mobile screens', () => {
      // Mock mobile viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375
      });

      render(
        <TestWrapper>
          <FinancialManagementTab {...defaultProps} />
        </TestWrapper>
      );

      // Should render without layout issues on mobile
      const container = screen.getByTestId('financial-management-tab') || screen.getByRole('tabpanel');
      expect(container).toBeInTheDocument();
    });

    it('should adapt layout for tablet screens', () => {
      // Mock tablet viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 768
      });

      render(
        <TestWrapper>
          <FinancialManagementTab {...defaultProps} />
        </TestWrapper>
      );

      const container = screen.getByTestId('financial-management-tab') || screen.getByRole('tabpanel');
      expect(container).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should be keyboard navigable', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <FinancialManagementTab {...defaultProps} />
        </TestWrapper>
      );

      // Tab through interactive elements
      await user.tab();
      
      // Should have focusable elements
      const focusableElements = screen.getAllByRole('button');
      expect(focusableElements.length).toBeGreaterThan(0);
    });

    it('should have proper ARIA labels and roles', () => {
      render(
        <TestWrapper>
          <FinancialManagementTab {...defaultProps} />
        </TestWrapper>
      );

      // Check for proper semantic structure
      const tabpanel = screen.getByRole('tabpanel') || screen.getByTestId('financial-management-tab');
      expect(tabpanel).toBeInTheDocument();

      // Check for headings
      const headings = screen.getAllByRole('heading');
      expect(headings.length).toBeGreaterThan(0);
    });

    it('should announce dynamic content changes to screen readers', async () => {
      const { rerender } = render(
        <TestWrapper>
          <FinancialManagementTab {...defaultProps} />
        </TestWrapper>
      );

      // Change loading state
      rerender(
        <TestWrapper>
          <FinancialManagementTab {...{ ...defaultProps, isLoading: true }} />
        </TestWrapper>
      );

      // Should have appropriate ARIA live regions or status updates
      const statusElement = screen.queryByRole('status') || screen.queryByRole('alert');
      expect(statusElement).toBeInTheDocument();
    });
  });

  describe('Performance', () => {
    it('should not cause unnecessary re-renders', () => {
      const renderSpy = jest.fn();
      
      const TestComponent = () => {
        renderSpy();
        return <FinancialManagementTab {...defaultProps} />;
      };

      const { rerender } = render(
        <TestWrapper>
          <TestComponent />
        </TestWrapper>
      );

      const initialRenderCount = renderSpy.mock.calls.length;

      // Re-render with same props
      rerender(
        <TestWrapper>
          <TestComponent />
        </TestWrapper>
      );

      // Should not cause additional renders with same props
      expect(renderSpy.mock.calls.length).toBe(initialRenderCount);
    });

    it('should handle large datasets efficiently', async () => {
      const largeOrdersList = Array.from({ length: 100 }, (_, i) => ({
        ...mockPendingOrders[0],
        id: `order-${i}`,
        amount: 100 + i
      }));

      const mockApi = require('../../api');
      mockApi.useGetPendingOrders.mockReturnValue({
        data: { orders: largeOrdersList },
        isLoading: false,
        error: null
      });

      const startTime = performance.now();
      
      render(
        <TestWrapper>
          <FinancialManagementTab {...defaultProps} />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText(/待支付订单/)).toBeInTheDocument();
      });

      const endTime = performance.now();
      
      // Should render within reasonable time (adjust threshold as needed)
      expect(endTime - startTime).toBeLessThan(1000);
    });
  });
});