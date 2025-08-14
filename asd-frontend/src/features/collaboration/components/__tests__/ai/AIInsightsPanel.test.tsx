import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AIInsightsPanel } from '../AIInsightsPanel';
import type { Organization } from '../../types';

// Mock CopilotKit hooks
vi.mock('@copilotkit/react-core', () => ({
  useCopilotAction: vi.fn(() => {}),
  useCopilotReadable: vi.fn(() => {}),
}));

// Mock ai-insights module
vi.mock('../../ai-insights', () => ({
  useAnalyzeCollaboration: vi.fn(() => ({
    performAnalysis: vi.fn(),
    isAvailable: true,
    organizationId: 'test-org-id',
  })),
}));

// Mock privacy helpers
vi.mock('../../utils/privacyHelpers', () => ({
  getUserAIPermissions: vi.fn(() => ({
    canAccessMessages: true,
    canAccessFinancials: true,
    canViewMemberDetails: true,
    canAccessCourses: true,
    canAccessMetrics: true,
  })),
}));

// Test organization data
const mockOrganization: Organization = {
  id: 'test-org-id',
  name: 'Test Organization',
  slug: 'test-org',
  createdAt: new Date('2024-01-01'),
};

describe('AIInsightsPanel', () => {
  const defaultProps = {
    organizationId: 'test-org-id',
    organizationData: mockOrganization,
    userRole: 'admin' as const,
    onAnalysisComplete: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders AI insights panel with header and controls', () => {
    render(<AIInsightsPanel {...defaultProps} />);
    
    // Check header
    expect(screen.getByRole('heading', { name: /AI协作洞察/i })).toBeInTheDocument();
    
    // Check permission badge
    expect(screen.getByText('完全访问')).toBeInTheDocument();
    
    // Check quick question templates
    expect(screen.getByText('快速分析')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /总结一下我们组织的整体协作进展/i })).toBeInTheDocument();
    
    // Check custom question input
    expect(screen.getByPlaceholderText('描述您想了解的协作问题...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /分析/i })).toBeInTheDocument();
  });

  it('shows restricted access badge for member role', () => {
    render(<AIInsightsPanel {...defaultProps} userRole="member" />);
    
    expect(screen.getByText('受限访问')).toBeInTheDocument();
  });

  it('handles quick question template clicks', async () => {
    const mockPerformAnalysis = vi.fn().mockResolvedValue({
      analysis: {
        summary: 'Test analysis summary',
        keyFindings: ['Finding 1', 'Finding 2'],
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
      },
      recommendations: [],
      riskAssessment: [],
      metadata: {
        dataSourcesUsed: ['activities'],
        analysisTimestamp: new Date(),
        confidenceScore: 87,
        privacyComplianceLevel: 'full',
      },
    });

    const { useAnalyzeCollaboration } = await import('../../ai-insights');
    vi.mocked(useAnalyzeCollaboration).mockReturnValue({
      performAnalysis: mockPerformAnalysis,
      isAvailable: true,
      organizationId: 'test-org-id',
      analyzeCollaboration: vi.fn(),
    });

    render(<AIInsightsPanel {...defaultProps} />);
    
    const quickButton = screen.getByRole('button', { name: /总结一下我们组织的整体协作进展/i });
    
    await userEvent.click(quickButton);
    
    // Check loading state
    expect(screen.getByText('AI正在分析协作数据...')).toBeInTheDocument();
    
    // Wait for analysis to complete
    await waitFor(() => {
      expect(screen.getByText('Test analysis summary')).toBeInTheDocument();
    });
    
    expect(mockPerformAnalysis).toHaveBeenCalledWith(
      expect.objectContaining({
        analysisType: 'summary',
        includeDataTypes: ['activities', 'courses', 'messages', 'payments'],
      }),
      '总结一下我们组织的整体协作进展'
    );
  });

  it('handles custom question input and analysis', async () => {
    const user = userEvent.setup();
    const mockPerformAnalysis = vi.fn().mockResolvedValue({
      analysis: {
        summary: 'Custom analysis result',
        keyFindings: ['Custom finding'],
        progressStatus: 'on-track',
        collaborationHealth: {
          communicationScore: 75,
          engagementLevel: 80,
          goalAlignment: 85,
          overallHealth: 80,
        },
        trends: {
          activityTrend: 'stable',
          engagementTrend: 'stable',
          completionTrend: 'on-time',
        },
      },
      recommendations: [],
      riskAssessment: [],
      metadata: {
        dataSourcesUsed: ['activities'],
        analysisTimestamp: new Date(),
        confidenceScore: 90,
        privacyComplianceLevel: 'full',
      },
    });

    const { useAnalyzeCollaboration } = await import('../../ai-insights');
    vi.mocked(useAnalyzeCollaboration).mockReturnValue({
      performAnalysis: mockPerformAnalysis,
      isAvailable: true,
      organizationId: 'test-org-id',
      analyzeCollaboration: vi.fn(),
    });

    render(<AIInsightsPanel {...defaultProps} />);
    
    const input = screen.getByPlaceholderText('描述您想了解的协作问题...');
    const analyzeButton = screen.getByRole('button', { name: /^分析$/ });
    
    // Type custom question
    await user.type(input, '团队成员的表现如何？');
    
    // Click analyze button
    await user.click(analyzeButton);
    
    await waitFor(() => {
      expect(screen.getByText('Custom analysis result')).toBeInTheDocument();
    });
    
    expect(mockPerformAnalysis).toHaveBeenCalledWith(
      expect.objectContaining({
        analysisType: 'performance-review', // Should detect performance-related keywords
        includeDataTypes: expect.arrayContaining(['activities']),
      }),
      '团队成员的表现如何？'
    );
  });

  it('handles analysis errors gracefully', async () => {
    const user = userEvent.setup();
    const mockPerformAnalysis = vi.fn().mockRejectedValue(new Error('Analysis failed'));

    const { useAnalyzeCollaboration } = await import('../../ai-insights');
    vi.mocked(useAnalyzeCollaboration).mockReturnValue({
      performAnalysis: mockPerformAnalysis,
      isAvailable: true,
      organizationId: 'test-org-id',
      analyzeCollaboration: vi.fn(),
    });

    render(<AIInsightsPanel {...defaultProps} />);
    
    const quickButton = screen.getByRole('button', { name: /总结一下我们组织的整体协作进展/i });
    
    await user.click(quickButton);
    
    await waitFor(() => {
      expect(screen.getByText('分析失败')).toBeInTheDocument();
      expect(screen.getByText('Analysis failed')).toBeInTheDocument();
    });
  });

  it('disables analysis when not available', () => {
    const { useAnalyzeCollaboration } = vi.mocked(
      require('../../ai-insights').useAnalyzeCollaboration
    );
    useAnalyzeCollaboration.mockReturnValue({
      performAnalysis: vi.fn(),
      isAvailable: false,
      organizationId: null,
      analyzeCollaboration: vi.fn(),
    });

    render(<AIInsightsPanel {...defaultProps} />);
    
    const analyzeButton = screen.getByRole('button', { name: /^分析$/ });
    expect(analyzeButton).toBeDisabled();
  });

  it('shows analysis results with all components', async () => {
    const mockAnalysisResult = {
      analysis: {
        summary: 'Comprehensive analysis summary',
        keyFindings: ['Key finding 1', 'Key finding 2'],
        progressStatus: 'on-track' as const,
        collaborationHealth: {
          communicationScore: 85,
          engagementLevel: 78,
          goalAlignment: 92,
          overallHealth: 85,
        },
        trends: {
          activityTrend: 'increasing' as const,
          engagementTrend: 'improving' as const,
          completionTrend: 'on-time' as const,
        },
      },
      recommendations: [
        {
          id: 'rec-1',
          type: 'create-course' as const,
          priority: 'high' as const,
          title: 'Create Advanced Course',
          description: 'Based on progress, create advanced course',
          estimatedImpact: 'Improve learning by 20%',
        },
      ],
      riskAssessment: [
        {
          riskType: 'engagement-drop' as const,
          severity: 'low' as const,
          description: 'Slight drop in weekend engagement',
          suggestedActions: ['Flexible scheduling'],
          affectedMembers: ['member-1'],
        },
      ],
      metadata: {
        dataSourcesUsed: ['activities', 'courses'],
        analysisTimestamp: new Date(),
        confidenceScore: 87,
        privacyComplianceLevel: 'full' as const,
      },
    };

    const mockPerformAnalysis = vi.fn().mockResolvedValue(mockAnalysisResult);

    const { useAnalyzeCollaboration } = await import('../../ai-insights');
    vi.mocked(useAnalyzeCollaboration).mockReturnValue({
      performAnalysis: mockPerformAnalysis,
      isAvailable: true,
      organizationId: 'test-org-id',
      analyzeCollaboration: vi.fn(),
    });

    render(<AIInsightsPanel {...defaultProps} />);
    
    const quickButton = screen.getByRole('button', { name: /总结一下我们组织的整体协作进展/i });
    await userEvent.click(quickButton);
    
    await waitFor(() => {
      // Check insight card is rendered
      expect(screen.getByText('协作洞察概览')).toBeInTheDocument();
      expect(screen.getByText('Comprehensive analysis summary')).toBeInTheDocument();
      
      // Check recommendations are rendered
      expect(screen.getByText('建议操作')).toBeInTheDocument();
      expect(screen.getByText('Create Advanced Course')).toBeInTheDocument();
      
      // Check risk assessment is rendered
      expect(screen.getByText('风险评估')).toBeInTheDocument();
      expect(screen.getByText('Slight drop in weekend engagement')).toBeInTheDocument();
    });
  });
});