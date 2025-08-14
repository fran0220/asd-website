import { useCopilotAction, useCopilotReadable } from '@copilotkit/react-core';
import { useCallback } from 'react';
import {
  validateAnalysisPermissions,
  filterSensitiveData,
  createAnalysisAuditLog,
  sanitizeUserQuestion,
  getUserAIPermissions,
  validateOrganizationAccess,
  type AIAnalysisPermissions
} from './utils/privacyHelpers';
import type { 
  CollaborationAnalysisRequest,
  CollaborationAnalysisResponse,
  Organization,
  CollaborationInsightState
} from './types';

// Mock collaboration analysis function for frontend development
const mockCollaborationAnalysis = async (
  request: CollaborationAnalysisRequest, 
  userQuestion?: string
): Promise<CollaborationAnalysisResponse> => {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 2000));
  
  // Generate realistic mock data based on request
  const mockInsight: CollaborationAnalysisResponse = {
    analysis: {
      summary: userQuestion 
        ? `根据您的问题"${userQuestion}"，我们分析了组织的相关数据。` 
        : `基于组织${request.organizationId}的协作数据分析，当前协作状态整体良好。`,
      keyFindings: [
        '团队沟通频率稳定，平均每周3-4次有效互动',
        `${request.analysisType === 'performance-review' ? '绩效评估' : '协作进度'}显示积极趋势`,
        '成员参与度在过去30天内有明显提升',
        ...(request.includeDataTypes.includes('courses') ? ['课程完成率达到85%，高于平均水平'] : []),
        ...(request.includeDataTypes.includes('payments') ? ['财务管理规范，支付及时率95%'] : [])
      ],
      progressStatus: Math.random() > 0.7 ? 'at-risk' : 'on-track',
      collaborationHealth: {
        communicationScore: Math.floor(70 + Math.random() * 25),
        engagementLevel: Math.floor(65 + Math.random() * 30),
        goalAlignment: Math.floor(80 + Math.random() * 20),
        overallHealth: Math.floor(75 + Math.random() * 20)
      },
      trends: {
        activityTrend: Math.random() > 0.3 ? 'increasing' : 'stable',
        engagementTrend: Math.random() > 0.4 ? 'improving' : 'stable',
        completionTrend: Math.random() > 0.2 ? 'on-time' : 'ahead'
      }
    },
    recommendations: [
      {
        id: `rec-${Date.now()}-1`,
        type: 'create-course',
        priority: 'high',
        title: '创建进阶课程',
        description: '基于当前成员的学习进度，建议创建更高难度的进阶课程',
        estimatedImpact: '预计可提升20%的学习效果',
        actionUrl: '/app/courses/create'
      },
      {
        id: `rec-${Date.now()}-2`,
        type: 'schedule-meeting',
        priority: 'medium',
        title: '安排定期回顾会议',
        description: '建议每两周安排一次团队回顾会议以加强协作',
        estimatedImpact: '有助于提升团队凝聚力和目标对齐'
      },
      ...(request.analysisType === 'risk-assessment' ? [{
        id: `rec-${Date.now()}-3`,
        type: 'send-message' as const,
        priority: 'high' as const,
        title: '加强风险沟通',
        description: '主动与团队成员沟通潜在风险点',
        estimatedImpact: '降低项目延期风险'
      }] : [])
    ],
    riskAssessment: [
      ...(Math.random() > 0.6 ? [{
        riskType: 'engagement-drop' as const,
        severity: 'low' as const,
        description: '部分成员在周末的参与度略低',
        suggestedActions: ['提供灵活的学习时间安排', '增加周末互动活动'],
        affectedMembers: ['member-1', 'member-3']
      }] : []),
      ...(request.analysisType === 'risk-assessment' ? [{
        riskType: 'communication-gap' as const,
        severity: 'medium' as const,
        description: '技术讨论和业务讨论之间存在信息传递延迟',
        suggestedActions: ['建立跨部门沟通机制', '定期举办技术分享会'],
        affectedMembers: ['member-2', 'member-4']
      }] : [])
    ],
    metadata: {
      dataSourcesUsed: request.includeDataTypes,
      analysisTimestamp: new Date(),
      confidenceScore: Math.floor(75 + Math.random() * 20),
      privacyComplianceLevel: request.includeDataTypes.includes('messages') ? 'full' : 'partial'
    }
  };
  
  return mockInsight;
};

interface UseAnalyzeCollaborationOptions {
  organization: Organization | null;
  userRole: 'owner' | 'admin' | 'member';
  userPermissions: AIAnalysisPermissions;
  organizationSettings?: {
    allowMemberAIAnalysis?: boolean;
    allowMemberFinancialAccess?: boolean;
    allowMemberMessageAccess?: boolean;
  };
}

export const useAnalyzeCollaboration = (options: UseAnalyzeCollaborationOptions) => {
  const { organization, userRole, userPermissions, organizationSettings } = options;

  // Provide collaboration context to CopilotKit
  useCopilotReadable({
    description: '当前用户的协作组织和权限信息',
    value: {
      organization: organization ? {
        id: organization.id,
        name: organization.name,
        slug: organization.slug
      } : null,
      userRole,
      userPermissions,
      accessibleCollaborations: organization ? [organization.id] : [],
    },
  });

  // Register the analyze collaboration action
  const analyzeCollaboration = useCopilotAction({
    name: 'analyzeCollaboration',
    description: '分析用户的协作项目，提供智能洞察和建议。支持总结进展、风险评估、性能分析等多种分析类型。',
    parameters: [
      {
        name: 'analysisRequest',
        type: 'object',
        description: '协作分析请求配置',
        required: true,
      },
      {
        name: 'userQuestion',
        type: 'string',
        description: '用户提出的具体问题或分析需求',
        required: false,
      },
    ],
    handler: async ({ analysisRequest, userQuestion }) => {
      // Validate organization context
      if (!organization) {
        throw new Error('没有选择组织，无法进行协作分析');
      }

      // Validate organization access
      const accessValidation = validateOrganizationAccess('current-user', organization.id, organization, userRole);
      if (!accessValidation.hasAccess) {
        throw new Error(accessValidation.reason || '您没有访问此组织的权限');
      }

      // Sanitize user question
      const sanitizedQuestion = userQuestion ? sanitizeUserQuestion(userQuestion) : undefined;

      // Validate permissions using privacy helpers
      const request = analysisRequest as CollaborationAnalysisRequest;
      const permissionValidation = validateAnalysisPermissions(request, userPermissions, userRole);
      
      if (!permissionValidation.isValid) {
        throw new Error(permissionValidation.violations.join('; '));
      }

      // Set organization ID in request
      const validatedRequest: CollaborationAnalysisRequest = {
        ...request,
        organizationId: organization.id,
      };

      // Create audit log entry (would be sent to backend in real implementation)
      const auditLog = createAnalysisAuditLog(
        'current-user', // TODO: Get from auth context
        organization.id,
        validatedRequest,
        userRole,
        permissionValidation.complianceLevel
      );
      console.log('AI Analysis Audit Log:', auditLog);

      // Call mock analysis (will be replaced with real backend action)
      const rawAnalysis = await mockCollaborationAnalysis(validatedRequest, sanitizedQuestion);
      
      // Filter sensitive data based on user permissions
      const filteredAnalysis = filterSensitiveData(rawAnalysis, userPermissions, userRole);

      return filteredAnalysis;
    },
  });

  // Return a callback function for easier use in components
  const performAnalysis = useCallback(async (
    analysisRequest: Omit<CollaborationAnalysisRequest, 'organizationId'>,
    userQuestion?: string
  ): Promise<CollaborationAnalysisResponse> => {
    if (!organization) {
      throw new Error('没有选择组织，无法进行协作分析');
    }

    const fullRequest: CollaborationAnalysisRequest = {
      ...analysisRequest,
      organizationId: organization.id,
    };

    return await mockCollaborationAnalysis(fullRequest, userQuestion);
  }, [organization]);

  return {
    analyzeCollaboration,
    performAnalysis,
    isAvailable: !!organization,
    organizationId: organization?.id || null,
  };
};

// Hook for managing collaboration insight state
export const useCollaborationInsights = (organizationId: string) => {
  // This would typically use Zustand store, but for now we'll keep it simple
  // TODO: Implement proper state management with Zustand store
  
  const getAnalysisHistory = useCallback(async () => {
    // Mock history data
    return [] as CollaborationAnalysisResponse[];
  }, [organizationId]);

  const saveAnalysisResult = useCallback(async (analysis: CollaborationAnalysisResponse) => {
    // Mock save operation
    console.log('Saving analysis result:', analysis);
  }, []);

  return {
    getAnalysisHistory,
    saveAnalysisResult,
  };
};