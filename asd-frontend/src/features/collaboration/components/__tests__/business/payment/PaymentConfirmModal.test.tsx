import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { PaymentConfirmModal } from '../PaymentConfirmModal';
import type { PendingOrder } from '../../types';

// Mock the payment hook
jest.mock('../../api', () => ({
  useProcessPayment: jest.fn(() => ({
    mutate: jest.fn(),
    isPending: false,
    error: null
  }))
}));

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

const mockOrder: PendingOrder = {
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
    title: 'React 高级开发课程',
    duration: 60,
    instructor: {
      name: '王老师'
    }
  },
  parent: {
    id: 'parent-1',
    name: '张家长',
    email: 'parent@example.com'
  }
};

describe('PaymentConfirmModal', () => {
  const mockOnClose = jest.fn();
  const mockOnConfirmPayment = jest.fn();

  beforeEach(() => {
    mockOnClose.mockClear();
    mockOnConfirmPayment.mockClear();
  });

  describe('Modal Display', () => {
    it('should render when isOpen is true', () => {
      render(
        <TestWrapper>
          <PaymentConfirmModal
            isOpen={true}
            onClose={mockOnClose}
            order={mockOrder}
            onConfirmPayment={mockOnConfirmPayment}
          />
        </TestWrapper>
      );

      expect(screen.getByText('支付确认')).toBeInTheDocument();
      expect(screen.getByText('React 高级开发课程')).toBeInTheDocument();
      expect(screen.getByText('讲师: 王老师')).toBeInTheDocument();
      expect(screen.getByText('¥299.99')).toBeInTheDocument();
    });

    it('should not render when isOpen is false', () => {
      render(
        <TestWrapper>
          <PaymentConfirmModal
            isOpen={false}
            onClose={mockOnClose}
            order={mockOrder}
            onConfirmPayment={mockOnConfirmPayment}
          />
        </TestWrapper>
      );

      expect(screen.queryByText('支付确认')).not.toBeInTheDocument();
    });
  });

  describe('Payment Method Selection', () => {
    it('should show all payment method options', () => {
      render(
        <TestWrapper>
          <PaymentConfirmModal
            isOpen={true}
            onClose={mockOnClose}
            order={mockOrder}
            onConfirmPayment={mockOnConfirmPayment}
          />
        </TestWrapper>
      );

      expect(screen.getByText('微信支付')).toBeInTheDocument();
      expect(screen.getByText('支付宝')).toBeInTheDocument();
      expect(screen.getByText('银行卡支付')).toBeInTheDocument();
    });

    it('should default to WeChat payment', () => {
      render(
        <TestWrapper>
          <PaymentConfirmModal
            isOpen={true}
            onClose={mockOnClose}
            order={mockOrder}
            onConfirmPayment={mockOnConfirmPayment}
          />
        </TestWrapper>
      );

      const wechatRadio = screen.getByRole('radio', { name: /微信支付/i });
      expect(wechatRadio).toBeChecked();
    });

    it('should allow changing payment method', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <PaymentConfirmModal
            isOpen={true}
            onClose={mockOnClose}
            order={mockOrder}
            onConfirmPayment={mockOnConfirmPayment}
          />
        </TestWrapper>
      );

      const alipayRadio = screen.getByRole('radio', { name: /支付宝/i });
      await user.click(alipayRadio);

      expect(alipayRadio).toBeChecked();
      
      const wechatRadio = screen.getByRole('radio', { name: /微信支付/i });
      expect(wechatRadio).not.toBeChecked();
    });
  });

  describe('Payment Information Display', () => {
    it('should display order details correctly', () => {
      render(
        <TestWrapper>
          <PaymentConfirmModal
            isOpen={true}
            onClose={mockOnClose}
            order={mockOrder}
            onConfirmPayment={mockOnConfirmPayment}
          />
        </TestWrapper>
      );

      expect(screen.getByText('React 高级开发课程')).toBeInTheDocument();
      expect(screen.getByText('讲师: 王老师')).toBeInTheDocument();
      expect(screen.getByText(/支付金额:/)).toBeInTheDocument();
      expect(screen.getByText('¥299.99')).toBeInTheDocument();
    });

    it('should show payment tips alert', () => {
      render(
        <TestWrapper>
          <PaymentConfirmModal
            isOpen={true}
            onClose={mockOnClose}
            order={mockOrder}
            onConfirmPayment={mockOnConfirmPayment}
          />
        </TestWrapper>
      );

      expect(screen.getByText('支付提示')).toBeInTheDocument();
      expect(screen.getByText(/支付完成后，您将可以开始与讲师的课程学习/)).toBeInTheDocument();
    });
  });

  describe('Payment Confirmation', () => {
    it('should call payment process when confirm button is clicked', async () => {
      const mockMutate = jest.fn();
      const mockUseProcessPayment = require('../../api').useProcessPayment;
      mockUseProcessPayment.mockReturnValue({
        mutate: mockMutate,
        isPending: false,
        error: null
      });

      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <PaymentConfirmModal
            isOpen={true}
            onClose={mockOnClose}
            order={mockOrder}
            onConfirmPayment={mockOnConfirmPayment}
          />
        </TestWrapper>
      );

      const confirmButton = screen.getByText('确认支付');
      await user.click(confirmButton);

      expect(mockMutate).toHaveBeenCalledWith({
        orderId: 'order-1',
        paymentMethod: 'wechat',
        amount: 299.99,
        organizationId: 'org-1'
      }, expect.any(Object));
    });

    it('should show loading state during payment processing', () => {
      const mockUseProcessPayment = require('../../api').useProcessPayment;
      mockUseProcessPayment.mockReturnValue({
        mutate: jest.fn(),
        isPending: true,
        error: null
      });

      render(
        <TestWrapper>
          <PaymentConfirmModal
            isOpen={true}
            onClose={mockOnClose}
            order={mockOrder}
            onConfirmPayment={mockOnConfirmPayment}
          />
        </TestWrapper>
      );

      const confirmButton = screen.getByText('确认支付');
      expect(confirmButton).toBeDisabled();
    });

    it('should use selected payment method in payment request', async () => {
      const mockMutate = jest.fn();
      const mockUseProcessPayment = require('../../api').useProcessPayment;
      mockUseProcessPayment.mockReturnValue({
        mutate: mockMutate,
        isPending: false,
        error: null
      });

      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <PaymentConfirmModal
            isOpen={true}
            onClose={mockOnClose}
            order={mockOrder}
            onConfirmPayment={mockOnConfirmPayment}
          />
        </TestWrapper>
      );

      // Select Alipay
      const alipayRadio = screen.getByRole('radio', { name: /支付宝/i });
      await user.click(alipayRadio);

      const confirmButton = screen.getByText('确认支付');
      await user.click(confirmButton);

      expect(mockMutate).toHaveBeenCalledWith({
        orderId: 'order-1',
        paymentMethod: 'alipay',
        amount: 299.99,
        organizationId: 'org-1'
      }, expect.any(Object));
    });
  });

  describe('Modal Actions', () => {
    it('should close modal when cancel button is clicked', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <PaymentConfirmModal
            isOpen={true}
            onClose={mockOnClose}
            order={mockOrder}
            onConfirmPayment={mockOnConfirmPayment}
          />
        </TestWrapper>
      );

      const cancelButton = screen.getByText('取消');
      await user.click(cancelButton);

      expect(mockOnClose).toHaveBeenCalled();
    });

    it('should close modal when overlay is clicked', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <PaymentConfirmModal
            isOpen={true}
            onClose={mockOnClose}
            order={mockOrder}
            onConfirmPayment={mockOnConfirmPayment}
          />
        </TestWrapper>
      );

      // Click on overlay (outside modal content)
      const overlay = screen.getByRole('presentation');
      await user.click(overlay);

      expect(mockOnClose).toHaveBeenCalled();
    });

    it('should close modal on escape key', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <PaymentConfirmModal
            isOpen={true}
            onClose={mockOnClose}
            order={mockOrder}
            onConfirmPayment={mockOnConfirmPayment}
          />
        </TestWrapper>
      );

      await user.keyboard('{Escape}');

      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  describe('Payment Success Handling', () => {
    it('should call onConfirmPayment and close modal on successful payment', async () => {
      const mockMutate = jest.fn((data, options) => {
        options.onSuccess();
      });
      
      const mockUseProcessPayment = require('../../api').useProcessPayment;
      mockUseProcessPayment.mockReturnValue({
        mutate: mockMutate,
        isPending: false,
        error: null
      });

      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <PaymentConfirmModal
            isOpen={true}
            onClose={mockOnClose}
            order={mockOrder}
            onConfirmPayment={mockOnConfirmPayment}
          />
        </TestWrapper>
      );

      const confirmButton = screen.getByText('确认支付');
      await user.click(confirmButton);

      await waitFor(() => {
        expect(mockOnConfirmPayment).toHaveBeenCalledWith('order-1', 'wechat');
        expect(mockOnClose).toHaveBeenCalled();
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle payment errors gracefully', async () => {
      const mockMutate = jest.fn((data, options) => {
        options.onError(new Error('Payment failed'));
      });
      
      const mockUseProcessPayment = require('../../api').useProcessPayment;
      mockUseProcessPayment.mockReturnValue({
        mutate: mockMutate,
        isPending: false,
        error: new Error('Payment failed')
      });

      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <PaymentConfirmModal
            isOpen={true}
            onClose={mockOnClose}
            order={mockOrder}
            onConfirmPayment={mockOnConfirmPayment}
          />
        </TestWrapper>
      );

      const confirmButton = screen.getByText('确认支付');
      await user.click(confirmButton);

      // Modal should remain open on error
      expect(mockOnClose).not.toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('should have proper modal focus management', () => {
      render(
        <TestWrapper>
          <PaymentConfirmModal
            isOpen={true}
            onClose={mockOnClose}
            order={mockOrder}
            onConfirmPayment={mockOnConfirmPayment}
          />
        </TestWrapper>
      );

      // Modal should trap focus
      const modal = screen.getByRole('dialog');
      expect(modal).toBeInTheDocument();
      expect(modal).toHaveAttribute('aria-modal', 'true');
    });

    it('should have proper ARIA labels', () => {
      render(
        <TestWrapper>
          <PaymentConfirmModal
            isOpen={true}
            onClose={mockOnClose}
            order={mockOrder}
            onConfirmPayment={mockOnConfirmPayment}
          />
        </TestWrapper>
      );

      expect(screen.getByRole('dialog')).toHaveAttribute('aria-labelledby');
      expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-labelledby');
    });

    it('should be keyboard navigable', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <PaymentConfirmModal
            isOpen={true}
            onClose={mockOnClose}
            order={mockOrder}
            onConfirmPayment={mockOnConfirmPayment}
          />
        </TestWrapper>
      );

      // Tab through interactive elements
      await user.tab(); // First radio
      await user.tab(); // Second radio
      await user.tab(); // Third radio
      await user.tab(); // Cancel button
      await user.tab(); // Confirm button

      const confirmButton = screen.getByText('确认支付');
      expect(confirmButton).toHaveFocus();
    });
  });

  describe('Edge Cases', () => {
    it('should handle very large payment amounts', () => {
      const expensiveOrder = {
        ...mockOrder,
        amount: 999999.99
      };

      render(
        <TestWrapper>
          <PaymentConfirmModal
            isOpen={true}
            onClose={mockOnClose}
            order={expensiveOrder}
            onConfirmPayment={mockOnConfirmPayment}
          />
        </TestWrapper>
      );

      expect(screen.getByText('¥999,999.99')).toBeInTheDocument();
    });

    it('should handle missing course instructor name', () => {
      const orderWithoutInstructor = {
        ...mockOrder,
        course: {
          ...mockOrder.course,
          instructor: { name: '' }
        }
      };

      render(
        <TestWrapper>
          <PaymentConfirmModal
            isOpen={true}
            onClose={mockOnClose}
            order={orderWithoutInstructor}
            onConfirmPayment={mockOnConfirmPayment}
          />
        </TestWrapper>
      );

      expect(screen.getByText('讲师:')).toBeInTheDocument();
    });

    it('should handle very long course titles', () => {
      const longTitleOrder = {
        ...mockOrder,
        course: {
          ...mockOrder.course,
          title: '这是一个非常非常长的课程标题用来测试支付确认弹窗中的文本显示是否正常以及布局是否会被破坏'
        }
      };

      render(
        <TestWrapper>
          <PaymentConfirmModal
            isOpen={true}
            onClose={mockOnClose}
            order={longTitleOrder}
            onConfirmPayment={mockOnConfirmPayment}
          />
        </TestWrapper>
      );

      expect(screen.getByText(/这是一个非常非常长的课程标题/)).toBeInTheDocument();
    });
  });
});