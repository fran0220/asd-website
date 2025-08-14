import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { OrderCard } from '../OrderCard';
import type { PendingOrder } from '../../types';

const TestWrapper = ({ children }: { children: ReactNode }) => (
  <ChakraProvider>
    {children}
  </ChakraProvider>
);

const mockPendingOrder: PendingOrder = {
  id: 'order-1',
  courseId: 'course-1',
  parentId: 'parent-1',
  instructorId: 'instructor-1',
  organizationId: 'org-1',
  amount: 299,
  status: 'pending_payment',
  paymentDue: new Date('2024-12-31'),
  createdAt: new Date('2024-01-15'),
  updatedAt: new Date('2024-01-15'),
  course: {
    id: 'course-1',
    title: 'JavaScript 基础编程课程',
    duration: 40,
    instructor: {
      name: '张老师'
    }
  },
  parent: {
    id: 'parent-1',
    name: '李家长',
    email: 'parent@example.com'
  }
};

const mockExpiredOrder: PendingOrder = {
  ...mockPendingOrder,
  id: 'order-2',
  paymentDue: new Date('2023-12-31') // Past date
};

describe('OrderCard', () => {
  const mockOnPayment = jest.fn();
  const mockOnViewDetails = jest.fn();

  beforeEach(() => {
    mockOnPayment.mockClear();
    mockOnViewDetails.mockClear();
  });

  describe('Order Information Display', () => {
    it('should render order information correctly', () => {
      render(
        <TestWrapper>
          <OrderCard
            order={mockPendingOrder}
            userRole="parent"
            currentUserId="parent-1"
            onPayment={mockOnPayment}
            onViewDetails={mockOnViewDetails}
          />
        </TestWrapper>
      );

      expect(screen.getByText('JavaScript 基础编程课程')).toBeInTheDocument();
      expect(screen.getByText('讲师: 张老师')).toBeInTheDocument();
      expect(screen.getByText('¥299')).toBeInTheDocument();
      expect(screen.getByText(/到期: 2024-12-31/)).toBeInTheDocument();
      expect(screen.getByText('课程时长: 40小时')).toBeInTheDocument();
    });

    it('should display order status badge', () => {
      render(
        <TestWrapper>
          <OrderCard
            order={mockPendingOrder}
            userRole="parent"
            currentUserId="parent-1"
            onPayment={mockOnPayment}
            onViewDetails={mockOnViewDetails}
          />
        </TestWrapper>
      );

      // Should show status badge (depends on OrderStatusBadge implementation)
      const statusElement = screen.getByText((content, element) => {
        return element?.classList.contains('chakra-badge') || 
               content.includes('待支付') ||
               content.includes('pending');
      });
      expect(statusElement).toBeInTheDocument();
    });

    it('should format payment amount correctly', () => {
      const highAmountOrder = { ...mockPendingOrder, amount: 1299.99 };
      
      render(
        <TestWrapper>
          <OrderCard
            order={highAmountOrder}
            userRole="parent"
            currentUserId="parent-1"
            onPayment={mockOnPayment}
            onViewDetails={mockOnViewDetails}
          />
        </TestWrapper>
      );

      expect(screen.getByText('¥1299.99')).toBeInTheDocument();
    });
  });

  describe('Payment Actions', () => {
    it('should show payment button for parent users who own the order', () => {
      render(
        <TestWrapper>
          <OrderCard
            order={mockPendingOrder}
            userRole="parent"
            currentUserId="parent-1"
            onPayment={mockOnPayment}
            onViewDetails={mockOnViewDetails}
          />
        </TestWrapper>
      );

      const paymentButton = screen.getByText('立即支付');
      expect(paymentButton).toBeInTheDocument();
      expect(paymentButton).not.toBeDisabled();
    });

    it('should not show payment button for parent users who do not own the order', () => {
      render(
        <TestWrapper>
          <OrderCard
            order={mockPendingOrder}
            userRole="parent"
            currentUserId="other-parent"
            onPayment={mockOnPayment}
            onViewDetails={mockOnViewDetails}
          />
        </TestWrapper>
      );

      expect(screen.queryByText('立即支付')).not.toBeInTheDocument();
    });

    it('should not show payment button for professional users', () => {
      render(
        <TestWrapper>
          <OrderCard
            order={mockPendingOrder}
            userRole="professional"
            currentUserId="instructor-1"
            onPayment={mockOnPayment}
            onViewDetails={mockOnViewDetails}
          />
        </TestWrapper>
      );

      expect(screen.queryByText('立即支付')).not.toBeInTheDocument();
    });

    it('should show disabled payment button with expired text for expired orders', () => {
      render(
        <TestWrapper>
          <OrderCard
            order={mockExpiredOrder}
            userRole="parent"
            currentUserId="parent-1"
            onPayment={mockOnPayment}
            onViewDetails={mockOnViewDetails}
          />
        </TestWrapper>
      );

      const expiredButton = screen.getByText('已过期');
      expect(expiredButton).toBeInTheDocument();
      expect(expiredButton).toBeDisabled();
    });

    it('should call onPayment when payment button is clicked', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <OrderCard
            order={mockPendingOrder}
            userRole="parent"
            currentUserId="parent-1"
            onPayment={mockOnPayment}
            onViewDetails={mockOnViewDetails}
          />
        </TestWrapper>
      );

      const paymentButton = screen.getByText('立即支付');
      await user.click(paymentButton);

      expect(mockOnPayment).toHaveBeenCalledWith('order-1');
    });
  });

  describe('View Details Action', () => {
    it('should always show view details button', () => {
      render(
        <TestWrapper>
          <OrderCard
            order={mockPendingOrder}
            userRole="parent"
            currentUserId="parent-1"
            onPayment={mockOnPayment}
            onViewDetails={mockOnViewDetails}
          />
        </TestWrapper>
      );

      expect(screen.getByText('查看详情')).toBeInTheDocument();
    });

    it('should call onViewDetails when details button is clicked', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <OrderCard
            order={mockPendingOrder}
            userRole="parent"
            currentUserId="parent-1"
            onPayment={mockOnPayment}
            onViewDetails={mockOnViewDetails}
          />
        </TestWrapper>
      );

      const detailsButton = screen.getByText('查看详情');
      await user.click(detailsButton);

      expect(mockOnViewDetails).toHaveBeenCalledWith('order-1');
    });
  });

  describe('User Role Behavior', () => {
    it('should show different content for different user roles', () => {
      const { rerender } = render(
        <TestWrapper>
          <OrderCard
            order={mockPendingOrder}
            userRole="parent"
            currentUserId="parent-1"
            onPayment={mockOnPayment}
            onViewDetails={mockOnViewDetails}
          />
        </TestWrapper>
      );

      // Parent view should show payment button
      expect(screen.getByText('立即支付')).toBeInTheDocument();

      rerender(
        <TestWrapper>
          <OrderCard
            order={mockPendingOrder}
            userRole="professional"
            currentUserId="instructor-1"
            onPayment={mockOnPayment}
            onViewDetails={mockOnViewDetails}
          />
        </TestWrapper>
      );

      // Professional view should not show payment button
      expect(screen.queryByText('立即支付')).not.toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should be keyboard navigable', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <OrderCard
            order={mockPendingOrder}
            userRole="parent"
            currentUserId="parent-1"
            onPayment={mockOnPayment}
            onViewDetails={mockOnViewDetails}
          />
        </TestWrapper>
      );

      const paymentButton = screen.getByText('立即支付');
      const detailsButton = screen.getByText('查看详情');

      // Tab navigation
      await user.tab();
      expect(detailsButton).toHaveFocus();
      
      await user.tab();
      expect(paymentButton).toHaveFocus();

      // Enter key activation
      await user.keyboard('{Enter}');
      expect(mockOnPayment).toHaveBeenCalledWith('order-1');
    });

    it('should have proper ARIA attributes', () => {
      render(
        <TestWrapper>
          <OrderCard
            order={mockPendingOrder}
            userRole="parent"
            currentUserId="parent-1"
            onPayment={mockOnPayment}
            onViewDetails={mockOnViewDetails}
          />
        </TestWrapper>
      );

      const card = screen.getByRole('article') || screen.getByTestId('order-card');
      expect(card).toBeInTheDocument();
      
      const buttons = screen.getAllByRole('button');
      expect(buttons.length).toBeGreaterThan(0);
      buttons.forEach(button => {
        expect(button).toHaveAttribute('type', 'button');
      });
    });
  });

  describe('Edge Cases', () => {
    it('should handle missing course instructor', () => {
      const orderWithMissingInstructor = {
        ...mockPendingOrder,
        course: {
          ...mockPendingOrder.course,
          instructor: { name: '' }
        }
      };

      render(
        <TestWrapper>
          <OrderCard
            order={orderWithMissingInstructor}
            userRole="parent"
            currentUserId="parent-1"
            onPayment={mockOnPayment}
            onViewDetails={mockOnViewDetails}
          />
        </TestWrapper>
      );

      expect(screen.getByText('讲师:')).toBeInTheDocument();
    });

    it('should handle zero amount', () => {
      const freeOrder = { ...mockPendingOrder, amount: 0 };
      
      render(
        <TestWrapper>
          <OrderCard
            order={freeOrder}
            userRole="parent"
            currentUserId="parent-1"
            onPayment={mockOnPayment}
            onViewDetails={mockOnViewDetails}
          />
        </TestWrapper>
      );

      expect(screen.getByText('¥0')).toBeInTheDocument();
    });

    it('should handle very long course titles', () => {
      const longTitleOrder = {
        ...mockPendingOrder,
        course: {
          ...mockPendingOrder.course,
          title: '这是一个非常非常长的课程标题用来测试文本截断功能是否正常工作以及布局是否会被破坏'
        }
      };

      render(
        <TestWrapper>
          <OrderCard
            order={longTitleOrder}
            userRole="parent"
            currentUserId="parent-1"
            onPayment={mockOnPayment}
            onViewDetails={mockOnViewDetails}
          />
        </TestWrapper>
      );

      const titleElement = screen.getByText(/这是一个非常非常长的课程标题/);
      expect(titleElement).toBeInTheDocument();
    });
  });

  describe('Date Handling', () => {
    it('should format payment due date correctly', () => {
      render(
        <TestWrapper>
          <OrderCard
            order={mockPendingOrder}
            userRole="parent"
            currentUserId="parent-1"
            onPayment={mockOnPayment}
            onViewDetails={mockOnViewDetails}
          />
        </TestWrapper>
      );

      expect(screen.getByText(/到期: 2024-12-31/)).toBeInTheDocument();
    });

    it('should correctly identify expired orders', () => {
      render(
        <TestWrapper>
          <OrderCard
            order={mockExpiredOrder}
            userRole="parent"
            currentUserId="parent-1"
            onPayment={mockOnPayment}
            onViewDetails={mockOnViewDetails}
          />
        </TestWrapper>
      );

      expect(screen.getByText('已过期')).toBeInTheDocument();
    });
  });
});