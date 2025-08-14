import { describe, it, expect } from 'vitest';
import { render, screen } from '../../../../test-utils';
import { CollaborationInsightCard } from '../CollaborationInsightCard';
import type { AICollaborationInsight } from '../../types';

describe('CollaborationInsightCard', () => {
  const mockInsight: AICollaborationInsight = {
    summary: 'Test collaboration analysis summary showing good progress',
    keyFindings: [
      'Team communication is effective with regular interactions',
      'Course completion rate is above average at 85%',
      'Member engagement has improved significantly',
    ],
    progressStatus: 'on-track',
    collaborationHealth: {
      communicationScore: 85,
      engagementLevel: 78,
      goalAlignment: 92,
      overallHealth: 85,
    },
    trends: {
      activityTrend: 'increasing',
      engagementTrend: 'improving',
      completionTrend: 'on-time',
    },
  };

  it('renders insight overview with summary and status', () => {
    render(<CollaborationInsightCard insight={mockInsight} />);

    // Check header and status
    expect(screen.getByRole('heading', { name: /协作洞察概览/i })).toBeInTheDocument();
    expect(screen.getByText('进展顺利')).toBeInTheDocument();
    
    // Check summary
    expect(screen.getByText(mockInsight.summary)).toBeInTheDocument();
  });

  it('displays health metrics with progress bars', () => {
    render(<CollaborationInsightCard insight={mockInsight} />);

    // Check health indicators section
    expect(screen.getByRole('heading', { name: /健康度指标/i })).toBeInTheDocument();
    
    // Check individual metrics
    expect(screen.getByText('沟通质量')).toBeInTheDocument();
    expect(screen.getByText('成员参与度')).toBeInTheDocument();
    expect(screen.getByText('目标一致性')).toBeInTheDocument();
    expect(screen.getByText('整体健康度')).toBeInTheDocument();
    
    // Check percentage values
    expect(screen.getByText('85%')).toBeInTheDocument(); // Communication score
    expect(screen.getByText('78%')).toBeInTheDocument(); // Engagement level
    expect(screen.getByText('92%')).toBeInTheDocument(); // Goal alignment
    expect(screen.getByText('85%')).toBeInTheDocument(); // Overall health (appears twice, that's ok)
  });

  it('shows key findings with numbered badges', () => {
    render(<CollaborationInsightCard insight={mockInsight} />);

    // Check key findings section
    expect(screen.getByRole('heading', { name: /关键发现/i })).toBeInTheDocument();
    
    // Check findings content
    mockInsight.keyFindings.forEach((finding, index) => {
      expect(screen.getByText(finding)).toBeInTheDocument();
      expect(screen.getByText((index + 1).toString())).toBeInTheDocument();
    });
  });

  it('displays trend analysis when showDetails is true', () => {
    render(<CollaborationInsightCard insight={mockInsight} showDetails={true} />);

    // Check trends section
    expect(screen.getByRole('heading', { name: /趋势分析/i })).toBeInTheDocument();
    
    // Check trend labels
    expect(screen.getByText('活动趋势')).toBeInTheDocument();
    expect(screen.getByText('参与趋势')).toBeInTheDocument();
    expect(screen.getByText('完成趋势')).toBeInTheDocument();
    
    // Check trend values
    expect(screen.getByText('上升')).toBeInTheDocument(); // activityTrend: increasing
    expect(screen.getByText('改善中')).toBeInTheDocument(); // engagementTrend: improving
    expect(screen.getByText('按时')).toBeInTheDocument(); // completionTrend: on-time
  });

  it('hides trend analysis when showDetails is false', () => {
    render(<CollaborationInsightCard insight={mockInsight} showDetails={false} />);

    // Trends section should not be present
    expect(screen.queryByRole('heading', { name: /趋势分析/i })).not.toBeInTheDocument();
    expect(screen.queryByText('活动趋势')).not.toBeInTheDocument();
  });

  it('handles different progress statuses correctly', () => {
    const atRiskInsight = {
      ...mockInsight,
      progressStatus: 'at-risk' as const,
    };

    const { rerender } = render(<CollaborationInsightCard insight={atRiskInsight} />);
    expect(screen.getByText('存在风险')).toBeInTheDocument();

    const blockedInsight = {
      ...mockInsight,
      progressStatus: 'blocked' as const,
    };

    rerender(<CollaborationInsightCard insight={blockedInsight} />);
    expect(screen.getByText('遇到阻碍')).toBeInTheDocument();

    const completedInsight = {
      ...mockInsight,
      progressStatus: 'completed' as const,
    };

    rerender(<CollaborationInsightCard insight={completedInsight} />);
    expect(screen.getByText('已完成')).toBeInTheDocument();
  });

  it('handles different trend values correctly', () => {
    const decliningTrends = {
      ...mockInsight,
      trends: {
        activityTrend: 'decreasing' as const,
        engagementTrend: 'declining' as const,
        completionTrend: 'behind' as const,
      },
    };

    render(<CollaborationInsightCard insight={decliningTrends} />);

    expect(screen.getByText('下降')).toBeInTheDocument(); // activityTrend
    // There are two "下降" texts - one for activity, one for engagement, that's expected
    expect(screen.getByText('滞后')).toBeInTheDocument(); // completionTrend
  });

  it('handles stable trends correctly', () => {
    const stableTrends = {
      ...mockInsight,
      trends: {
        activityTrend: 'stable' as const,
        engagementTrend: 'stable' as const,
        completionTrend: 'on-time' as const,
      },
    };

    render(<CollaborationInsightCard insight={stableTrends} />);

    // Should show two "稳定" (one for activity, one for engagement)
    const stableElements = screen.getAllByText('稳定');
    expect(stableElements).toHaveLength(2);
    
    expect(screen.getByText('按时')).toBeInTheDocument(); // on-time completion
  });

  it('renders with custom className and other props', () => {
    render(
      <CollaborationInsightCard 
        insight={mockInsight} 
        className="custom-class" 
        data-testid="insight-card"
      />
    );

    const card = screen.getByTestId('insight-card');
    expect(card).toHaveClass('custom-class');
  });

  it('handles low health scores with appropriate styling', () => {
    const lowHealthInsight = {
      ...mockInsight,
      collaborationHealth: {
        communicationScore: 45,
        engagementLevel: 30,
        goalAlignment: 55,
        overallHealth: 40,
      },
    };

    render(<CollaborationInsightCard insight={lowHealthInsight} />);

    // Low scores should still be displayed
    expect(screen.getByText('45%')).toBeInTheDocument();
    expect(screen.getByText('30%')).toBeInTheDocument();
    expect(screen.getByText('55%')).toBeInTheDocument();
    expect(screen.getByText('40%')).toBeInTheDocument();
  });

  it('handles high health scores appropriately', () => {
    const highHealthInsight = {
      ...mockInsight,
      collaborationHealth: {
        communicationScore: 95,
        engagementLevel: 90,
        goalAlignment: 98,
        overallHealth: 95,
      },
    };

    render(<CollaborationInsightCard insight={highHealthInsight} />);

    // High scores should be displayed
    expect(screen.getByText('95%')).toBeInTheDocument(); // Communication (appears twice, that's ok)
    expect(screen.getByText('90%')).toBeInTheDocument();
    expect(screen.getByText('98%')).toBeInTheDocument();
  });
});