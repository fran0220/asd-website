import { act, renderHook } from '@testing-library/react';
import { useWorkspaceStore } from '../workspaceStore';
import type { FinancialState, EarningsFilter } from '../../types';

describe('Workspace Store - Financial Management', () => {
  beforeEach(() => {
    // Reset store state before each test
    useWorkspaceStore.getState().resetFinancialState();
  });

  describe('Financial State Initialization', () => {
    it('should initialize with default financial state', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      
      expect(result.current.financialState).toEqual({
        currentView: 'payments',
        selectedOrder: null,
        paymentFilter: {},
        earningsFilter: {},
        paymentModalOpen: null,
        paymentMethod: null,
        earningsDetailModalOpen: null,
        processingPayments: new Set(),
        exportingData: false
      });
    });
  });

  describe('View Management', () => {
    it('should set current financial view', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      
      act(() => {
        result.current.setFinancialView('earnings');
      });

      expect(result.current.financialState.currentView).toBe('earnings');
      
      act(() => {
        result.current.setFinancialView('overview');
      });

      expect(result.current.financialState.currentView).toBe('overview');
    });

    it('should select and deselect orders', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      
      act(() => {
        result.current.setSelectedOrder('order-1');
      });

      expect(result.current.financialState.selectedOrder).toBe('order-1');
      
      act(() => {
        result.current.setSelectedOrder(null);
      });

      expect(result.current.financialState.selectedOrder).toBeNull();
    });
  });

  describe('Payment Filter Management', () => {
    it('should set payment filter status', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      
      act(() => {
        result.current.setPaymentFilter({
          status: 'pending_payment'
        });
      });

      expect(result.current.financialState.paymentFilter.status).toBe('pending_payment');
    });

    it('should set payment filter date range', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      const dateRange = {
        start: new Date('2024-01-01'),
        end: new Date('2024-12-31')
      };
      
      act(() => {
        result.current.setPaymentFilter({
          dateRange
        });
      });

      expect(result.current.financialState.paymentFilter.dateRange).toEqual(dateRange);
    });

    it('should set payment filter course ID', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      
      act(() => {
        result.current.setPaymentFilter({
          courseId: 'course-1'
        });
      });

      expect(result.current.financialState.paymentFilter.courseId).toBe('course-1');
    });

    it('should merge payment filter updates', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      
      act(() => {
        result.current.setPaymentFilter({
          status: 'pending_payment'
        });
      });

      act(() => {
        result.current.setPaymentFilter({
          courseId: 'course-1'
        });
      });

      expect(result.current.financialState.paymentFilter).toEqual({
        status: 'pending_payment',
        courseId: 'course-1'
      });
    });

    it('should clear payment filter', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      
      act(() => {
        result.current.setPaymentFilter({
          status: 'pending_payment',
          courseId: 'course-1'
        });
      });

      act(() => {
        result.current.clearPaymentFilter();
      });

      expect(result.current.financialState.paymentFilter).toEqual({});
    });
  });

  describe('Earnings Filter Management', () => {
    it('should set earnings filter', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      const filter: EarningsFilter = {
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31'),
        status: 'paid',
        courseId: 'course-1'
      };
      
      act(() => {
        result.current.setEarningsFilter(filter);
      });

      expect(result.current.financialState.earningsFilter).toEqual(filter);
    });

    it('should merge earnings filter updates', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      
      act(() => {
        result.current.setEarningsFilter({
          status: 'pending'
        });
      });

      act(() => {
        result.current.setEarningsFilter({
          courseId: 'course-2'
        });
      });

      expect(result.current.financialState.earningsFilter).toEqual({
        status: 'pending',
        courseId: 'course-2'
      });
    });

    it('should clear earnings filter', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      
      act(() => {
        result.current.setEarningsFilter({
          status: 'paid',
          courseId: 'course-1'
        });
      });

      act(() => {
        result.current.clearEarningsFilter();
      });

      expect(result.current.financialState.earningsFilter).toEqual({});
    });
  });

  describe('Payment Modal Management', () => {
    it('should open and close payment modal', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      
      act(() => {
        result.current.openPaymentModal('order-1');
      });

      expect(result.current.financialState.paymentModalOpen).toBe('order-1');
      
      act(() => {
        result.current.closePaymentModal();
      });

      expect(result.current.financialState.paymentModalOpen).toBeNull();
    });

    it('should set payment method', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      
      act(() => {
        result.current.setPaymentMethod('wechat');
      });

      expect(result.current.financialState.paymentMethod).toBe('wechat');
      
      act(() => {
        result.current.setPaymentMethod('alipay');
      });

      expect(result.current.financialState.paymentMethod).toBe('alipay');
      
      act(() => {
        result.current.setPaymentMethod(null);
      });

      expect(result.current.financialState.paymentMethod).toBeNull();
    });
  });

  describe('Earnings Detail Modal Management', () => {
    it('should open and close earnings detail modal', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      
      act(() => {
        result.current.openEarningsDetailModal('earning-1');
      });

      expect(result.current.financialState.earningsDetailModalOpen).toBe('earning-1');
      
      act(() => {
        result.current.closeEarningsDetailModal();
      });

      expect(result.current.financialState.earningsDetailModalOpen).toBeNull();
    });
  });

  describe('Payment Processing State Management', () => {
    it('should add payment to processing set', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      
      act(() => {
        result.current.startPaymentProcessing('order-1');
      });

      expect(result.current.financialState.processingPayments.has('order-1')).toBe(true);
    });

    it('should remove payment from processing set', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      
      act(() => {
        result.current.startPaymentProcessing('order-1');
      });

      act(() => {
        result.current.endPaymentProcessing('order-1');
      });

      expect(result.current.financialState.processingPayments.has('order-1')).toBe(false);
    });

    it('should handle multiple processing payments', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      
      act(() => {
        result.current.startPaymentProcessing('order-1');
        result.current.startPaymentProcessing('order-2');
      });

      expect(result.current.financialState.processingPayments.size).toBe(2);
      expect(result.current.financialState.processingPayments.has('order-1')).toBe(true);
      expect(result.current.financialState.processingPayments.has('order-2')).toBe(true);
    });

    it('should check if payment is processing', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      
      act(() => {
        result.current.startPaymentProcessing('order-1');
      });

      expect(result.current.isPaymentProcessing('order-1')).toBe(true);
      expect(result.current.isPaymentProcessing('order-2')).toBe(false);
    });
  });

  describe('Data Export State Management', () => {
    it('should set and unset data export loading state', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      
      act(() => {
        result.current.setExportingData(true);
      });

      expect(result.current.financialState.exportingData).toBe(true);
      
      act(() => {
        result.current.setExportingData(false);
      });

      expect(result.current.financialState.exportingData).toBe(false);
    });
  });

  describe('Financial State Reset', () => {
    it('should reset financial state to defaults', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      
      // Set up some state first
      act(() => {
        result.current.setFinancialView('earnings');
        result.current.setSelectedOrder('order-1');
        result.current.setPaymentFilter({ status: 'paid' });
        result.current.setEarningsFilter({ status: 'pending' });
        result.current.openPaymentModal('order-2');
        result.current.setPaymentMethod('alipay');
        result.current.startPaymentProcessing('order-3');
        result.current.setExportingData(true);
      });

      // Reset state
      act(() => {
        result.current.resetFinancialState();
      });

      expect(result.current.financialState).toEqual({
        currentView: 'payments',
        selectedOrder: null,
        paymentFilter: {},
        earningsFilter: {},
        paymentModalOpen: null,
        paymentMethod: null,
        earningsDetailModalOpen: null,
        processingPayments: new Set(),
        exportingData: false
      });
    });
  });

  describe('Computed Financial State Selectors', () => {
    it('should compute has active filters correctly', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      
      expect(result.current.hasActivePaymentFilters()).toBe(false);
      expect(result.current.hasActiveEarningsFilters()).toBe(false);
      
      act(() => {
        result.current.setPaymentFilter({ status: 'pending_payment' });
      });

      expect(result.current.hasActivePaymentFilters()).toBe(true);
      
      act(() => {
        result.current.setEarningsFilter({ status: 'paid' });
      });

      expect(result.current.hasActiveEarningsFilters()).toBe(true);
    });

    it('should compute processing count correctly', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      
      expect(result.current.getProcessingPaymentCount()).toBe(0);
      
      act(() => {
        result.current.startPaymentProcessing('order-1');
        result.current.startPaymentProcessing('order-2');
      });

      expect(result.current.getProcessingPaymentCount()).toBe(2);
    });

    it('should get all processing payment IDs', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      
      act(() => {
        result.current.startPaymentProcessing('order-1');
        result.current.startPaymentProcessing('order-2');
      });

      const processingIds = result.current.getProcessingPaymentIds();
      expect(processingIds).toEqual(['order-1', 'order-2']);
    });
  });

  describe('Financial State Persistence', () => {
    it('should maintain state across multiple renders', () => {
      const { result, rerender } = renderHook(() => useWorkspaceStore());
      
      act(() => {
        result.current.setFinancialView('earnings');
        result.current.setSelectedOrder('order-1');
      });

      rerender();

      expect(result.current.financialState.currentView).toBe('earnings');
      expect(result.current.financialState.selectedOrder).toBe('order-1');
    });
  });

  describe('Financial State Side Effects', () => {
    it('should clear related modals when changing views', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      
      act(() => {
        result.current.openPaymentModal('order-1');
        result.current.openEarningsDetailModal('earning-1');
      });

      act(() => {
        result.current.setFinancialView('earnings');
      });

      // Payment modal should be cleared when switching to earnings view
      expect(result.current.financialState.paymentModalOpen).toBeNull();
      // Earnings modal should remain for earnings view
      expect(result.current.financialState.earningsDetailModalOpen).toBe('earning-1');
    });

    it('should clear payment method when closing payment modal', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      
      act(() => {
        result.current.openPaymentModal('order-1');
        result.current.setPaymentMethod('wechat');
      });

      act(() => {
        result.current.closePaymentModal();
      });

      expect(result.current.financialState.paymentMethod).toBeNull();
    });
  });

  describe('Financial State Error Handling', () => {
    it('should handle invalid payment method gracefully', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      
      act(() => {
        // @ts-expect-error Testing invalid input
        result.current.setPaymentMethod('invalid-method');
      });

      // Should either reject invalid method or handle gracefully
      const paymentMethod = result.current.financialState.paymentMethod;
      expect(['wechat', 'alipay', 'card', null].includes(paymentMethod)).toBe(true);
    });

    it('should handle invalid view names gracefully', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      
      act(() => {
        // @ts-expect-error Testing invalid input
        result.current.setFinancialView('invalid-view');
      });

      // Should either reject invalid view or handle gracefully
      const currentView = result.current.financialState.currentView;
      expect(['payments', 'earnings', 'overview'].includes(currentView)).toBe(true);
    });
  });

  describe('Financial State Memory Management', () => {
    it('should not cause memory leaks with Set operations', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      
      // Add and remove many payments to test Set memory management
      const orderIds = Array.from({ length: 100 }, (_, i) => `order-${i}`);
      
      act(() => {
        orderIds.forEach(id => result.current.startPaymentProcessing(id));
      });

      expect(result.current.financialState.processingPayments.size).toBe(100);
      
      act(() => {
        orderIds.forEach(id => result.current.endPaymentProcessing(id));
      });

      expect(result.current.financialState.processingPayments.size).toBe(0);
    });

    it('should handle rapid state changes without issues', () => {
      const { result } = renderHook(() => useWorkspaceStore());
      
      act(() => {
        for (let i = 0; i < 10; i++) {
          result.current.setFinancialView(i % 2 === 0 ? 'payments' : 'earnings');
          result.current.setSelectedOrder(i % 3 === 0 ? null : `order-${i}`);
          result.current.startPaymentProcessing(`order-${i}`);
          result.current.endPaymentProcessing(`order-${i}`);
        }
      });

      // Should end in a valid state
      expect(['payments', 'earnings', 'overview'].includes(result.current.financialState.currentView)).toBe(true);
      expect(result.current.financialState.processingPayments.size).toBe(0);
    });
  });
});