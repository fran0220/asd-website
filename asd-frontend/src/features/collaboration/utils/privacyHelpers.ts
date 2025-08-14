import type { 
  CollaborationAnalysisRequest,
  CollaborationAnalysisResponse,
  Organization 
} from '../types';

// Privacy compliance levels
export type PrivacyComplianceLevel = 'full' | 'partial' | 'restricted';

// User permission interface for AI analysis
export interface AIAnalysisPermissions {
  canAccessMessages: boolean;
  canAccessFinancials: boolean;
  canViewMemberDetails: boolean;
  canAccessCourses: boolean;
  canAccessMetrics: boolean;
}

// Audit log entry for AI analysis requests
export interface AIAnalysisAuditLog {
  id: string;
  userId: string;
  organizationId: string;
  analysisType: string;
  dataTypesAccessed: string[];
  timestamp: Date;
  userRole: string;
  ipAddress?: string;
  userAgent?: string;
  complianceLevel: PrivacyComplianceLevel;
  riskLevel: 'low' | 'medium' | 'high';
}

/**
 * Validates user permissions for AI analysis request
 */
export const validateAnalysisPermissions = (
  request: CollaborationAnalysisRequest,
  userPermissions: AIAnalysisPermissions,
  userRole: 'owner' | 'admin' | 'member'
): { isValid: boolean; violations: string[]; complianceLevel: PrivacyComplianceLevel } => {
  const violations: string[] = [];
  let complianceLevel: PrivacyComplianceLevel = 'full';

  // Check data type permissions
  if (request.includeDataTypes.includes('messages') && !userPermissions.canAccessMessages) {
    violations.push('您没有访问消息数据的权限');
    complianceLevel = 'restricted';
  }

  if (request.includeDataTypes.includes('payments') && !userPermissions.canAccessFinancials) {
    violations.push('您没有访问财务数据的权限');
    complianceLevel = 'restricted';
  }

  if (request.includeDataTypes.includes('courses') && !userPermissions.canAccessCourses) {
    violations.push('您没有访问课程数据的权限');
    complianceLevel = 'restricted';
  }

  // Member role restrictions
  if (userRole === 'member') {
    // Members have restricted access to sensitive analysis types
    if (request.analysisType === 'performance-review') {
      violations.push('普通成员无法执行绩效评估分析');
      complianceLevel = 'restricted';
    }
    
    // Limit timeframe for member analysis
    if (request.timeframe) {
      const daysRequested = Math.ceil(
        (request.timeframe.endDate.getTime() - request.timeframe.startDate.getTime()) / 
        (1000 * 60 * 60 * 24)
      );
      if (daysRequested > 30) {
        violations.push('普通成员只能分析最近30天的数据');
        complianceLevel = 'partial';
      }
    }
  }

  // Organization context validation
  if (!request.organizationId) {
    violations.push('缺少组织上下文信息');
    complianceLevel = 'restricted';
  }

  // Adjust compliance level based on available permissions
  if (complianceLevel === 'full' && (
    !userPermissions.canAccessMessages || 
    !userPermissions.canAccessFinancials
  )) {
    complianceLevel = 'partial';
  }

  return {
    isValid: violations.length === 0,
    violations,
    complianceLevel
  };
};

/**
 * Filters sensitive data from AI analysis response based on user permissions
 */
export const filterSensitiveData = (
  response: CollaborationAnalysisResponse,
  userPermissions: AIAnalysisPermissions,
  userRole: 'owner' | 'admin' | 'member'
): CollaborationAnalysisResponse => {
  const filteredResponse = { ...response };

  // Filter recommendations based on permissions
  filteredResponse.recommendations = response.recommendations.filter(rec => {
    // Members cannot see financial or high-level strategic recommendations
    if (userRole === 'member' && (
      rec.type === 'update-goal' ||
      (rec.description.includes('财务') && !userPermissions.canAccessFinancials)
    )) {
      return false;
    }
    return true;
  });

  // Filter risk assessment for member roles
  if (userRole === 'member') {
    filteredResponse.riskAssessment = response.riskAssessment.filter(risk => {
      // Filter out financial and strategic risks for members
      return !(risk.riskType === 'goal-mismatch' && !userPermissions.canViewMemberDetails);
    });

    // Remove affected member details for privacy
    filteredResponse.riskAssessment = filteredResponse.riskAssessment.map(risk => ({
      ...risk,
      affectedMembers: userPermissions.canViewMemberDetails 
        ? risk.affectedMembers 
        : risk.affectedMembers.length > 0 
          ? ['隐私保护'] 
          : []
    }));
  }

  // Filter insight key findings based on permissions
  if (!userPermissions.canAccessMessages) {
    filteredResponse.analysis.keyFindings = response.analysis.keyFindings.filter(
      finding => !finding.includes('消息') && !finding.includes('沟通') && !finding.includes('聊天')
    );
  }

  if (!userPermissions.canAccessFinancials) {
    filteredResponse.analysis.keyFindings = response.analysis.keyFindings.filter(
      finding => !finding.includes('财务') && !finding.includes('支付') && !finding.includes('收入')
    );
  }

  // Update metadata with actual data sources used after filtering
  const actualDataSources = response.metadata.dataSourcesUsed.filter(source => {
    switch (source) {
      case 'messages':
        return userPermissions.canAccessMessages;
      case 'payments':
        return userPermissions.canAccessFinancials;
      case 'courses':
        return userPermissions.canAccessCourses;
      default:
        return true;
    }
  });

  filteredResponse.metadata = {
    ...response.metadata,
    dataSourcesUsed: actualDataSources,
    privacyComplianceLevel: userPermissions.canAccessMessages && userPermissions.canAccessFinancials 
      ? 'full' 
      : actualDataSources.length > 0 
        ? 'partial' 
        : 'restricted'
  };

  return filteredResponse;
};

/**
 * Creates audit log entry for AI analysis request
 */
export const createAnalysisAuditLog = (
  userId: string,
  organizationId: string,
  request: CollaborationAnalysisRequest,
  userRole: 'owner' | 'admin' | 'member',
  complianceLevel: PrivacyComplianceLevel,
  metadata?: {
    ipAddress?: string;
    userAgent?: string;
  }
): AIAnalysisAuditLog => {
  // Determine risk level based on analysis type and data access
  let riskLevel: 'low' | 'medium' | 'high' = 'low';
  
  if (request.analysisType === 'performance-review' || 
      request.includeDataTypes.includes('payments')) {
    riskLevel = 'high';
  } else if (request.includeDataTypes.includes('messages') || 
             request.analysisType === 'risk-assessment') {
    riskLevel = 'medium';
  }

  return {
    id: `audit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    userId,
    organizationId,
    analysisType: request.analysisType,
    dataTypesAccessed: request.includeDataTypes,
    timestamp: new Date(),
    userRole,
    ipAddress: metadata?.ipAddress,
    userAgent: metadata?.userAgent,
    complianceLevel,
    riskLevel
  };
};

/**
 * Validates organization access for user
 */
export const validateOrganizationAccess = (
  userId: string,
  organizationId: string,
  organization: Organization,
  userRole: 'owner' | 'admin' | 'member'
): { hasAccess: boolean; reason?: string } => {
  // Basic organization existence check
  if (!organization || organization.id !== organizationId) {
    return {
      hasAccess: false,
      reason: '组织不存在或您没有访问权限'
    };
  }

  // TODO: Add additional organization-level access controls
  // This would typically involve checking user membership, organization status, etc.
  
  return { hasAccess: true };
};

/**
 * Gets user AI analysis permissions based on role and organization settings
 */
export const getUserAIPermissions = (
  userRole: 'owner' | 'admin' | 'member',
  organizationSettings?: {
    allowMemberAIAnalysis?: boolean;
    allowMemberFinancialAccess?: boolean;
    allowMemberMessageAccess?: boolean;
  }
): AIAnalysisPermissions => {
  const settings = organizationSettings || {};

  switch (userRole) {
    case 'owner':
      return {
        canAccessMessages: true,
        canAccessFinancials: true,
        canViewMemberDetails: true,
        canAccessCourses: true,
        canAccessMetrics: true
      };

    case 'admin':
      return {
        canAccessMessages: true,
        canAccessFinancials: true,
        canViewMemberDetails: true,
        canAccessCourses: true,
        canAccessMetrics: true
      };

    case 'member':
      return {
        canAccessMessages: settings.allowMemberMessageAccess ?? false,
        canAccessFinancials: settings.allowMemberFinancialAccess ?? false,
        canViewMemberDetails: false, // Members typically cannot view other member details
        canAccessCourses: true, // Members can usually access course information
        canAccessMetrics: settings.allowMemberAIAnalysis ?? true
      };

    default:
      return {
        canAccessMessages: false,
        canAccessFinancials: false,
        canViewMemberDetails: false,
        canAccessCourses: false,
        canAccessMetrics: false
      };
  }
};

/**
 * Sanitizes user question input to prevent data leakage through prompts
 */
export const sanitizeUserQuestion = (question: string): string => {
  // Remove potential SQL injection patterns and control characters
  let sanitized = question.replace(/[';]/g, '').replace(/[\x00-\x1f\x7f-\x9f]/g, '');
  
  // Remove potential script tags or HTML
  sanitized = sanitized.replace(/<[^>]*>/g, '');
  
  // Limit length to prevent prompt injection
  if (sanitized.length > 500) {
    sanitized = sanitized.substring(0, 500) + '...';
  }
  
  return sanitized.trim();
};