import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ChakraProvider } from '@chakra-ui/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';
import ProfilePage from '../ProfilePage';
import { system } from '../../../styles/theme';
import type { User } from '../../../types/auth';

// Mock hooks - declare these first
const mockUseAuth = vi.fn();
const mockUseUserProfile = vi.fn();
const mockUseProfessionalInfo = vi.fn();
const mockUseChildProfiles = vi.fn();
const mockUseCertificationStatus = vi.fn();

vi.mock('../../../hooks/useAuth', () => ({
  useAuth: () => mockUseAuth()
}));

// Mock dependencies
const mockUser: User = {
  id: 'user-123',
  email: 'test@example.com',
  name: '张三',
  image: 'https://example.com/avatar.jpg',
  emailVerified: true,
  createdAt: '2024-01-15T00:00:00.000Z',
  updatedAt: '2024-01-16T00:00:00.000Z'
};

vi.mock('../../../features/profile/hooks/useProfile', () => ({
  useUserProfile: () => mockUseUserProfile(),
  useProfessionalInfo: () => mockUseProfessionalInfo(),
  useChildProfiles: () => mockUseChildProfiles()
}));

vi.mock('../../../features/profile/api', () => ({
  useUpdateProfile: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useCreateChildProfile: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useUpdateChildProfile: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useCertificationStatus: () => mockUseCertificationStatus(),
  useUploadCertification: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useResubmitCertification: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useChangePassword: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useChangeEmail: () => ({ mutateAsync: vi.fn(), isPending: false })
}));

vi.mock('../../../features/profile/store/profileStore', () => ({
  useProfileSelectors: () => ({
    isAnyLoading: false,
    hasAnyError: false,
    allErrors: []
  })
}));

vi.mock('../../../features/profile/hooks/useUXEnhancements', () => ({
  useSuccessToasts: () => ({
    showSuccess: vi.fn(),
    showError: vi.fn()
  }),
  useConfirmDialog: () => ({
    isOpen: false,
    config: null,
    showConfirm: vi.fn(),
    handleConfirm: vi.fn(),
    handleCancel: vi.fn()
  }),
  useUnsavedChangesWarning: vi.fn(),
  useResponsiveBreakpoints: () => ({
    isMobile: false,
    isTablet: false,
    isDesktop: true
  }),
  useNetworkStatus: () => ({
    isOnline: true,
    isOffline: false
  })
}));

// Mock the loading feedback components
vi.mock('../../../features/profile/components/LoadingFeedback', () => ({
  SuccessFeedback: ({ children, ...props }: any) => <div data-testid="success-feedback" {...props}>{children}</div>,
  ErrorFeedback: ({ children, ...props }: any) => <div data-testid="error-feedback" {...props}>{children}</div>,
  AutoSaveIndicator: ({ children, ...props }: any) => <div data-testid="auto-save-indicator" {...props}>{children}</div>
}));

// Mock the profile page handlers
vi.mock('../../../features/profile/components/ProfilePageHandlers', () => ({
  useProfilePageState: () => ({
    hasUnsavedChanges: false,
    lastSaveTime: null,
    showSuccessMessage: false,
    showErrorMessage: false,
    feedbackMessage: '',
    setShowSuccessMessage: vi.fn(),
    setShowErrorMessage: vi.fn(),
    setIsCertificationUploadOpen: vi.fn()
  }),
  useProfilePageHandlers: () => ({
    handleEdit: vi.fn(),
    handleSave: vi.fn(),
    handleCancel: vi.fn()
  })
}));

// Mock the profile page components
vi.mock('../../../features/profile/components/ProfilePageModals', () => ({
  default: ({ children, ...props }: any) => <div data-testid="profile-page-modals" {...props}>{children}</div>
}));

vi.mock('../../../features/profile/components/ProfilePageContent', () => ({
  default: ({ children, ...props }: any) => <div data-testid="profile-page-content" {...props}>{children}</div>
}));

vi.mock('../../../features/profile/components/ResponsiveProfileLayout', () => ({
  default: ({ children, title, subtitle, ...props }: any) => (
    <div data-testid="responsive-profile-layout" {...props}>
      <h1>{title}</h1>
      <p>{subtitle}</p>
      {children}
    </div>
  )
}));

// Test wrapper
const createTestWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <ChakraProvider value={system}>
        {children}
      </ChakraProvider>
    </QueryClientProvider>
  );
};

describe('ProfilePage Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Set up default mock returns
    mockUseAuth.mockReturnValue({
      user: mockUser,
      isLoading: false,
      error: null
    });

    mockUseUserProfile.mockReturnValue({
      data: {
        ...mockUser,
        role: 'parent',
        phone: '+86 138-0013-8000',
        address: '北京市朝阳区',
        bio: '关注孩子成长的家长'
      },
      isLoading: false,
      error: null
    });

    mockUseProfessionalInfo.mockReturnValue({
      data: null,
      isLoading: false,
      error: null
    });

    mockUseChildProfiles.mockReturnValue({
      data: [],
      isLoading: false,
      error: null
    });

    mockUseCertificationStatus.mockReturnValue({
      data: null,
      isLoading: false,
      error: null
    });
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('Page Rendering', () => {
    it('renders profile page for authenticated user', async () => {
      const Wrapper = createTestWrapper();
      render(<ProfilePage />, { wrapper: Wrapper });

      expect(screen.getByText('个人资料')).toBeInTheDocument();
      expect(screen.getByText('管理您的个人信息、专业资质和儿童档案')).toBeInTheDocument();
    });

    it('renders basic information section', async () => {
      const Wrapper = createTestWrapper();
      render(<ProfilePage />, { wrapper: Wrapper });

      expect(screen.getByText('基本信息')).toBeInTheDocument();
      expect(screen.getByText('张三')).toBeInTheDocument();
      expect(screen.getByText('test@example.com')).toBeInTheDocument();
    });

    it('does not render professional section for parent users', async () => {
      const Wrapper = createTestWrapper();
      render(<ProfilePage />, { wrapper: Wrapper });

      expect(screen.queryByText('专业信息')).not.toBeInTheDocument();
      expect(screen.queryByText('专业认证')).not.toBeInTheDocument();
    });

    it('renders child profiles section for parent users', async () => {
      const Wrapper = createTestWrapper();
      render(<ProfilePage />, { wrapper: Wrapper });

      expect(screen.getByText('儿童档案')).toBeInTheDocument();
    });

    it('shows placeholder when user role is not determined', async () => {
      mockUseUserProfile.mockReturnValue({
        data: { ...mockUser, role: undefined },
        isLoading: false,
        error: null
      });

      const Wrapper = createTestWrapper();
      render(<ProfilePage />, { wrapper: Wrapper });

      expect(screen.getByText('完善资料')).toBeInTheDocument();
      expect(screen.getByText('请完成注册流程以查看完整的个人资料功能')).toBeInTheDocument();
    });
  });

  describe('Professional User Experience', () => {
    beforeEach(() => {
      mockUseUserProfile.mockReturnValue({
        data: {
          ...mockUser,
          role: 'professional',
          phone: '+86 138-0013-8000',
          address: '上海市徐汇区',
          bio: '专业儿童心理咨询师'
        },
        isLoading: false,
        error: null
      });

      mockUseProfessionalInfo.mockReturnValue({
        data: {
          id: 'prof-123',
          userId: 'user-123',
          profession: '儿童心理咨询师',
          specialization: ['行为问题', '学习困难'],
          experience: 10,
          certificationStatus: 'approved',
          hourlyRate: 300,
          serviceMode: 'both',
          availability: '工作日 9:00-17:00',
          certificationDocuments: []
        },
        isLoading: false,
        error: null
      });

      mockUseCertificationStatus.mockReturnValue({
        data: {
          overallStatus: 'approved',
          documents: [],
          approvalDate: '2024-02-01T00:00:00.000Z'
        },
        isLoading: false,
        error: null
      });
    });

    it('renders professional sections for professional users', async () => {
      const Wrapper = createTestWrapper();
      render(<ProfilePage />, { wrapper: Wrapper });

      expect(screen.getByText('专业信息')).toBeInTheDocument();
      expect(screen.getByText('专业认证')).toBeInTheDocument();
      expect(screen.getByText('儿童心理咨询师')).toBeInTheDocument();
    });

    it('does not render child profiles section for professional users', async () => {
      const Wrapper = createTestWrapper();
      render(<ProfilePage />, { wrapper: Wrapper });

      expect(screen.queryByText('儿童档案')).not.toBeInTheDocument();
    });
  });

  describe('Loading States', () => {
    it('shows loading state when auth is loading', async () => {
      mockUseAuth.mockReturnValue({
        user: null,
        isLoading: true,
        error: null
      });

      const Wrapper = createTestWrapper();
      render(<ProfilePage />, { wrapper: Wrapper });

      expect(screen.getByText('加载中...')).toBeInTheDocument();
    });

    it('shows loading state when profile data is loading', async () => {
      mockUseAuth.mockReturnValue({
        user: mockUser,
        isLoading: false,
        error: null
      });

      mockUseUserProfile.mockReturnValue({
        data: null,
        isLoading: true,
        error: null
      });

      const Wrapper = createTestWrapper();
      render(<ProfilePage />, { wrapper: Wrapper });

      expect(screen.getByText('加载中...')).toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    it('shows error state when auth fails', async () => {
      mockUseAuth.mockReturnValue({
        user: null,
        isLoading: false,
        error: new Error('Authentication failed')
      });

      const Wrapper = createTestWrapper();
      render(<ProfilePage />, { wrapper: Wrapper });

      expect(screen.getByText('加载失败')).toBeInTheDocument();
      expect(screen.getByText('Authentication failed')).toBeInTheDocument();
    });

    it('shows error state when profile data fails to load', async () => {
      mockUseUserProfile.mockReturnValue({
        data: null,
        isLoading: false,
        error: new Error('Profile data failed to load')
      });

      const Wrapper = createTestWrapper();
      render(<ProfilePage />, { wrapper: Wrapper });

      expect(screen.getByText('加载失败')).toBeInTheDocument();
      expect(screen.getByText('Profile data failed to load')).toBeInTheDocument();
    });
  });

  describe('Modal Interactions', () => {
    it('opens edit profile modal when edit button is clicked', async () => {
      const user = userEvent.setup();
      const Wrapper = createTestWrapper();
      render(<ProfilePage />, { wrapper: Wrapper });

      const editButton = screen.getByRole('button', { name: /编辑/ });
      await user.click(editButton);

      expect(screen.getByText('编辑个人资料')).toBeInTheDocument();
    });

    it('opens change password modal from menu', async () => {
      const user = userEvent.setup();
      const Wrapper = createTestWrapper();
      render(<ProfilePage />, { wrapper: Wrapper });

      // Open more actions menu
      const moreButton = screen.getByRole('button', { name: /更多/ });
      await user.click(moreButton);

      // Click change password
      const changePasswordItem = screen.getByText('修改密码');
      await user.click(changePasswordItem);

      expect(screen.getByText('修改密码')).toBeInTheDocument();
    });

    it('opens change email modal from menu', async () => {
      const user = userEvent.setup();
      const Wrapper = createTestWrapper();
      render(<ProfilePage />, { wrapper: Wrapper });

      // Open more actions menu
      const moreButton = screen.getByRole('button', { name: /更多/ });
      await user.click(moreButton);

      // Click change email
      const changeEmailItem = screen.getByText('修改邮箱');
      await user.click(changeEmailItem);

      expect(screen.getByText('修改邮箱地址')).toBeInTheDocument();
    });
  });

  describe('Child Profile Management', () => {
    beforeEach(() => {
      mockUseChildProfiles.mockReturnValue({
        data: [
          {
            id: 'child-1',
            parentId: 'user-123',
            name: '小明',
            age: 8,
            gender: 'male',
            grade: '二年级',
            school: '实验小学',
            interests: ['足球', '绘画'],
            specialNeeds: '',
            createdAt: '2024-01-15T00:00:00.000Z',
            updatedAt: '2024-01-16T00:00:00.000Z'
          }
        ],
        isLoading: false,
        error: null
      });
    });

    it('displays child profiles for parent users', async () => {
      const Wrapper = createTestWrapper();
      render(<ProfilePage />, { wrapper: Wrapper });

      expect(screen.getByText('小明')).toBeInTheDocument();
      expect(screen.getByText('8岁')).toBeInTheDocument();
      expect(screen.getByText('二年级')).toBeInTheDocument();
    });

    it('opens add child modal when add button is clicked', async () => {
      const user = userEvent.setup();
      const Wrapper = createTestWrapper();
      render(<ProfilePage />, { wrapper: Wrapper });

      const addButton = screen.getByRole('button', { name: /添加儿童/ });
      await user.click(addButton);

      expect(screen.getByText('添加儿童档案')).toBeInTheDocument();
    });
  });

  describe('Responsive Behavior', () => {
    it('adapts layout for mobile devices', async () => {
      // Mock mobile breakpoint
      vi.mocked(require('../../../features/profile/hooks/useUXEnhancements').useResponsiveBreakpoints).mockReturnValue({
        isMobile: true,
        isTablet: false,
        isDesktop: false
      });

      const Wrapper = createTestWrapper();
      render(<ProfilePage />, { wrapper: Wrapper });

      // Should still render main content but with mobile layout
      expect(screen.getByText('个人资料')).toBeInTheDocument();
      expect(screen.getByText('基本信息')).toBeInTheDocument();
    });
  });

  describe('Auto-save Functionality', () => {
    it('displays auto-save indicator in header', async () => {
      const Wrapper = createTestWrapper();
      render(<ProfilePage />, { wrapper: Wrapper });

      // Should show auto-save status
      expect(screen.getByText(/未保存|已保存/)).toBeInTheDocument();
    });
  });

  describe('Network Status', () => {
    it('shows network status indicator', async () => {
      const Wrapper = createTestWrapper();
      render(<ProfilePage />, { wrapper: Wrapper });

      // Should show online status (mocked as online by default)
      expect(screen.getByText('在线')).toBeInTheDocument();
    });
  });

  describe('Form Integration', () => {
    it('handles successful profile update', async () => {
      const user = userEvent.setup();
      const mockUpdateProfile = vi.fn().mockResolvedValue({});
      
      // Mock the mutation hook to return our mock function
      vi.mocked(require('../../../features/profile/api').useUpdateProfile).mockReturnValue({
        mutateAsync: mockUpdateProfile,
        isPending: false
      });

      const Wrapper = createTestWrapper();
      render(<ProfilePage />, { wrapper: Wrapper });

      // Open edit modal
      const editButton = screen.getByRole('button', { name: /编辑/ });
      await user.click(editButton);

      // Fill form
      const nameInput = screen.getByLabelText(/姓名/);
      await user.clear(nameInput);
      await user.type(nameInput, '更新的姓名');

      // Submit form
      const submitButton = screen.getByRole('button', { name: /保存/ });
      await user.click(submitButton);

      // Should call update function
      await waitFor(() => {
        expect(mockUpdateProfile).toHaveBeenCalled();
      });
    });
  });

  describe('Accessibility', () => {
    it('has proper heading hierarchy', async () => {
      const Wrapper = createTestWrapper();
      render(<ProfilePage />, { wrapper: Wrapper });

      expect(screen.getByRole('heading', { name: '个人资料' })).toBeInTheDocument();
    });

    it('has accessible form elements', async () => {
      const user = userEvent.setup();
      const Wrapper = createTestWrapper();
      render(<ProfilePage />, { wrapper: Wrapper });

      // Open edit modal
      const editButton = screen.getByRole('button', { name: /编辑/ });
      await user.click(editButton);

      // Should have properly labeled form elements
      expect(screen.getByLabelText(/姓名/)).toBeInTheDocument();
    });

    it('has keyboard navigation support', async () => {
      const user = userEvent.setup();
      const Wrapper = createTestWrapper();
      render(<ProfilePage />, { wrapper: Wrapper });

      // Should be able to tab through interactive elements
      await user.tab();
      expect(screen.getByRole('button', { name: /编辑/ })).toHaveFocus();
    });
  });
});