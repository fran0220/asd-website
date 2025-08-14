// Analysis Results Service
// Handles API calls for managing analysis results list

interface AnalysisResultItem {
  id: string;
  type: 'scale' | 'multimodal';
  childProfile: {
    id: string;
    name: string;
  };
  analysisDate: string;
  riskLevel: 'low' | 'moderate' | 'high';
  status: string;
  title: string;
  summary: string;
  analysisSubtype?: string;
  fileUrl?: string;
  completedAt: string;
}

interface AnalysisResultsResponse {
  data: AnalysisResultItem[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
  summary: {
    totalCount: number;
    typeBreakdown: {
      scale: number;
      multimodal: number;
    };
    riskBreakdown: {
      low: number;
      moderate: number;
      high: number;
    };
  };
}

interface ListAnalysesParams {
  page?: number;
  pageSize?: number;
  type?: 'scale' | 'multimodal';
  childProfileId?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}

class AnalysisResultsService {
  private baseUrl = `${import.meta.env.VITE_API_BASE_URL}/api/v1/functions`;

  // 获取分析结果列表
  async listAnalyses(params: ListAnalysesParams = {}): Promise<AnalysisResultsResponse> {
    const queryParams = new URLSearchParams();
    
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.pageSize) queryParams.append('pageSize', params.pageSize.toString());
    if (params.type) queryParams.append('type', params.type);
    if (params.childProfileId) queryParams.append('childProfileId', params.childProfileId);
    if (params.dateFrom) queryParams.append('dateFrom', params.dateFrom);
    if (params.dateTo) queryParams.append('dateTo', params.dateTo);
    if (params.search) queryParams.append('search', params.search);

    const response = await fetch(`${this.baseUrl}/analyses?${queryParams.toString()}`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`获取分析结果列表失败: ${response.statusText}`);
    }

    const result = await response.json();
    
    if (!result.success) {
      throw new Error(result.message || '获取分析结果列表失败');
    }

    // 转换日期字符串
    const data = {
      ...result.data,
      data: result.data.data.map((item: any) => ({
        ...item,
        analysisDate: new Date(item.analysisDate),
        completedAt: item.completedAt ? new Date(item.completedAt) : null,
      })),
    };

    return data;
  }

  // 获取量表分析列表
  async listScaleAnalyses(params: Omit<ListAnalysesParams, 'type'> = {}): Promise<AnalysisResultsResponse> {
    const queryParams = new URLSearchParams();
    
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.pageSize) queryParams.append('pageSize', params.pageSize.toString());
    if (params.childProfileId) queryParams.append('childProfileId', params.childProfileId);
    if (params.dateFrom) queryParams.append('dateFrom', params.dateFrom);
    if (params.dateTo) queryParams.append('dateTo', params.dateTo);
    if (params.search) queryParams.append('search', params.search);

    const response = await fetch(`${this.baseUrl}/scale-analysis?${queryParams.toString()}`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`获取量表分析列表失败: ${response.statusText}`);
    }

    const result = await response.json();
    
    if (!result.success) {
      throw new Error(result.message || '获取量表分析列表失败');
    }

    return result.data;
  }

  // 获取多模态分析列表
  async listMultimodalAnalyses(params: Omit<ListAnalysesParams, 'type'> = {}): Promise<AnalysisResultsResponse> {
    const queryParams = new URLSearchParams();
    
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.pageSize) queryParams.append('pageSize', params.pageSize.toString());
    if (params.childProfileId) queryParams.append('childProfileId', params.childProfileId);
    if (params.dateFrom) queryParams.append('dateFrom', params.dateFrom);
    if (params.dateTo) queryParams.append('dateTo', params.dateTo);
    if (params.search) queryParams.append('search', params.search);

    const response = await fetch(`${this.baseUrl}/multimodal-analysis?${queryParams.toString()}`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`获取多模态分析列表失败: ${response.statusText}`);
    }

    const result = await response.json();
    
    if (!result.success) {
      throw new Error(result.message || '获取多模态分析列表失败');
    }

    return result.data;
  }
}

export const analysisResultsService = new AnalysisResultsService();
export type { AnalysisResultItem, AnalysisResultsResponse, ListAnalysesParams };