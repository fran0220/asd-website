import { render, screen } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { IncomeStatsCard } from '../IncomeStatsCard';
import type { EarningsOverview } from '../../types';

const TestWrapper = ({ children }: { children: ReactNode }) => (
  <ChakraProvider>
    {children}
  </ChakraProvider>
);

const mockEarningsOverview: EarningsOverview = {
  organizationId: 'org-1',
  totalEarnings: 12599.50,
  thisMonthEarnings: 3200.00,
  pendingEarnings: 850.00,
  completedTransactions: 25,
  averageTransactionAmount: 503.98,
  period: {
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-12-31')
  }
};

const mockEmptyEarnings: EarningsOverview = {
  organizationId: 'org-1',
  totalEarnings: 0,
  thisMonthEarnings: 0,
  pendingEarnings: 0,
  completedTransactions: 0,
  averageTransactionAmount: 0,
  period: {
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-12-31')
  }
};

describe('IncomeStatsCard', () => {
  describe('Basic Information Display', () => {
    it('should render all earnings statistics correctly', () => {
      render(
        <TestWrapper>
          <IncomeStatsCard 
            earningsData={mockEarningsOverview}
            isLoading={false}
          />
        </TestWrapper>
      );

      // Check for formatted monetary values
      expect(screen.getByText('¥12,599.50')).toBeInTheDocument();
      expect(screen.getByText('¥3,200.00')).toBeInTheDocument();
      expect(screen.getByText('¥850.00')).toBeInTheDocument();

      // Check for transaction counts
      expect(screen.getByText('25')).toBeInTheDocument();

      // Check for average amount
      expect(screen.getByText('¥503.98')).toBeInTheDocument();
    });

    it('should display appropriate labels', () => {
      render(
        <TestWrapper>
          <IncomeStatsCard 
            earningsData={mockEarningsOverview}
            isLoading={false}
          />
        </TestWrapper>
      );

      expect(screen.getByText('总收入')).toBeInTheDocument();
      expect(screen.getByText('本月收入')).toBeInTheDocument();
      expect(screen.getByText('待结算')).toBeInTheDocument();
      expect(screen.getByText('完成交易')).toBeInTheDocument();
      expect(screen.getByText('平均金额')).toBeInTheDocument();
    });

    it('should handle zero values correctly', () => {
      render(
        <TestWrapper>
          <IncomeStatsCard 
            earningsData={mockEmptyEarnings}
            isLoading={false}
          />
        </TestWrapper>
      );

      expect(screen.getByText('¥0.00')).toBeInTheDocument();
      expect(screen.getByText('0')).toBeInTheDocument();
    });
  });

  describe('Loading State', () => {
    it('should show loading skeletons when isLoading is true', () => {
      render(
        <TestWrapper>
          <IncomeStatsCard 
            earningsData={undefined}
            isLoading={true}
          />
        </TestWrapper>
      );

      // Should show skeleton loaders
      const skeletons = screen.getAllByTestId(/skeleton|loading/i);
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('should hide actual data when loading', () => {
      render(
        <TestWrapper>
          <IncomeStatsCard 
            earningsData={mockEarningsOverview}
            isLoading={true}
          />
        </TestWrapper>
      );

      // Actual values should not be visible during loading
      expect(screen.queryByText('¥12,599.50')).not.toBeInTheDocument();
    });
  });

  describe('Growth Indicators', () => {
    it('should show positive growth indicator for increased earnings', () => {
      const growthData = {
        ...mockEarningsOverview,
        growthRate: 15.5
      };

      render(
        <TestWrapper>
          <IncomeStatsCard 
            earningsData={growthData}
            isLoading={false}
            showGrowth={true}
          />
        </TestWrapper>
      );

      // Should show positive growth
      expect(screen.getByText(/\+15\.5%/)).toBeInTheDocument();
    });

    it('should show negative growth indicator for decreased earnings', () => {
      const declineData = {
        ...mockEarningsOverview,
        growthRate: -8.2
      };

      render(
        <TestWrapper>
          <IncomeStatsCard 
            earningsData={declineData}
            isLoading={false}
            showGrowth={true}
          />
        </TestWrapper>
      );

      // Should show negative growth
      expect(screen.getByText(/-8\.2%/)).toBeInTheDocument();
    });

    it('should not show growth when showGrowth is false', () => {
      const growthData = {
        ...mockEarningsOverview,
        growthRate: 15.5
      };

      render(
        <TestWrapper>
          <IncomeStatsCard 
            earningsData={growthData}
            isLoading={false}
            showGrowth={false}
          />
        </TestWrapper>
      );

      expect(screen.queryByText(/15\.5%/)).not.toBeInTheDocument();
    });
  });

  describe('Currency Formatting', () => {
    it('should format large numbers with commas', () => {
      const largeEarnings = {
        ...mockEarningsOverview,
        totalEarnings: 123456.78
      };

      render(
        <TestWrapper>
          <IncomeStatsCard 
            earningsData={largeEarnings}
            isLoading={false}
          />
        </TestWrapper>
      );

      expect(screen.getByText('¥123,456.78')).toBeInTheDocument();
    });

    it('should handle decimal places correctly', () => {
      const preciseEarnings = {
        ...mockEarningsOverview,
        totalEarnings: 100.001
      };

      render(
        <TestWrapper>
          <IncomeStatsCard 
            earningsData={preciseEarnings}
            isLoading={false}
          />
        </TestWrapper>
      );

      // Should round to 2 decimal places
      expect(screen.getByText('¥100.00')).toBeInTheDocument();
    });

    it('should format whole numbers correctly', () => {
      const wholeEarnings = {
        ...mockEarningsOverview,
        totalEarnings: 1000
      };

      render(
        <TestWrapper>
          <IncomeStatsCard 
            earningsData={wholeEarnings}
            isLoading={false}
          />
        </TestWrapper>
      );

      expect(screen.getByText('¥1,000.00')).toBeInTheDocument();
    });
  });

  describe('Period Information', () => {
    it('should show period information when provided', () => {
      render(
        <TestWrapper>
          <IncomeStatsCard 
            earningsData={mockEarningsOverview}
            isLoading={false}
            showPeriod={true}
          />
        </TestWrapper>
      );

      expect(screen.getByText(/2024年统计/)).toBeInTheDocument();
    });

    it('should not show period when showPeriod is false', () => {
      render(
        <TestWrapper>
          <IncomeStatsCard 
            earningsData={mockEarningsOverview}
            isLoading={false}
            showPeriod={false}
          />
        </TestWrapper>
      );

      expect(screen.queryByText(/2024年统计/)).not.toBeInTheDocument();
    });
  });

  describe('Interactive Features', () => {
    it('should call onClick when card is clicked', () => {
      const mockOnClick = jest.fn();

      render(
        <TestWrapper>
          <IncomeStatsCard 
            earningsData={mockEarningsOverview}
            isLoading={false}
            onClick={mockOnClick}
          />
        </TestWrapper>
      );

      const card = screen.getByRole('button') || screen.getByTestId('income-stats-card');
      card.click();

      expect(mockOnClick).toHaveBeenCalled();
    });

    it('should not be clickable when no onClick provided', () => {
      render(
        <TestWrapper>
          <IncomeStatsCard 
            earningsData={mockEarningsOverview}
            isLoading={false}
          />
        </TestWrapper>
      );

      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    it('should handle undefined earnings data gracefully', () => {
      render(
        <TestWrapper>
          <IncomeStatsCard 
            earningsData={undefined}
            isLoading={false}
          />
        </TestWrapper>
      );

      // Should show empty state or placeholder values
      expect(screen.getByText(/暂无数据/i) || screen.getByText('¥0.00')).toBeInTheDocument();
    });

    it('should handle null earnings data gracefully', () => {
      render(
        <TestWrapper>
          <IncomeStatsCard 
            earningsData={null}
            isLoading={false}
          />
        </TestWrapper>
      );

      expect(screen.getByText(/暂无数据/i) || screen.getByText('¥0.00')).toBeInTheDocument();
    });
  });

  describe('Responsive Design', () => {
    it('should render correctly on different screen sizes', () => {
      // Mock window.matchMedia for responsive testing
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 768,
      });

      render(
        <TestWrapper>
          <IncomeStatsCard 
            earningsData={mockEarningsOverview}
            isLoading={false}
          />
        </TestWrapper>
      );

      const card = screen.getByTestId('income-stats-card') || screen.getByRole('article');
      expect(card).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have proper semantic structure', () => {
      render(
        <TestWrapper>
          <IncomeStatsCard 
            earningsData={mockEarningsOverview}
            isLoading={false}
          />
        </TestWrapper>
      );

      // Should have proper headings and structure
      const statsElements = screen.getAllByRole('group') || screen.getAllByTestId(/stat-/);
      expect(statsElements.length).toBeGreaterThan(0);
    });

    it('should be keyboard accessible when clickable', () => {
      const mockOnClick = jest.fn();

      render(
        <TestWrapper>
          <IncomeStatsCard 
            earningsData={mockEarningsOverview}
            isLoading={false}
            onClick={mockOnClick}
          />
        </TestWrapper>
      );

      const card = screen.getByRole('button');
      expect(card).toHaveAttribute('tabIndex', '0');
    });

    it('should have appropriate ARIA labels', () => {
      render(
        <TestWrapper>
          <IncomeStatsCard 
            earningsData={mockEarningsOverview}
            isLoading={false}
          />
        </TestWrapper>
      );

      // Should have descriptive labels for screen readers
      const totalEarningsElement = screen.getByText('¥12,599.50');
      expect(totalEarningsElement.closest('[aria-label*="总收入"]')).toBeInTheDocument();
    });
  });

  describe('Comparison Features', () => {
    it('should highlight significant changes in monthly earnings', () => {
      const significantChange = {
        ...mockEarningsOverview,
        thisMonthEarnings: 5000,
        lastMonthEarnings: 2000
      };

      render(
        <TestWrapper>
          <IncomeStatsCard 
            earningsData={significantChange}
            isLoading={false}
            showComparison={true}
          />
        </TestWrapper>
      );

      // Should show comparison indicator
      expect(screen.getByText(/较上月/)).toBeInTheDocument();
    });

    it('should show appropriate colors for positive/negative changes', () => {
      const negativeChange = {
        ...mockEarningsOverview,
        thisMonthEarnings: 1500,
        lastMonthEarnings: 3000,
        monthlyGrowth: -50
      };

      render(
        <TestWrapper>
          <IncomeStatsCard 
            earningsData={negativeChange}
            isLoading={false}
            showComparison={true}
          />
        </TestWrapper>
      );

      const changeIndicator = screen.getByText(/-50%/);
      expect(changeIndicator).toHaveClass(/red|negative/i);
    });
  });
});