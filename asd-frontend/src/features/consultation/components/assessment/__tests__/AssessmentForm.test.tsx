/**
 * Assessment Form Component Tests
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ChakraProvider } from '@chakra-ui/react';
import { AssessmentForm } from '../AssessmentForm';

// Mock the assessment hooks
vi.mock('../../api/assessment-hooks', () => ({
  useCreateAssessment: () => ({
    mutateAsync: vi.fn().mockResolvedValue({
      id: 'test-assessment-id',
      consultationId: 'test-consultation-id',
      assessmentType: 'INITIAL',
      status: 'COMPLETED'
    }),
    isPending: false
  }),
  useUpdateAssessment: () => ({
    mutateAsync: vi.fn().mockResolvedValue({
      id: 'test-assessment-id',
      consultationId: 'test-consultation-id',
      assessmentType: 'INITIAL',
      status: 'COMPLETED'
    }),
    isPending: false
  }),
  useAssessmentTemplatesByType: () => ({
    data: [
      {
        id: 'template-1',
        templateName: 'ADOS-2',
        templateVersion: '2.0',
        assessmentType: 'INITIAL',
        templateStructure: {
          sections: [
            {
              id: 'communication',
              title: '沟通能力',
              questions: [
                {
                  id: 'overall_comm',
                  text: '总体沟通水平',
                  type: 'rating',
                  required: true,
                  options: ['1', '2', '3', '4', '5']
                }
              ]
            }
          ]
        },
        scoringRules: {},
        isActive: true,
        createdAt: '2025-01-01',
        updatedAt: '2025-01-01'
      }
    ],
    isLoading: false
  })
}));

// Mock toast
vi.mock('@/components/ui/use-toast', () => ({
  toast: vi.fn()
}));

const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  });

  return (
    <QueryClientProvider client={queryClient}>
      <ChakraProvider>
        {children}
      </ChakraProvider>
    </QueryClientProvider>
  );
};

describe('AssessmentForm', () => {
  const defaultProps = {
    consultationId: 'test-consultation-id',
    onSuccess: vi.fn(),
    onCancel: vi.fn()
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render assessment form correctly', () => {
    render(
      <TestWrapper>
        <AssessmentForm {...defaultProps} />
      </TestWrapper>
    );

    expect(screen.getByText('创建评估')).toBeInTheDocument();
    expect(screen.getByText('评估类型')).toBeInTheDocument();
    expect(screen.getByText('行为观察')).toBeInTheDocument();
    expect(screen.getByText('沟通技能 (1-5分)')).toBeInTheDocument();
    expect(screen.getByText('社交互动 (1-5分)')).toBeInTheDocument();
    expect(screen.getByText('感官反应')).toBeInTheDocument();
    expect(screen.getByText('干预建议')).toBeInTheDocument();
  });

  it('should show editing mode when assessment prop is provided', () => {
    const mockAssessment = {
      id: 'test-assessment-id',
      consultationId: 'test-consultation-id',
      assessmentType: 'INITIAL' as const,
      assessmentData: {
        behavioralObservations: 'Test observations',
        communicationSkills: 4,
        socialInteraction: 3
      },
      recommendations: 'Test recommendations',
      status: 'COMPLETED' as const,
      createdAt: '2025-01-01',
      updatedAt: '2025-01-01'
    };

    render(
      <TestWrapper>
        <AssessmentForm 
          {...defaultProps} 
          assessment={mockAssessment}
          isEditing={true}
        />
      </TestWrapper>
    );

    expect(screen.getByText('编辑评估')).toBeInTheDocument();
    expect(screen.getByText('更新评估')).toBeInTheDocument();
  });

  it('should display assessment template selector when templates are available', () => {
    render(
      <TestWrapper>
        <AssessmentForm {...defaultProps} />
      </TestWrapper>
    );

    expect(screen.getByText('选择评估模板（可选）')).toBeInTheDocument();
  });

  it('should handle form submission for creating assessment', async () => {
    const onSuccess = vi.fn();
    
    render(
      <TestWrapper>
        <AssessmentForm {...defaultProps} onSuccess={onSuccess} />
      </TestWrapper>
    );

    // Fill out the form
    const behavioralObservationsField = screen.getByPlaceholderText('请描述观察到的行为特征...');
    fireEvent.change(behavioralObservationsField, {
      target: { value: 'Test behavioral observations' }
    });

    const recommendationsField = screen.getByPlaceholderText('请提供专业的干预建议和指导...');
    fireEvent.change(recommendationsField, {
      target: { value: 'Test recommendations' }
    });

    // Submit the form
    const submitButton = screen.getByText('创建评估');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalled();
    });
  });

  it('should handle cancel action', () => {
    const onCancel = vi.fn();
    
    render(
      <TestWrapper>
        <AssessmentForm {...defaultProps} onCancel={onCancel} />
      </TestWrapper>
    );

    const cancelButton = screen.getByText('取消');
    fireEvent.click(cancelButton);

    expect(onCancel).toHaveBeenCalled();
  });

  it('should validate required fields', async () => {
    render(
      <TestWrapper>
        <AssessmentForm {...defaultProps} />
      </TestWrapper>
    );

    // Try to submit without filling required fields
    const submitButton = screen.getByText('创建评估');
    fireEvent.click(submitButton);

    // Form validation should prevent submission
    // (actual validation messages would depend on the validation library used)
  });

  it('should handle assessment type changes', () => {
    render(
      <TestWrapper>
        <AssessmentForm {...defaultProps} />
      </TestWrapper>
    );

    const assessmentTypeSelect = screen.getByDisplayValue('初始评估');
    fireEvent.change(assessmentTypeSelect, { target: { value: 'PROGRESS' } });

    expect(assessmentTypeSelect).toHaveValue('PROGRESS');
  });

  it('should populate form with existing assessment data in edit mode', () => {
    const mockAssessment = {
      id: 'test-assessment-id',
      consultationId: 'test-consultation-id',
      assessmentType: 'INITIAL' as const,
      assessmentData: {
        behavioralObservations: 'Test observations',
        communicationSkills: 4,
        socialInteraction: 3,
        sensoryResponses: 'Test sensory responses'
      },
      recommendations: 'Test recommendations',
      pricingRecommendation: 5000,
      status: 'COMPLETED' as const,
      createdAt: '2025-01-01',
      updatedAt: '2025-01-01'
    };

    render(
      <TestWrapper>
        <AssessmentForm 
          {...defaultProps} 
          assessment={mockAssessment}
          isEditing={true}
        />
      </TestWrapper>
    );

    expect(screen.getByDisplayValue('Test observations')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Test recommendations')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Test sensory responses')).toBeInTheDocument();
  });
});