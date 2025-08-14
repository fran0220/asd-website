import { render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { ChakraProvider } from '@chakra-ui/react';
import { UserProfileModal } from '../UserProfileModal';
import * as api from '../../api';

// Mock the API module
vi.mock('../../api', () => ({
  useGetUserProfile: vi.fn()
}));

const mockUseGetUserProfile = vi.mocked(api.useGetUserProfile);

// Test wrapper with required providers
const TestWrapper = ({ children }: { children: React.ReactNode }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  });

  return (
    <QueryClientProvider client={queryClient}>
      <ChakraProvider>
        {children}
      </ChakraProvider>
    </QueryClientProvider>
  );
};

describe('UserProfileModal', () => {
  const defaultProps = {
    isOpen: true,
    onClose: vi.fn(),
    userId: 'professional-1',
    userRole: 'professional' as const
  };

  const mockProfessionalProfile = {
    id: 'professional-1',
    name: '专业老师 1',
    avatar: 'https://example.com/avatar.jpg',
    email: 'teacher1@example.com',
    role: 'professional' as const,
    location: '北京',
    createdAt: new Date('2023-01-01'),
    lastActive: new Date('2024-01-01'),
    professionalInfo: {
      specialties: ['数学', '物理'],
      hourlyRate: 350,
      experience: 5,
      certifications: ['教师资格证', '心理咨询师二级证书'],
      availability: 'both' as const,
      bio: '拥有5年丰富教学经验，专注于个性化教学方法。',
      rating: 4.8,
      completedSessions: 125
    }
  };

  const mockParentProfile = {
    id: 'parent-1',
    name: '家长用户 1',
    avatar: 'https://example.com/parent.jpg',
    email: 'parent1@example.com',
    role: 'parent' as const,
    location: '上海',
    createdAt: new Date('2023-02-01'),
    lastActive: new Date('2024-01-01'),
    parentInfo: {
      children: [
        {
          name: '小明',
          age: 8,
          needs: ['数学', '阅读']
        }
      ],
      budget: 300,
      preferredServiceType: 'online' as const,
      urgency: 'medium' as const,
      description: '希望为8岁的孩子找到合适的老师。'
    }
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading state correctly', () => {
    mockUseGetUserProfile.mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null
    } as any);

    render(
      <TestWrapper>
        <UserProfileModal {...defaultProps} />
      </TestWrapper>
    );

    expect(screen.getByText('加载用户资料...')).toBeInTheDocument();
    expect(screen.getByRole('status')).toBeInTheDocument(); // Spinner
  });

  it('renders error state correctly', () => {
    mockUseGetUserProfile.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error('Failed to load profile')
    } as any);

    render(
      <TestWrapper>
        <UserProfileModal {...defaultProps} />
      </TestWrapper>
    );

    expect(screen.getByText('加载失败')).toBeInTheDocument();
    expect(screen.getByText('无法获取用户资料信息')).toBeInTheDocument();
  });

  it('renders professional profile correctly', async () => {
    mockUseGetUserProfile.mockReturnValue({
      data: mockProfessionalProfile,
      isLoading: false,
      error: null
    } as any);

    render(
      <TestWrapper>
        <UserProfileModal {...defaultProps} />
      </TestWrapper>
    );

    // Check basic info
    expect(screen.getByText('专业老师 1')).toBeInTheDocument();
    expect(screen.getByText('专业咨询师')).toBeInTheDocument();
    expect(screen.getByText('北京')).toBeInTheDocument();

    // Check professional info
    expect(screen.getByText('专业信息')).toBeInTheDocument();
    expect(screen.getByText('数学')).toBeInTheDocument();
    expect(screen.getByText('物理')).toBeInTheDocument();
    expect(screen.getByText('¥350/小时')).toBeInTheDocument();
    expect(screen.getByText('4.8')).toBeInTheDocument();
    expect(screen.getByText('125')).toBeInTheDocument();
    expect(screen.getByText('拥有5年丰富教学经验，专注于个性化教学方法。')).toBeInTheDocument();

    // Check certifications
    expect(screen.getByText('教师资格证')).toBeInTheDocument();
    expect(screen.getByText('心理咨询师二级证书')).toBeInTheDocument();
  });

  it('renders parent profile correctly', async () => {
    const parentProps = {
      ...defaultProps,
      userId: 'parent-1',
      userRole: 'parent' as const
    };

    mockUseGetUserProfile.mockReturnValue({
      data: mockParentProfile,
      isLoading: false,
      error: null
    } as any);

    render(
      <TestWrapper>
        <UserProfileModal {...parentProps} />
      </TestWrapper>
    );

    // Check basic info
    expect(screen.getByText('家长用户 1')).toBeInTheDocument();
    expect(screen.getByText('家长用户')).toBeInTheDocument();
    expect(screen.getByText('上海')).toBeInTheDocument();

    // Check parent info
    expect(screen.getByText('需求信息')).toBeInTheDocument();
    expect(screen.getByText('小明')).toBeInTheDocument();
    expect(screen.getByText('8岁')).toBeInTheDocument();
    expect(screen.getByText('数学')).toBeInTheDocument();
    expect(screen.getByText('阅读')).toBeInTheDocument();
    expect(screen.getByText('¥300/小时')).toBeInTheDocument();
    expect(screen.getByText('线上服务')).toBeInTheDocument();
    expect(screen.getByText('希望为8岁的孩子找到合适的老师。')).toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', async () => {
    const user = userEvent.setup();
    const onCloseMock = vi.fn();

    mockUseGetUserProfile.mockReturnValue({
      data: mockProfessionalProfile,
      isLoading: false,
      error: null
    } as any);

    render(
      <TestWrapper>
        <UserProfileModal {...defaultProps} onClose={onCloseMock} />
      </TestWrapper>
    );

    const closeButton = screen.getByRole('button', { name: /close/i });
    await user.click(closeButton);

    expect(onCloseMock).toHaveBeenCalledOnce();
  });

  it('displays correct modal title', () => {
    mockUseGetUserProfile.mockReturnValue({
      data: mockProfessionalProfile,
      isLoading: false,
      error: null
    } as any);

    render(
      <TestWrapper>
        <UserProfileModal {...defaultProps} />
      </TestWrapper>
    );

    expect(screen.getByText('用户资料')).toBeInTheDocument();
  });

  it('calls useGetUserProfile with correct userId', () => {
    mockUseGetUserProfile.mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null
    } as any);

    render(
      <TestWrapper>
        <UserProfileModal {...defaultProps} userId="test-user-123" />
      </TestWrapper>
    );

    expect(mockUseGetUserProfile).toHaveBeenCalledWith('test-user-123');
  });

  it('does not render when isOpen is false', () => {
    mockUseGetUserProfile.mockReturnValue({
      data: mockProfessionalProfile,
      isLoading: false,
      error: null
    } as any);

    render(
      <TestWrapper>
        <UserProfileModal {...defaultProps} isOpen={false} />
      </TestWrapper>
    );

    expect(screen.queryByText('用户资料')).not.toBeInTheDocument();
  });

  it('handles missing professional info gracefully', () => {
    const profileWithoutProfessionalInfo = {
      ...mockProfessionalProfile,
      professionalInfo: undefined
    };

    mockUseGetUserProfile.mockReturnValue({
      data: profileWithoutProfessionalInfo,
      isLoading: false,
      error: null
    } as any);

    render(
      <TestWrapper>
        <UserProfileModal {...defaultProps} />
      </TestWrapper>
    );

    expect(screen.getByText('专业老师 1')).toBeInTheDocument();
    expect(screen.queryByText('专业信息')).not.toBeInTheDocument();
  });

  it('handles missing parent info gracefully', () => {
    const profileWithoutParentInfo = {
      ...mockParentProfile,
      parentInfo: undefined
    };

    const parentProps = {
      ...defaultProps,
      userId: 'parent-1',
      userRole: 'parent' as const
    };

    mockUseGetUserProfile.mockReturnValue({
      data: profileWithoutParentInfo,
      isLoading: false,
      error: null
    } as any);

    render(
      <TestWrapper>
        <UserProfileModal {...parentProps} />
      </TestWrapper>
    );

    expect(screen.getByText('家长用户 1')).toBeInTheDocument();
    expect(screen.queryByText('需求信息')).not.toBeInTheDocument();
  });
});