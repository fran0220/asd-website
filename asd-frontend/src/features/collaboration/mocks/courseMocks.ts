import type {
  Course,
  CourseCreateRequest,
  CourseUpdateRequest,
  PurchaseIntent,
  PurchaseIntentRequest,
  IntentConfirmRequest
} from '../types';

// Mock courses data
const mockCoursesData: Course[] = [
  {
    id: 'course-1',
    title: 'React 18 新特性深入解析',
    description: '深入学习 React 18 的新特性，包括 Concurrent Features、Suspense、自动批处理等核心概念。适合有一定 React 基础的开发者。',
    price: 299,
    duration: 8,
    maxParticipants: 20,
    organizationId: 'org-1',
    instructorId: 'user-instructor-1',
    status: 'published',
    tags: ['React', 'JavaScript', '前端开发', '进阶'],
    imageUrl: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400',
    createdAt: new Date('2024-01-15T10:00:00Z'),
    updatedAt: new Date('2024-01-20T14:30:00Z'),
    instructor: {
      id: 'user-instructor-1',
      name: '张晓明',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100'
    }
  },
  {
    id: 'course-2',
    title: 'TypeScript 实战项目开发',
    description: '通过实际项目学习 TypeScript 的高级特性，包括泛型、装饰器、模块系统等。从零到一构建一个完整的 TypeScript 应用。',
    price: 399,
    duration: 12,
    maxParticipants: 15,
    organizationId: 'org-1',
    instructorId: 'user-instructor-1',
    status: 'published',
    tags: ['TypeScript', 'JavaScript', '后端开发', '实战'],
    imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400',
    createdAt: new Date('2024-01-10T09:00:00Z'),
    updatedAt: new Date('2024-01-15T16:45:00Z'),
    instructor: {
      id: 'user-instructor-1',
      name: '张晓明',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100'
    }
  },
  {
    id: 'course-3',
    title: 'Node.js 微服务架构设计',
    description: '学习如何使用 Node.js 构建可扩展的微服务架构。涵盖服务发现、负载均衡、消息队列、容器化部署等关键技术。',
    price: 499,
    duration: 16,
    maxParticipants: 12,
    organizationId: 'org-1',
    instructorId: 'user-instructor-2',
    status: 'published',
    tags: ['Node.js', '微服务', '架构设计', '高级'],
    imageUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=400',
    createdAt: new Date('2024-01-05T11:00:00Z'),
    updatedAt: new Date('2024-01-12T13:20:00Z'),
    instructor: {
      id: 'user-instructor-2',
      name: '李慧敏',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b332ad40?w=100'
    }
  },
  {
    id: 'course-4',
    title: '数据库设计与优化',
    description: '从数据库设计原理到性能优化实践，覆盖关系型和非关系型数据库。包含实际案例分析和性能调优技巧。',
    price: 359,
    duration: 10,
    maxParticipants: 25,
    organizationId: 'org-1',
    instructorId: 'user-instructor-2',
    status: 'draft',
    tags: ['数据库', 'SQL', 'NoSQL', '性能优化'],
    createdAt: new Date('2024-01-20T14:00:00Z'),
    updatedAt: new Date('2024-01-22T10:15:00Z'),
    instructor: {
      id: 'user-instructor-2',
      name: '李慧敏',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b332ad40?w=100'
    }
  },
  {
    id: 'course-5',
    title: 'Python 数据科学入门',
    description: '零基础学习 Python 在数据科学领域的应用。包括 NumPy、Pandas、Matplotlib 等库的使用，以及数据清洗和分析技巧。',
    price: 249,
    duration: 6,
    maxParticipants: 30,
    organizationId: 'org-1',
    instructorId: 'user-instructor-3',
    status: 'published',
    tags: ['Python', '数据科学', '入门', 'NumPy', 'Pandas'],
    imageUrl: 'https://images.unsplash.com/photo-1526379879527-8559ecfcaec0?w=400',
    createdAt: new Date('2024-01-08T16:00:00Z'),
    updatedAt: new Date('2024-01-18T11:30:00Z'),
    instructor: {
      id: 'user-instructor-3',
      name: '王志强',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100'
    }
  }
];

// Mock purchase intents data
const mockPurchaseIntentsData: PurchaseIntent[] = [
  {
    id: 'intent-1',
    courseId: 'course-1',
    parentId: 'user-parent-1',
    organizationId: 'org-1',
    message: '我对 React 18 的新特性很感兴趣，希望能够深入学习。有一定的 React 基础，希望老师能指导一下学习重点。',
    status: 'pending',
    createdAt: new Date('2024-01-25T09:30:00Z'),
    expiresAt: new Date('2024-02-01T09:30:00Z'),
    course: {
      id: 'course-1',
      title: 'React 18 新特性深入解析',
      price: 299,
      instructor: {
        name: '张晓明'
      }
    },
    parent: {
      id: 'user-parent-1',
      name: '陈丽华',
      email: 'chenlh@example.com'
    }
  },
  {
    id: 'intent-2',
    courseId: 'course-2',
    parentId: 'user-parent-2',
    organizationId: 'org-1',
    message: '想学习 TypeScript，之前主要用 JavaScript。希望通过实际项目来学习。',
    status: 'confirmed',
    createdAt: new Date('2024-01-23T14:15:00Z'),
    expiresAt: new Date('2024-01-30T14:15:00Z'),
    course: {
      id: 'course-2',
      title: 'TypeScript 实战项目开发',
      price: 399,
      instructor: {
        name: '张晓明'
      }
    },
    parent: {
      id: 'user-parent-2',
      name: '刘建国',
      email: 'liujg@example.com'
    }
  },
  {
    id: 'intent-3',
    courseId: 'course-3',
    parentId: 'user-parent-1',
    organizationId: 'org-1',
    status: 'pending',
    createdAt: new Date('2024-01-24T16:45:00Z'),
    expiresAt: new Date('2024-01-31T16:45:00Z'),
    course: {
      id: 'course-3',
      title: 'Node.js 微服务架构设计',
      price: 499,
      instructor: {
        name: '李慧敏'
      }
    },
    parent: {
      id: 'user-parent-1',
      name: '陈丽华',
      email: 'chenlh@example.com'
    }
  }
];

// Mock API functions

export const mockGetCourses = async (
  organizationId: string,
  filters?: { status?: 'draft' | 'published'; instructorId?: string }
): Promise<{ courses: Course[]; total: number }> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));

  let filteredCourses = mockCoursesData.filter(course => course.organizationId === organizationId);

  if (filters?.status) {
    filteredCourses = filteredCourses.filter(course => course.status === filters.status);
  }

  if (filters?.instructorId) {
    filteredCourses = filteredCourses.filter(course => course.instructorId === filters.instructorId);
  }

  return {
    courses: filteredCourses,
    total: filteredCourses.length
  };
};

export const mockCreateCourse = async (courseData: CourseCreateRequest): Promise<Course> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 800));

  const newCourse: Course = {
    id: `course-${Date.now()}`,
    ...courseData,
    status: courseData.organizationId ? 'draft' : 'draft', // Always start as draft
    createdAt: new Date(),
    updatedAt: new Date(),
    instructor: {
      id: 'current-user-id', // In real app, get from auth context
      name: '当前用户', // In real app, get from auth context
      avatar: undefined
    }
  };

  // Add to mock data
  mockCoursesData.push(newCourse);

  return newCourse;
};

export const mockUpdateCourse = async (
  courseId: string, 
  updateData: CourseUpdateRequest
): Promise<Course> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 600));

  const courseIndex = mockCoursesData.findIndex(course => course.id === courseId);
  if (courseIndex === -1) {
    throw new Error('Course not found');
  }

  const updatedCourse: Course = {
    ...mockCoursesData[courseIndex],
    ...updateData,
    updatedAt: new Date()
  };

  // Update mock data
  mockCoursesData[courseIndex] = updatedCourse;

  return updatedCourse;
};

export const mockGetPurchaseIntents = async (
  organizationId: string,
  userRole: 'parent' | 'professional',
  userId?: string
): Promise<{ intents: PurchaseIntent[]; total: number }> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 400));

  let filteredIntents = mockPurchaseIntentsData.filter(
    intent => intent.organizationId === organizationId
  );

  if (userRole === 'parent' && userId) {
    // Parents only see their own intents
    filteredIntents = filteredIntents.filter(intent => intent.parentId === userId);
  } else if (userRole === 'professional' && userId) {
    // Professionals see intents for their courses
    const instructorCourseIds = mockCoursesData
      .filter(course => course.instructorId === userId)
      .map(course => course.id);
    filteredIntents = filteredIntents.filter(intent => 
      instructorCourseIds.includes(intent.courseId)
    );
  }

  return {
    intents: filteredIntents,
    total: filteredIntents.length
  };
};

export const mockCreatePurchaseIntent = async (
  intentData: PurchaseIntentRequest
): Promise<PurchaseIntent> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 700));

  // Find the course
  const course = mockCoursesData.find(c => c.id === intentData.courseId);
  if (!course) {
    throw new Error('Course not found');
  }

  // Check if course is published
  if (course.status !== 'published') {
    throw new Error('Cannot create intent for unpublished course');
  }

  // Check if user already has pending intent for this course
  const existingIntent = mockPurchaseIntentsData.find(
    intent => intent.courseId === intentData.courseId && 
              intent.parentId === 'current-parent-id' && // In real app, get from auth
              intent.status === 'pending'
  );
  
  if (existingIntent) {
    throw new Error('You already have a pending intent for this course');
  }

  const newIntent: PurchaseIntent = {
    id: `intent-${Date.now()}`,
    courseId: intentData.courseId,
    parentId: 'current-parent-id', // In real app, get from auth context
    organizationId: course.organizationId,
    message: intentData.message,
    status: 'pending',
    createdAt: new Date(),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    course: {
      id: course.id,
      title: course.title,
      price: course.price,
      instructor: {
        name: course.instructor.name
      }
    },
    parent: {
      id: 'current-parent-id', // In real app, get from auth context
      name: '当前家长', // In real app, get from auth context
      email: 'current-parent@example.com' // In real app, get from auth context
    }
  };

  // Add to mock data
  mockPurchaseIntentsData.push(newIntent);

  return newIntent;
};

export const mockConfirmIntent = async (
  confirmData: IntentConfirmRequest
): Promise<{ intentId: string; confirmed: boolean; orderId?: string }> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 600));

  const intentIndex = mockPurchaseIntentsData.findIndex(
    intent => intent.id === confirmData.intentId
  );

  if (intentIndex === -1) {
    throw new Error('Purchase intent not found');
  }

  const intent = mockPurchaseIntentsData[intentIndex];
  
  // Update intent status
  const updatedIntent = {
    ...intent,
    status: confirmData.confirmed ? ('confirmed' as const) : ('rejected' as const)
  };

  mockPurchaseIntentsData[intentIndex] = updatedIntent;

  const result: { intentId: string; confirmed: boolean; orderId?: string } = {
    intentId: confirmData.intentId,
    confirmed: confirmData.confirmed
  };

  // If confirmed, generate order ID (in real app, this would create an actual order)
  if (confirmData.confirmed) {
    result.orderId = `order-${Date.now()}`;
  }

  return result;
};