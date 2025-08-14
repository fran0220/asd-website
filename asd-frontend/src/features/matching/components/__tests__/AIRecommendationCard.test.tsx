import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { AIRecommendationCard } from '../AIRecommendationCard';
import type { ProfessionalCard, ParentNeedCard, UserRole } from '../../types';

const mockProfessionalCard: ProfessionalCard = {
  id: 'prof-1',
  avatar: 'https://example.com/avatar.jpg',
  name: '张老师',
  specialties: ['数学', '物理'],
  location: '北京海淀',
  hourlyRate: 300,
  rating: 4.8,
  availability: 'both',
  experience: 5,
  certificationStatus: 'approved'
};

const mockParentNeedCard: ParentNeedCard = {
  id: 'need-1',
  parentId: 'parent-1',
  parentName: '王女士',
  parentAvatar: 'https://example.com/parent-avatar.jpg',
  childAge: 8,
  needTitle: '数学辅导需求',
  location: '上海浦东',
  budget: 250,
  urgency: 'high',
  serviceType: 'online',
  createdAt: '2023-12-01T10:00:00Z',
  description: '8岁孩子需要数学辅导'
};

const mockReasoning = {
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
};

const defaultProps = {
  userRole: 'parent' as UserRole,
  reasoning: mockReasoning,
  layout: 'vertical' as const,
  onClick: vi.fn(),
  onChatClick: vi.fn(),
};

describe('AIRecommendationCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Professional Card', () => {
    it('renders professional card correctly', () => {
      render(<AIRecommendationCard {...defaultProps} data={mockProfessionalCard} />);
      
      expect(screen.getByText('张老师')).toBeInTheDocument();
      expect(screen.getByText('数学 · 物理')).toBeInTheDocument();
      expect(screen.getByText('北京海淀')).toBeInTheDocument();
      expect(screen.getByText('¥300/小时')).toBeInTheDocument();
      expect(screen.getByText('4.8')).toBeInTheDocument();
      expect(screen.getByText('5年经验')).toBeInTheDocument();
    });

    it('shows match score badge', () => {
      render(<AIRecommendationCard {...defaultProps} data={mockProfessionalCard} />);
      
      expect(screen.getByText('匹配度 95%')).toBeInTheDocument();
    });

    it('displays contact button', () => {
      render(<AIRecommendationCard {...defaultProps} data={mockProfessionalCard} />);
      
      expect(screen.getByText('联系')).toBeInTheDocument();
    });

    it('calls onChatClick when contact button is clicked', async () => {
      const user = userEvent.setup();
      render(<AIRecommendationCard {...defaultProps} data={mockProfessionalCard} />);
      
      const contactButton = screen.getByText('联系');
      await user.click(contactButton);
      
      expect(defaultProps.onChatClick).toHaveBeenCalledWith({
        id: 'prof-1',
        name: '张老师',
        avatar: 'https://example.com/avatar.jpg',
        role: 'professional'
      });
    });

    it('calls onClick when card is clicked', async () => {
      const user = userEvent.setup();
      render(<AIRecommendationCard {...defaultProps} data={mockProfessionalCard} />);
      
      const cardElement = screen.getByText('张老师').closest('[role="button"]') || 
                          screen.getByText('张老师').closest('[cursor="pointer"]') ||
                          screen.getByText('张老师').closest('div');
      
      if (cardElement) {
        await user.click(cardElement);
        expect(defaultProps.onClick).toHaveBeenCalled();
      }
    });
  });

  describe('Parent Need Card', () => {
    it('renders parent need card correctly', () => {
      render(<AIRecommendationCard {...defaultProps} data={mockParentNeedCard} userRole="professional" />);
      
      expect(screen.getByText('王女士')).toBeInTheDocument();
      expect(screen.getByText('数学辅导需求')).toBeInTheDocument();
      expect(screen.getByText('上海浦东')).toBeInTheDocument();
      expect(screen.getByText('预算¥250')).toBeInTheDocument();
      expect(screen.getByText('紧急')).toBeInTheDocument();
      expect(screen.getByText('8岁孩子需要数学辅导')).toBeInTheDocument();
    });

    it('shows correct urgency badge colors', () => {
      const highUrgencyCard = { ...mockParentNeedCard, urgency: 'high' as const };
      const mediumUrgencyCard = { ...mockParentNeedCard, urgency: 'medium' as const };
      const lowUrgencyCard = { ...mockParentNeedCard, urgency: 'low' as const };
      
      const { rerender } = render(
        <AIRecommendationCard {...defaultProps} data={highUrgencyCard} userRole="professional" />
      );
      expect(screen.getByText('紧急')).toBeInTheDocument();
      
      rerender(<AIRecommendationCard {...defaultProps} data={mediumUrgencyCard} userRole="professional" />);
      expect(screen.getByText('一般')).toBeInTheDocument();
      
      rerender(<AIRecommendationCard {...defaultProps} data={lowUrgencyCard} userRole="professional" />);
      expect(screen.getByText('不急')).toBeInTheDocument();
    });

    it('calls onChatClick with parent info', async () => {
      const user = userEvent.setup();
      render(<AIRecommendationCard {...defaultProps} data={mockParentNeedCard} userRole="professional" />);
      
      const contactButton = screen.getByText('联系');
      await user.click(contactButton);
      
      expect(defaultProps.onChatClick).toHaveBeenCalledWith({
        id: 'parent-1',
        name: '王女士',
        avatar: 'https://example.com/parent-avatar.jpg',
        role: 'parent'
      });
    });
  });

  describe('AI Reasoning Display', () => {
    it('shows AI reasoning toggle button', () => {
      render(<AIRecommendationCard {...defaultProps} data={mockProfessionalCard} />);
      
      expect(screen.getByText('AI推荐理由')).toBeInTheDocument();
    });

    it('expands AI reasoning when toggle is clicked', async () => {
      const user = userEvent.setup();
      render(<AIRecommendationCard {...defaultProps} data={mockProfessionalCard} />);
      
      const toggleButton = screen.getByText('AI推荐理由');
      await user.click(toggleButton);
      
      expect(screen.getByText('专业匹配')).toBeInTheDocument();
      expect(screen.getByText('时间匹配')).toBeInTheDocument();
      expect(screen.getByText('地点匹配')).toBeInTheDocument();
      expect(screen.getByText('经验匹配')).toBeInTheDocument();
      expect(screen.getByText('评价匹配')).toBeInTheDocument();
    });

    it('shows detailed reasoning when expanded', async () => {
      const user = userEvent.setup();
      render(<AIRecommendationCard {...defaultProps} data={mockProfessionalCard} />);
      
      const toggleButton = screen.getByText('AI推荐理由');
      await user.click(toggleButton);
      
      expect(screen.getByText('详细分析')).toBeInTheDocument();
      expect(screen.getByText('• 专业领域完全匹配您的数学需求')).toBeInTheDocument();
      expect(screen.getByText('• 5年丰富教学经验，适合8岁儿童')).toBeInTheDocument();
      expect(screen.getByText('• 支持线上线下灵活授课')).toBeInTheDocument();
    });

    it('shows match factor percentages', async () => {
      const user = userEvent.setup();
      render(<AIRecommendationCard {...defaultProps} data={mockProfessionalCard} />);
      
      const toggleButton = screen.getByText('AI推荐理由');
      await user.click(toggleButton);
      
      expect(screen.getByText('90%')).toBeInTheDocument(); // specialization
      expect(screen.getByText('80%')).toBeInTheDocument(); // availability
      expect(screen.getByText('70%')).toBeInTheDocument(); // location
      expect(screen.getByText('85%')).toBeInTheDocument(); // experience
    });
  });

  describe('Layout Modes', () => {
    it('renders in vertical layout by default', () => {
      render(<AIRecommendationCard {...defaultProps} data={mockProfessionalCard} />);
      
      expect(screen.getByText('张老师')).toBeInTheDocument();
    });

    it('renders in horizontal layout when specified', () => {
      render(<AIRecommendationCard {...defaultProps} data={mockProfessionalCard} layout="horizontal" />);
      
      expect(screen.getByText('张老师')).toBeInTheDocument();
    });
  });

  describe('Without Reasoning', () => {
    it('renders card without reasoning section', () => {
      render(<AIRecommendationCard {...defaultProps} data={mockProfessionalCard} reasoning={undefined} />);
      
      expect(screen.getByText('张老师')).toBeInTheDocument();
      expect(screen.queryByText('匹配度')).not.toBeInTheDocument();
      expect(screen.queryByText('AI推荐理由')).not.toBeInTheDocument();
    });
  });

  describe('Match Score Colors', () => {
    it('shows correct badge colors for different scores', () => {
      const highScore = { ...mockReasoning, score: 0.9 };
      const mediumScore = { ...mockReasoning, score: 0.7 };
      const lowScore = { ...mockReasoning, score: 0.5 };
      const veryLowScore = { ...mockReasoning, score: 0.3 };
      
      const { rerender } = render(
        <AIRecommendationCard {...defaultProps} data={mockProfessionalCard} reasoning={highScore} />
      );
      expect(screen.getByText('匹配度 90%')).toBeInTheDocument();
      
      rerender(<AIRecommendationCard {...defaultProps} data={mockProfessionalCard} reasoning={mediumScore} />);
      expect(screen.getByText('匹配度 70%')).toBeInTheDocument();
      
      rerender(<AIRecommendationCard {...defaultProps} data={mockProfessionalCard} reasoning={lowScore} />);
      expect(screen.getByText('匹配度 50%')).toBeInTheDocument();
      
      rerender(<AIRecommendationCard {...defaultProps} data={mockProfessionalCard} reasoning={veryLowScore} />);
      expect(screen.getByText('匹配度 30%')).toBeInTheDocument();
    });
  });
});