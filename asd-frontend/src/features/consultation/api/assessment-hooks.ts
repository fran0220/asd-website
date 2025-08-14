/**
 * Assessment API Hooks
 * React Query hooks for assessment operations
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from '@/components/ui/use-toast';

export interface AssessmentData {
  behavioralObservations?: string;
  communicationSkills?: number;
  socialInteraction?: number;
  sensoryResponses?: string;
  additionalNotes?: string;
  [key: string]: any;
}

export interface Assessment {
  id: string;
  consultationId: string;
  assessmentType: 'INITIAL' | 'PROGRESS' | 'COMPREHENSIVE';
  assessmentData: AssessmentData;
  recommendations?: string;
  pricingRecommendation?: number;
  status: 'DRAFT' | 'COMPLETED' | 'REVIEWED';
  createdAt: string;
  updatedAt: string;
  consultation?: {
    id: string;
    clientUserId: string;
    professionalUserId: string;
    consultationType: string;
    scheduledAt: string;
  };
  responses?: any[];
}

export interface AssessmentTemplate {
  id: string;
  templateName: string;
  templateVersion: string;
  assessmentType: 'INITIAL' | 'PROGRESS' | 'COMPREHENSIVE';
  templateStructure: {
    sections: Array<{
      id: string;
      title: string;
      questions: Array<{
        id: string;
        text: string;
        type: 'text' | 'rating' | 'checkbox' | 'radio' | 'textarea';
        required: boolean;
        options?: string[];
      }>;
    }>;
  };
  scoringRules: any;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAssessmentRequest {
  consultationId: string;
  assessmentType: 'INITIAL' | 'PROGRESS' | 'COMPREHENSIVE';
  assessmentData: AssessmentData;
  recommendations?: string;
  pricingRecommendation?: number;
}

export interface UpdateAssessmentRequest {
  assessmentData?: AssessmentData;
  recommendations?: string;
  pricingRecommendation?: number;
  status?: 'DRAFT' | 'COMPLETED' | 'REVIEWED';
}

export interface ProgressComparison {
  currentAssessment: Assessment;
  previousAssessments: Assessment[];
  progressMetrics: {
    improvementAreas: string[];
    concernAreas: string[];
    overallScore: number;
    scoreChange: number;
  };
}

/**
 * 创建评估
 */
export const useCreateAssessment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateAssessmentRequest): Promise<Assessment> => {
      const response = await api.post('/collaboration/assessments', data);
      return response.data.data;
    },
    onSuccess: (assessment) => {
      queryClient.invalidateQueries({ queryKey: ['assessments'] });
      queryClient.invalidateQueries({ 
        queryKey: ['assessments', 'consultation', assessment.consultationId] 
      });
      toast({
        title: '评估创建成功',
        description: '评估记录已成功创建',
      });
    },
    onError: (error: any) => {
      toast({
        title: '创建评估失败',
        description: error.response?.data?.message || '创建评估时发生错误',
        variant: 'destructive',
      });
    },
  });
};

/**
 * 更新评估
 */
export const useUpdateAssessment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      assessmentId,
      ...data
    }: UpdateAssessmentRequest & { assessmentId: string }): Promise<Assessment> => {
      const response = await api.put(`/collaboration/assessments/${assessmentId}`, data);
      return response.data.data;
    },
    onSuccess: (assessment) => {
      queryClient.invalidateQueries({ queryKey: ['assessments'] });
      queryClient.invalidateQueries({ queryKey: ['assessment', assessment.id] });
      queryClient.invalidateQueries({ 
        queryKey: ['assessments', 'consultation', assessment.consultationId] 
      });
      toast({
        title: '评估更新成功',
        description: '评估记录已成功更新',
      });
    },
    onError: (error: any) => {
      toast({
        title: '更新评估失败',
        description: error.response?.data?.message || '更新评估时发生错误',
        variant: 'destructive',
      });
    },
  });
};

/**
 * 获取评估列表
 */
export const useAssessments = (params?: {
  consultationId?: string;
  assessmentType?: 'INITIAL' | 'PROGRESS' | 'COMPREHENSIVE';
  status?: 'DRAFT' | 'COMPLETED' | 'REVIEWED';
  page?: number;
  limit?: number;
}) => {
  return useQuery({
    queryKey: ['assessments', params],
    queryFn: async () => {
      const response = await api.get('/collaboration/assessments', { params });
      return response.data.data;
    },
    staleTime: 5 * 60 * 1000, // 5分钟
  });
};

/**
 * 获取单个评估详情
 */
export const useAssessment = (assessmentId: string) => {
  return useQuery({
    queryKey: ['assessment', assessmentId],
    queryFn: async () => {
      const response = await api.get(`/collaboration/assessments/${assessmentId}`);
      return response.data.data as Assessment;
    },
    enabled: !!assessmentId,
    staleTime: 5 * 60 * 1000,
  });
};

/**
 * 获取评估模板列表
 */
export const useAssessmentTemplates = (params?: {
  assessmentType?: 'INITIAL' | 'PROGRESS' | 'COMPREHENSIVE';
  isActive?: boolean;
  page?: number;
  limit?: number;
}) => {
  return useQuery({
    queryKey: ['assessmentTemplates', params],
    queryFn: async () => {
      const response = await api.get('/collaboration/assessments/templates', { params });
      return response.data.data;
    },
    staleTime: 10 * 60 * 1000, // 10分钟，模板相对稳定
  });
};

/**
 * 获取标准化评估模板
 */
export const useStandardAssessmentTemplates = () => {
  return useQuery({
    queryKey: ['assessmentTemplates', 'standard'],
    queryFn: async () => {
      const response = await api.get('/collaboration/assessments/templates/standard');
      return response.data.data as AssessmentTemplate[];
    },
    staleTime: 30 * 60 * 1000, // 30分钟，标准模板很少变化
  });
};

/**
 * 根据评估类型获取模板
 */
export const useAssessmentTemplatesByType = (assessmentType: 'INITIAL' | 'PROGRESS' | 'COMPREHENSIVE') => {
  return useQuery({
    queryKey: ['assessmentTemplates', 'type', assessmentType],
    queryFn: async () => {
      const response = await api.get(`/collaboration/assessments/templates/by-type/${assessmentType}`);
      return response.data.data as AssessmentTemplate[];
    },
    enabled: !!assessmentType,
    staleTime: 10 * 60 * 1000,
  });
};

/**
 * 生成评估报告
 */
export const useGenerateAssessmentReport = () => {
  return useMutation({
    mutationFn: async ({
      assessmentId,
      format = 'pdf',
      includeComparison = false,
      includeProfessionalInsights = true,
    }: {
      assessmentId: string;
      format?: 'pdf' | 'html';
      includeComparison?: boolean;
      includeProfessionalInsights?: boolean;
    }) => {
      const response = await api.get(`/collaboration/assessments/${assessmentId}/report`, {
        params: {
          format,
          includeComparison,
          includeProfessionalInsights,
        },
        responseType: format === 'pdf' ? 'blob' : 'json',
      });
      return response.data;
    },
    onSuccess: (data, variables) => {
      if (variables.format === 'pdf') {
        // 下载PDF文件
        const blob = new Blob([data], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `assessment_report_${variables.assessmentId}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      }
      toast({
        title: '报告生成成功',
        description: variables.format === 'pdf' ? '报告已下载' : '报告数据已获取',
      });
    },
    onError: (error: any) => {
      toast({
        title: '生成报告失败',
        description: error.response?.data?.message || '生成报告时发生错误',
        variant: 'destructive',
      });
    },
  });
};

/**
 * 获取进度追踪对比
 */
export const useAssessmentProgress = (consultationId: string) => {
  return useQuery({
    queryKey: ['assessmentProgress', consultationId],
    queryFn: async () => {
      const response = await api.get(`/collaboration/assessments/progress/${consultationId}`);
      return response.data.data as ProgressComparison;
    },
    enabled: !!consultationId,
    staleTime: 5 * 60 * 1000,
  });
};