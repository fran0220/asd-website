import { render, screen, fireEvent, waitFor } from '../../../../test/test-utils';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CourseCard } from '../CourseCard';
import type { Course } from '../../types';

// Mock the color mode hooks
vi.mock('../../../../components/ui/color-mode-hooks', () => ({
  useColorModeValue: vi.fn((light, dark) => light)
}));

describe('CourseCard', () => {
  const mockCourse: Course = {
    id: 'course-1',
    title: 'React 18 新特性深入解析',
    description: '深入学习 React 18 的新特性，包括 Concurrent Features、Suspense、自动批处理等核心概念。',
    price: 299,
    duration: 8,
    maxParticipants: 20,
    organizationId: 'org-1',
    instructorId: 'user-instructor-1',
    status: 'published',
    tags: ['React', 'JavaScript', '前端开发', '进阶'],
    imageUrl: 'https://example.com/course-image.jpg',
    createdAt: new Date('2024-01-15T10:00:00Z'),
    updatedAt: new Date('2024-01-20T14:30:00Z'),
    instructor: {
      id: 'user-instructor-1',
      name: '张晓明',
      avatar: 'https://example.com/avatar.jpg'
    }
  };

  const defaultProps = {
    course: mockCourse,
    userRole: 'parent' as const,
    currentUserId: 'current-user-id',
    onViewDetails: vi.fn(),
    onPurchaseIntent: vi.fn(),
    onEditCourse: vi.fn(),
    onTogglePublish: vi.fn()
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Course Information Display', () => {
    it('should display course title and description', () => {
      render(<CourseCard {...defaultProps} />);
      
      expect(screen.getByText('React 18 新特性深入解析')).toBeInTheDocument();
      expect(screen.getByText(/深入学习 React 18 的新特性/)).toBeInTheDocument();
    });

    it('should display course price and duration', () => {
      render(<CourseCard {...defaultProps} />);
      
      expect(screen.getByText('¥299')).toBeInTheDocument();
      expect(screen.getByText('8小时')).toBeInTheDocument();
    });

    it('should display course status badge', () => {
      render(<CourseCard {...defaultProps} />);
      
      expect(screen.getByText('已发布')).toBeInTheDocument();
    });

    it('should display instructor information', () => {
      render(<CourseCard {...defaultProps} />);
      
      expect(screen.getByText('张晓明')).toBeInTheDocument();
      expect(screen.getByText('讲师')).toBeInTheDocument();
    });

    it('should display course image when provided', () => {
      render(<CourseCard {...defaultProps} />);
      
      const image = screen.getByRole('img', { name: /React 18 新特性深入解析/ });
      expect(image).toHaveAttribute('src', 'https://example.com/course-image.jpg');
    });

    it('should display placeholder when no image provided', () => {
      const courseWithoutImage = { ...mockCourse, imageUrl: undefined };
      render(<CourseCard {...defaultProps} course={courseWithoutImage} />);
      
      expect(screen.getByText('📚')).toBeInTheDocument();
    });

    it('should display course tags', () => {
      render(<CourseCard {...defaultProps} />);
      
      expect(screen.getByText('React')).toBeInTheDocument();
      expect(screen.getByText('JavaScript')).toBeInTheDocument();
      expect(screen.getByText('前端开发')).toBeInTheDocument();
    });

    it('should limit tags display and show "+N" when there are more than 3 tags', () => {
      const courseWithManyTags = {
        ...mockCourse,
        tags: ['React', 'JavaScript', '前端开发', '进阶', '框架', 'TypeScript']
      };
      render(<CourseCard {...defaultProps} course={courseWithManyTags} />);
      
      expect(screen.getByText('React')).toBeInTheDocument();
      expect(screen.getByText('JavaScript')).toBeInTheDocument();
      expect(screen.getByText('前端开发')).toBeInTheDocument();
      expect(screen.getByText('+3')).toBeInTheDocument();
    });
  });

  describe('Parent User Actions', () => {
    it('should show view details and purchase intent buttons for parent users', () => {
      render(<CourseCard {...defaultProps} userRole="parent" />);
      
      expect(screen.getByRole('button', { name: /查看详情/ })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /购买意向/ })).toBeInTheDocument();
    });

    it('should call onViewDetails when view details button is clicked', () => {
      const onViewDetails = vi.fn();
      render(<CourseCard {...defaultProps} userRole="parent" onViewDetails={onViewDetails} />);
      
      fireEvent.click(screen.getByRole('button', { name: /查看详情/ }));
      expect(onViewDetails).toHaveBeenCalledWith('course-1');
    });

    it('should call onPurchaseIntent when purchase intent button is clicked', () => {
      const onPurchaseIntent = vi.fn();
      render(<CourseCard {...defaultProps} userRole="parent" onPurchaseIntent={onPurchaseIntent} />);
      
      fireEvent.click(screen.getByRole('button', { name: /购买意向/ }));
      expect(onPurchaseIntent).toHaveBeenCalledWith('course-1');
    });

    it('should not show purchase intent button for unpublished courses', () => {
      const draftCourse = { ...mockCourse, status: 'draft' as const };
      render(<CourseCard {...defaultProps} course={draftCourse} userRole="parent" />);
      
      expect(screen.getByRole('button', { name: /查看详情/ })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /购买意向/ })).not.toBeInTheDocument();
    });

    it('should not show purchase intent button for own courses', () => {
      render(<CourseCard {...defaultProps} userRole="parent" currentUserId="user-instructor-1" />);
      
      expect(screen.getByRole('button', { name: /查看详情/ })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /购买意向/ })).not.toBeInTheDocument();
      expect(screen.getByText('这是您创建的课程')).toBeInTheDocument();
    });
  });

  describe('Professional User Actions', () => {
    it('should show view details, edit, and publish/unpublish buttons for course owners', () => {
      render(<CourseCard {...defaultProps} userRole="professional" currentUserId="user-instructor-1" />);
      
      expect(screen.getByRole('button', { name: /查看详情/ })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /编辑/ })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /下架/ })).toBeInTheDocument(); // Published course shows "下架"
    });

    it('should show "发布" button for draft courses', () => {
      const draftCourse = { ...mockCourse, status: 'draft' as const };
      render(<CourseCard {...defaultProps} course={draftCourse} userRole="professional" currentUserId="user-instructor-1" />);
      
      expect(screen.getByRole('button', { name: /发布/ })).toBeInTheDocument();
    });

    it('should call onEditCourse when edit button is clicked', () => {
      const onEditCourse = vi.fn();
      render(<CourseCard {...defaultProps} userRole="professional" currentUserId="user-instructor-1" onEditCourse={onEditCourse} />);
      
      fireEvent.click(screen.getByRole('button', { name: /编辑/ }));
      expect(onEditCourse).toHaveBeenCalledWith('course-1');
    });

    it('should call onTogglePublish when publish/unpublish button is clicked', () => {
      const onTogglePublish = vi.fn();
      render(<CourseCard {...defaultProps} userRole="professional" currentUserId="user-instructor-1" onTogglePublish={onTogglePublish} />);
      
      fireEvent.click(screen.getByRole('button', { name: /下架/ }));
      expect(onTogglePublish).toHaveBeenCalledWith('course-1', false);
    });

    it('should not show professional actions for courses from other instructors', () => {
      render(<CourseCard {...defaultProps} userRole="professional" currentUserId="other-instructor" />);
      
      expect(screen.getByRole('button', { name: /查看详情/ })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /编辑/ })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /下架/ })).not.toBeInTheDocument();
    });
  });

  describe('Loading State', () => {
    it('should show loading state on action buttons when isLoading is true', () => {
      render(<CourseCard {...defaultProps} userRole="parent" isLoading={true} />);
      
      const purchaseButton = screen.getByRole('button', { name: /购买意向/ });
      expect(purchaseButton).toBeDisabled();
    });
  });

  describe('Course Status Display', () => {
    it('should display correct status badge for draft courses', () => {
      const draftCourse = { ...mockCourse, status: 'draft' as const };
      render(<CourseCard {...defaultProps} course={draftCourse} />);
      
      expect(screen.getByText('草稿')).toBeInTheDocument();
    });

    it('should display correct status badge for archived courses', () => {
      const archivedCourse = { ...mockCourse, status: 'archived' as const };
      render(<CourseCard {...defaultProps} course={archivedCourse} />);
      
      expect(screen.getByText('已下架')).toBeInTheDocument();
    });
  });

  describe('Click to View Details', () => {
    it('should call onViewDetails when card is clicked', () => {
      const onViewDetails = vi.fn();
      render(<CourseCard {...defaultProps} onViewDetails={onViewDetails} />);
      
      fireEvent.click(screen.getByRole('button').closest('[data-testid="course-card"]') || screen.getByText('React 18 新特性深入解析'));
      expect(onViewDetails).toHaveBeenCalledWith('course-1');
    });

    it('should call onViewDetails when course title is clicked', () => {
      const onViewDetails = vi.fn();
      render(<CourseCard {...defaultProps} onViewDetails={onViewDetails} />);
      
      fireEvent.click(screen.getByText('React 18 新特性深入解析'));
      expect(onViewDetails).toHaveBeenCalledWith('course-1');
    });
  });

  describe('Max Participants Display', () => {
    it('should display max participants information', () => {
      render(<CourseCard {...defaultProps} />);
      
      expect(screen.getByText('最多20人')).toBeInTheDocument();
    });
  });

  describe('Event Propagation', () => {
    it('should stop event propagation when action buttons are clicked', () => {
      const onViewDetails = vi.fn();
      const onPurchaseIntent = vi.fn();
      
      render(<CourseCard {...defaultProps} userRole="parent" onViewDetails={onViewDetails} onPurchaseIntent={onPurchaseIntent} />);
      
      fireEvent.click(screen.getByRole('button', { name: /购买意向/ }));
      
      // onViewDetails should not be called when purchase intent button is clicked
      expect(onPurchaseIntent).toHaveBeenCalledWith('course-1');
      expect(onViewDetails).not.toHaveBeenCalled();
    });
  });
});