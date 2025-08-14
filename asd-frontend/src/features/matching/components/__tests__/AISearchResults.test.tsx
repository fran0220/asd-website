import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { AISearchResults } from '../AISearchResults';
import type { ProfessionalCard, UserRole } from '../../types';

const mockProfessionals: ProfessionalCard[] = [
  {
    id: 'prof-1',
    avatar: 'https://example.com/avatar1.jpg',
    name: '张老师',
    specialties: ['数学', '物理'],
    location: '北京海淀',
    hourlyRate: 300,
    rating: 4.8,
    availability: 'both',
    experience: 5,
    certificationStatus: 'approved'
  },
  {
    id: 'prof-2',
    avatar: 'https://example.com/avatar2.jpg',
    name: '李老师',
    specialties: ['英语', '语文'],
    location: '上海浦东',
    hourlyRate: 250,
    rating: 4.6,
    availability: 'online',
    experience: 3,
    certificationStatus: 'approved'
  }
];

const mockReasoning = [
  {
    professionalId: 'prof-1',
    score: 0.95,
    reasons: [
      '专业领域完全匹配您的数学需求',
      '5年丰富教学经验，适合8岁儿童',
      '支持线上线下灵活授课'
    ],
    matchFactors: {
      specialization: 0.9,
      availability: 0.8,
      location: 0.7,
      experience: 0.85,
      reviews: 0.9
    }
  },
  {
    professionalId: 'prof-2',
    score: 0.82,
    reasons: [
      '具备相关专业技能',
      '3年丰富教学经验，适合8岁儿童',
      '提供线上授课'
    ],
    matchFactors: {
      specialization: 0.7,
      availability: 0.9,
      location: 0.6,
      experience: 0.7,
      reviews: 0.8
    }
  }
];

const mockMetadata = {
  queryInterpretation: '为8岁儿童寻找数学相关的专业教育服务',
  confidence: 0.85,
  searchStrategy: '精确专业匹配',
  totalResults: 2,
  processingTime: 1200
};

const defaultProps = {
  results: mockProfessionals,
  reasoning: mockReasoning,
  metadata: mockMetadata,
  userRole: 'parent' as UserRole,
  isLoading: false,
  error: null,
  onRetry: vi.fn(),
  onCardClick: vi.fn(),
  onChatClick: vi.fn(),
};

describe('AISearchResults', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading state correctly', () => {
    render(<AISearchResults {...defaultProps} isLoading={true} results={[]} />);
    
    expect(screen.getByText('AI正在分析您的需求...')).toBeInTheDocument();
    expect(screen.getByText('正在为您匹配最合适的专业人员')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('renders error state correctly', () => {
    const errorMessage = '搜索失败，请重试';
    render(<AISearchResults {...defaultProps} error={errorMessage} results={[]} />);
    
    expect(screen.getByText('AI搜索失败')).toBeInTheDocument();
    expect(screen.getByText(errorMessage)).toBeInTheDocument();
    expect(screen.getByText('重新搜索')).toBeInTheDocument();
  });

  it('calls onRetry when retry button is clicked', async () => {
    const user = userEvent.setup();
    render(<AISearchResults {...defaultProps} error="搜索失败" results={[]} />);
    
    const retryButton = screen.getByText('重新搜索');
    await user.click(retryButton);
    
    expect(defaultProps.onRetry).toHaveBeenCalled();
  });

  it('renders no results state correctly', () => {
    render(<AISearchResults {...defaultProps} results={[]} />);
    
    expect(screen.getByText('没有找到匹配的专业人员')).toBeInTheDocument();
    expect(screen.getByText(/请尝试调整您的搜索条件/)).toBeInTheDocument();
  });

  it('renders search results with metadata', () => {
    render(<AISearchResults {...defaultProps} />);
    
    // Check metadata display
    expect(screen.getByText('AI理解您的需求为')).toBeInTheDocument();
    expect(screen.getByText('"为8岁儿童寻找数学相关的专业教育服务"')).toBeInTheDocument();
    expect(screen.getByText('置信度 85%')).toBeInTheDocument();
    expect(screen.getByText('搜索策略: 精确专业匹配')).toBeInTheDocument();
    expect(screen.getByText('找到 2 个匹配结果')).toBeInTheDocument();
    expect(screen.getByText('处理时间: 1200ms')).toBeInTheDocument();
  });

  it('renders professional cards in grid mode', () => {
    render(<AISearchResults {...defaultProps} displayMode="grid" />);
    
    expect(screen.getByText('张老师')).toBeInTheDocument();
    expect(screen.getByText('李老师')).toBeInTheDocument();
    expect(screen.getByText('数学 · 物理')).toBeInTheDocument();
    expect(screen.getByText('英语 · 语文')).toBeInTheDocument();
  });

  it('renders professional cards in list mode', () => {
    render(<AISearchResults {...defaultProps} displayMode="list" />);
    
    expect(screen.getByText('张老师')).toBeInTheDocument();
    expect(screen.getByText('李老师')).toBeInTheDocument();
  });

  it('shows correct results summary', () => {
    render(<AISearchResults {...defaultProps} />);
    
    expect(screen.getByText('显示 2 个AI推荐的专业人员结果')).toBeInTheDocument();
  });

  it('adapts text for professional user role', () => {
    render(<AISearchResults {...defaultProps} userRole="professional" isLoading={true} results={[]} />);
    
    expect(screen.getByText('正在为您匹配最合适的家长需求')).toBeInTheDocument();
  });

  it('shows no results message for professional user role', () => {
    render(<AISearchResults {...defaultProps} userRole="professional" results={[]} />);
    
    expect(screen.getByText('没有找到匹配的需求')).toBeInTheDocument();
  });

  it('shows correct summary for professional user role', () => {
    render(<AISearchResults {...defaultProps} userRole="professional" />);
    
    expect(screen.getByText('显示 2 个AI推荐的家长需求结果')).toBeInTheDocument();
  });

  it('handles missing processingTime in metadata', () => {
    const metadataWithoutTime = { ...mockMetadata };
    delete metadataWithoutTime.processingTime;
    
    render(<AISearchResults {...defaultProps} metadata={metadataWithoutTime} />);
    
    expect(screen.queryByText(/处理时间:/)).not.toBeInTheDocument();
  });

  it('renders with custom display mode', () => {
    render(<AISearchResults {...defaultProps} displayMode="list" />);
    
    // Should render in list layout (vertical cards)
    expect(screen.getByText('张老师')).toBeInTheDocument();
    expect(screen.getByText('李老师')).toBeInTheDocument();
  });
});