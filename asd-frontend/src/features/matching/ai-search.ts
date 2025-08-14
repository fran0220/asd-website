import { useCopilotAction } from '@copilotkit/react-core';
import { useMutation, useQuery } from '@tanstack/react-query';
import type { UserRole, ProfessionalCard, ParentNeedCard } from './types';

// AI Search request and response types
export interface AISearchRequest {
  query: string;
  userRole: 'parent' | 'professional';
  context?: {
    previousSearches?: string[];
    userPreferences?: Record<string, any>;
    location?: {
      latitude: number;
      longitude: number;
    };
  };
}

export interface AISearchResponse {
  professionals: ProfessionalCard[];
  reasoning: AIReasoning[];
  searchMetadata: {
    queryInterpretation: string;
    confidence: number;
    searchStrategy: string;
    totalResults: number;
    processingTime?: number;
  };
}

export interface AIReasoning {
  professionalId: string;
  score: number;
  reasons: string[];
  matchFactors: {
    specialization: number;
    availability: number;
    location: number;
    experience: number;
    reviews: number;
  };
}

// Mock AI search function - simulates backend action
const mockAISearchResponse = async (query: string, userContext?: any): Promise<AISearchResponse> => {
  // Simulate AI processing delay
  await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 1000));

  // Parse query for key terms to generate realistic mock data
  const queryLower = query.toLowerCase();
  const specialtyKeywords = {
    '数学': ['数学', '算术', '计算', '几何'],
    '英语': ['英语', '英文', 'english', '口语', '写作'],
    '编程': ['编程', '代码', '计算机', '软件', 'python', 'javascript'],
    '艺术': ['艺术', '美术', '绘画', '音乐', '钢琴', '画画'],
    '体育': ['体育', '运动', '游泳', '篮球', '足球', '健身'],
    '心理': ['心理', '情绪', '行为', '注意力', '专注', '焦虑'],
    '语言': ['语言', '说话', '沟通', '表达', '口语'],
    '感统': ['感统', '感觉统合', '协调', '平衡', '动作']
  };

  // Determine primary specialty from query
  let primarySpecialty = '数学'; // default
  let confidence = 0.7; // default confidence
  
  for (const [specialty, keywords] of Object.entries(specialtyKeywords)) {
    if (keywords.some(keyword => queryLower.includes(keyword))) {
      primarySpecialty = specialty;
      confidence = 0.85 + Math.random() * 0.1; // Higher confidence for keyword matches
      break;
    }
  }

  // Extract age information
  const ageMatch = query.match(/(\d+)岁|(\d+)年级/);
  const childAge = ageMatch ? parseInt(ageMatch[1] || ageMatch[2]) : 8;

  // Extract urgency
  const urgencyKeywords = {
    high: ['紧急', '急需', '马上', '立即', '尽快'],
    medium: ['一般', '普通', '常规'],
    low: ['不急', '慢慢', '有空']
  };
  
  let urgency: 'low' | 'medium' | 'high' = 'medium';
  for (const [level, keywords] of Object.entries(urgencyKeywords)) {
    if (keywords.some(keyword => queryLower.includes(keyword))) {
      urgency = level as 'low' | 'medium' | 'high';
      break;
    }
  }

  // Generate mock professionals based on the query
  const professionals: ProfessionalCard[] = Array.from({ length: 6 }, (_, i) => {
    const specialties = i === 0 ? [primarySpecialty, '心理咨询'] : 
                      i === 1 ? [primarySpecialty] :
                      [['数学', '物理'], ['英语', '语文'], ['编程', '科学'], ['艺术', '音乐'], ['体育', '健康'], ['心理', '教育']][i % 6];
    
    return {
      id: `ai-professional-${i}`,
      avatar: `https://via.placeholder.com/80x80?text=T${i + 1}`,
      name: `${primarySpecialty}专家 ${['张老师', '李老师', '王老师', '刘老师', '陈老师', '杨老师'][i]}`,
      specialties: Array.isArray(specialties) ? specialties : [specialties],
      location: ['北京海淀', '上海浦东', '深圳南山', '广州天河', '杭州西湖', '成都高新'][i % 6],
      hourlyRate: 200 + i * 50 + (primarySpecialty === '编程' ? 100 : 0),
      rating: 4.5 + (i * 0.1) % 0.5,
      availability: (['online', 'offline', 'both'] as const)[i % 3],
      experience: 3 + i,
      certificationStatus: 'approved' as const
    };
  });

  // Generate reasoning for each professional
  const reasoning: AIReasoning[] = professionals.map((prof, i) => {
    const baseScore = 0.95 - (i * 0.1); // Decreasing score for ranking
    const hasSpecialtyMatch = prof.specialties.includes(primarySpecialty);
    const specialization = hasSpecialtyMatch ? 0.9 + Math.random() * 0.1 : 0.6 + Math.random() * 0.2;
    
    return {
      professionalId: prof.id,
      score: Math.max(0.4, baseScore + (hasSpecialtyMatch ? 0.1 : 0)),
      reasons: [
        hasSpecialtyMatch ? `专业领域完全匹配您的${primarySpecialty}需求` : `具备相关专业技能`,
        `${prof.experience}年丰富教学经验，适合${childAge}岁儿童`,
        prof.availability === 'both' ? '支持线上线下灵活授课' : `提供${prof.availability === 'online' ? '线上' : '线下'}授课`,
        prof.rating >= 4.7 ? '学员评价优秀，口碑良好' : '专业能力获得认可',
        urgency === 'high' ? '可以安排紧急授课时间' : '时间安排灵活可协调'
      ],
      matchFactors: {
        specialization,
        availability: 0.8 + Math.random() * 0.2,
        location: 0.7 + Math.random() * 0.2,
        experience: Math.min(0.9, prof.experience / 10 + 0.4),
        reviews: Math.min(0.95, prof.rating / 5)
      }
    };
  });

  // Generate search metadata
  const searchMetadata = {
    queryInterpretation: `为${childAge}岁儿童寻找${primarySpecialty}相关的专业教育服务${urgency === 'high' ? '，需要尽快开始' : ''}`,
    confidence,
    searchStrategy: hasSpecialtyMatch ? '精确专业匹配' : '智能语义理解',
    totalResults: professionals.length,
    processingTime: 1200 + Math.floor(Math.random() * 800)
  };

  return {
    professionals,
    reasoning,
    searchMetadata
  };
};

// CopilotKit backend action hook
export const useFindProfessionals = () => {
  return useCopilotAction({
    name: 'findProfessionals',
    description: '根据用户的自然语言描述查找匹配的专业人员',
    parameters: [
      {
        name: 'query',
        type: 'string',
        description: '用户的自然语言搜索请求',
        required: true,
      },
      {
        name: 'userContext',
        type: 'object',
        description: '用户上下文信息，包括位置、偏好等',
        required: false,
      },
    ],
    handler: async ({ query, userContext }) => {
      console.log('AI搜索请求:', { query, userContext });
      return await mockAISearchResponse(query, userContext);
    },
  });
};

// Alternative direct API approach for AI search
export const useAISearch = () => {
  return useMutation({
    mutationFn: async (searchRequest: AISearchRequest) => {
      console.log('执行AI搜索:', searchRequest);
      return await mockAISearchResponse(searchRequest.query, searchRequest.context);
    },
    onSuccess: (data) => {
      console.log('AI搜索成功:', data);
    },
    onError: (error) => {
      console.error('AI搜索失败:', error);
    }
  });
};

// Search suggestions hook
export const useSearchSuggestions = (partialQuery: string) => {
  return useQuery({
    queryKey: ['search-suggestions', partialQuery],
    queryFn: async () => {
      if (partialQuery.length < 2) return [];
      
      // Mock search suggestions based on partial query
      await new Promise(resolve => setTimeout(resolve, 200));
      
      const suggestions = [
        '找一位数学老师帮助5岁孩子学习基础计算',
        '需要英语口语老师，孩子8岁，想提高听说能力',
        '寻找编程启蒙老师，教7岁孩子Scratch编程',
        '找艺术老师教6岁孩子画画，培养创造力',
        '需要心理咨询师帮助孩子改善注意力不集中',
        '寻找感统训练师，孩子4岁有协调性问题',
        '找体育老师教游泳，孩子9岁想学习游泳',
        '需要语言治疗师，孩子3岁语言发展迟缓'
      ].filter(suggestion => 
        suggestion.toLowerCase().includes(partialQuery.toLowerCase())
      ).slice(0, 4);
      
      return suggestions;
    },
    enabled: partialQuery.length >= 2,
    staleTime: 300000, // 5 minutes
  });
};

// Search history hook
export const useSearchHistory = () => {
  return useQuery({
    queryKey: ['ai-search-history'],
    queryFn: async () => {
      // Mock search history - in real app, this would come from API/localStorage
      await new Promise(resolve => setTimeout(resolve, 100));
      
      return [
        '找一位数学老师帮助我家8岁孩子提高计算能力',
        '寻找英语老师，希望能提高孩子的口语表达',
        '需要心理咨询师帮助孩子建立学习自信心',
        '找编程老师教Scratch，培养孩子逻辑思维',
        '寻找感统训练师，改善孩子的协调能力'
      ];
    },
    staleTime: 600000, // 10 minutes
  });
};