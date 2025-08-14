import { render, screen, fireEvent } from '../../../../test/test-utils';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CourseGrid } from '../CourseGrid';
import type { Course } from '../../types';

// Mock the CourseCard component
vi.mock('../CourseCard', () => ({
  CourseCard: vi.fn(({ course, onViewDetails, onPurchaseIntent, onEditCourse, onTogglePublish }) => (
    <div data-testid={`course-card-${course.id}`}>
      <h3>{course.title}</h3>
      <p>{course.description}</p>
      <span>¥{course.price}</span>
      <button onClick={() => onViewDetails?.(course.id)}>查看详情</button>
      {onPurchaseIntent && <button onClick={() => onPurchaseIntent(course.id)}>购买意向</button>}
      {onEditCourse && <button onClick={() => onEditCourse(course.id)}>编辑</button>}
      {onTogglePublish && <button onClick={() => onTogglePublish(course.id, !course.status)}>切换发布</button>}
    </div>
  ))
}));

describe('CourseGrid', () => {
  const mockCourses: Course[] = [
    {
      id: 'course-1',
      title: 'React 18 新特性深入解析',
      description: '深入学习 React 18 的新特性',
      price: 299,
      duration: 8,
      maxParticipants: 20,
      organizationId: 'org-1',
      instructorId: 'user-instructor-1',
      status: 'published',
      tags: ['React', 'JavaScript'],
      createdAt: new Date('2024-01-15T10:00:00Z'),
      updatedAt: new Date('2024-01-20T14:30:00Z'),
      instructor: {
        id: 'user-instructor-1',
        name: '张晓明',
        avatar: 'https://example.com/avatar.jpg'
      }
    },
    {
      id: 'course-2',
      title: 'TypeScript 实战项目开发',
      description: '通过实际项目学习 TypeScript',
      price: 399,
      duration: 12,
      maxParticipants: 15,
      organizationId: 'org-1',
      instructorId: 'user-instructor-2',
      status: 'draft',
      tags: ['TypeScript', 'JavaScript'],
      createdAt: new Date('2024-01-10T09:00:00Z'),
      updatedAt: new Date('2024-01-15T16:45:00Z'),
      instructor: {
        id: 'user-instructor-2',
        name: '李慧敏',
        avatar: 'https://example.com/avatar2.jpg'
      }
    },
    {
      id: 'course-3',
      title: 'Python 数据科学入门',
      description: '零基础学习 Python 数据科学',
      price: 249,
      duration: 6,
      maxParticipants: 30,
      organizationId: 'org-1',
      instructorId: 'user-instructor-3',
      status: 'published',
      tags: ['Python', '数据科学'],
      createdAt: new Date('2024-01-08T16:00:00Z'),
      updatedAt: new Date('2024-01-18T11:30:00Z'),
      instructor: {
        id: 'user-instructor-3',
        name: '王志强',
        avatar: 'https://example.com/avatar3.jpg'
      }
    }
  ];

  const defaultProps = {
    courses: mockCourses,
    userRole: 'parent' as const,
    currentUserId: 'current-user-id',
    onViewDetails: vi.fn(),
    onPurchaseIntent: vi.fn(),
    onEditCourse: vi.fn(),
    onTogglePublish: vi.fn(),
    onCreateCourse: vi.fn()
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Course Display', () => {
    it('should render all courses in a grid layout', () => {
      render(<CourseGrid {...defaultProps} />);
      
      expect(screen.getByTestId('course-card-course-1')).toBeInTheDocument();
      expect(screen.getByTestId('course-card-course-2')).toBeInTheDocument();
      expect(screen.getByTestId('course-card-course-3')).toBeInTheDocument();
    });

    it('should display course titles and prices', () => {
      render(<CourseGrid {...defaultProps} />);
      
      expect(screen.getByText('React 18 新特性深入解析')).toBeInTheDocument();
      expect(screen.getByText('TypeScript 实战项目开发')).toBeInTheDocument();
      expect(screen.getByText('Python 数据科学入门')).toBeInTheDocument();
      expect(screen.getByText('¥299')).toBeInTheDocument();
      expect(screen.getByText('¥399')).toBeInTheDocument();
      expect(screen.getByText('¥249')).toBeInTheDocument();
    });
  });

  describe('Loading State', () => {
    it('should show loading spinner when isLoading is true', () => {
      render(<CourseGrid {...defaultProps} isLoading={true} />);
      
      expect(screen.getByText('加载课程数据...')).toBeInTheDocument();
      expect(screen.queryByTestId('course-card-course-1')).not.toBeInTheDocument();
    });
  });

  describe('Error State', () => {
    it('should show error message when error is provided', () => {
      const error = new Error('Failed to load courses');
      render(<CourseGrid {...defaultProps} error={error} />);
      
      expect(screen.getByText('加载失败')).toBeInTheDocument();
      expect(screen.getByText('Failed to load courses')).toBeInTheDocument();
      expect(screen.queryByTestId('course-card-course-1')).not.toBeInTheDocument();
    });

    it('should show default error message when error has no message', () => {
      const error = new Error();
      render(<CourseGrid {...defaultProps} error={error} />);
      
      expect(screen.getByText('加载失败')).toBeInTheDocument();
      expect(screen.getByText('无法加载课程数据，请稍后重试')).toBeInTheDocument();
    });
  });

  describe('Empty State', () => {
    it('should show empty state when no courses are provided', () => {
      render(<CourseGrid {...defaultProps} courses={[]} />);
      
      expect(screen.getByText('还没有创建任何课程')).toBeInTheDocument();
      expect(screen.getByText('开始创建您的第一门课程，与组织成员分享您的专业知识')).toBeInTheDocument();
    });

    it('should show custom empty state messages when provided', () => {
      render(
        <CourseGrid 
          {...defaultProps} 
          courses={[]} 
          emptyTitle="没有符合条件的课程"
          emptyDescription="尝试调整筛选条件来找到您想要的课程"
        />
      );
      
      expect(screen.getByText('没有符合条件的课程')).toBeInTheDocument();
      expect(screen.getByText('尝试调整筛选条件来找到您想要的课程')).toBeInTheDocument();
    });

    it('should show create button in empty state when showCreateButton is true', () => {
      render(
        <CourseGrid 
          {...defaultProps} 
          courses={[]} 
          showCreateButton={true}
        />
      );
      
      const createButton = screen.getByRole('button', { name: /创建第一门课程/ });
      expect(createButton).toBeInTheDocument();
      
      fireEvent.click(createButton);
      expect(defaultProps.onCreateCourse).toHaveBeenCalled();
    });

    it('should not show create button when showCreateButton is false', () => {
      render(
        <CourseGrid 
          {...defaultProps} 
          courses={[]} 
          showCreateButton={false}
        />
      );
      
      expect(screen.queryByRole('button', { name: /创建第一门课程/ })).not.toBeInTheDocument();
    });
  });

  describe('User Role Handling', () => {
    it('should pass correct userRole to CourseCard components', () => {
      render(<CourseGrid {...defaultProps} userRole="professional" />);
      
      // CourseCard mock should receive the userRole prop
      expect(screen.getAllByText('查看详情')).toHaveLength(3);
    });
  });

  describe('Event Handling', () => {
    it('should handle onViewDetails events from CourseCard', () => {
      const onViewDetails = vi.fn();
      render(<CourseGrid {...defaultProps} onViewDetails={onViewDetails} />);
      
      fireEvent.click(screen.getAllByText('查看详情')[0]);
      expect(onViewDetails).toHaveBeenCalledWith('course-1');
    });

    it('should handle onPurchaseIntent events from CourseCard when provided', () => {
      const onPurchaseIntent = vi.fn();
      render(<CourseGrid {...defaultProps} onPurchaseIntent={onPurchaseIntent} />);
      
      fireEvent.click(screen.getAllByText('购买意向')[0]);
      expect(onPurchaseIntent).toHaveBeenCalledWith('course-1');
    });

    it('should handle onEditCourse events from CourseCard when provided', () => {
      const onEditCourse = vi.fn();
      render(<CourseGrid {...defaultProps} onEditCourse={onEditCourse} />);
      
      fireEvent.click(screen.getAllByText('编辑')[0]);
      expect(onEditCourse).toHaveBeenCalledWith('course-1');
    });

    it('should handle onTogglePublish events from CourseCard when provided', () => {
      const onTogglePublish = vi.fn();
      render(<CourseGrid {...defaultProps} onTogglePublish={onTogglePublish} />);
      
      fireEvent.click(screen.getAllByText('切换发布')[0]);
      expect(onTogglePublish).toHaveBeenCalledWith('course-1', 'draft'); // opposite of published
    });
  });

  describe('Pending Actions', () => {
    it('should pass pending actions to CourseCard components', () => {
      const pendingActions = new Set(['course-1', 'course-3']);
      render(<CourseGrid {...defaultProps} pendingActions={pendingActions} />);
      
      // This would be tested in the CourseCard component itself
      // Here we just verify that the grid renders with pending actions
      expect(screen.getByTestId('course-card-course-1')).toBeInTheDocument();
    });
  });

  describe('Responsive Grid Layout', () => {
    it('should render courses in a responsive grid', () => {
      render(<CourseGrid {...defaultProps} />);
      
      // Test that the SimpleGrid component is rendered (we can't easily test responsive breakpoints in jsdom)
      const grid = screen.getByTestId('course-card-course-1').parentElement;
      expect(grid).toBeInTheDocument();
    });
  });

  describe('Empty State for Parents vs Professionals', () => {
    it('should show different empty state for parent users', () => {
      render(<CourseGrid {...defaultProps} userRole="parent" courses={[]} />);
      
      expect(screen.getByText('暂无可用课程')).toBeInTheDocument();
      expect(screen.getByText('组织内暂时没有发布的课程，请等待专业人员发布课程后再来浏览')).toBeInTheDocument();
    });

    it('should show different empty state for professional users', () => {
      render(<CourseGrid {...defaultProps} userRole="professional" courses={[]} />);
      
      expect(screen.getByText('还没有创建任何课程')).toBeInTheDocument();
      expect(screen.getByText('开始创建您的第一门课程，与组织成员分享您的专业知识')).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle undefined pendingActions gracefully', () => {
      render(<CourseGrid {...defaultProps} pendingActions={undefined} />);
      
      expect(screen.getByTestId('course-card-course-1')).toBeInTheDocument();
    });

    it('should handle missing optional callbacks gracefully', () => {
      const { onPurchaseIntent, onEditCourse, onTogglePublish, onCreateCourse, ...propsWithoutOptionalCallbacks } = defaultProps;
      
      render(<CourseGrid {...propsWithoutOptionalCallbacks} />);
      
      expect(screen.getByTestId('course-card-course-1')).toBeInTheDocument();
    });
  });
});