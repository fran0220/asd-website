import { render, screen } from './test-utils';
import { describe, it, expect, vi } from 'vitest';
import { CourseCard } from '../features/collaboration/components/CourseCard';
import type { Course } from '../features/collaboration/types';

describe('CourseCard Simple Test', () => {
  const mockCourse: Course = {
    id: 'course-1',
    title: 'Test Course',
    description: 'Test Description',
    price: 100,
    duration: 2,
    maxParticipants: 10,
    organizationId: 'org-1',
    instructorId: 'instructor-1',
    status: 'published',
    tags: ['Test'],
    createdAt: new Date('2024-01-15T10:00:00Z'),
    updatedAt: new Date('2024-01-20T14:30:00Z'),
    instructor: {
      id: 'instructor-1',
      name: 'Test Instructor',
      avatar: 'https://example.com/avatar.jpg'
    }
  };

  it('should render basic CourseCard', () => {
    render(
      <CourseCard 
        course={mockCourse}
        userRole="parent"
        currentUserId="user-1"
        onViewDetails={vi.fn()}
      />
    );
    
    expect(screen.getByText('Test Course')).toBeInTheDocument();
  });
});