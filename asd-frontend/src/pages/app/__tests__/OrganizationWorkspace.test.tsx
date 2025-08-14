import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';
import type { ReactNode } from 'react';
import { OrganizationWorkspace } from '../OrganizationWorkspace';

// Mock the collaboration hooks
jest.mock('@/features/collaboration/api', () => ({
  useListOrganizations: jest.fn(),
  useGetOrganizationMembers: jest.fn(),
  useUpdateMemberRole: jest.fn(),
  useRemoveMember: jest.fn(),
  useInviteMember: jest.fn(),
}));

// Mock the workspace store
jest.mock('@/features/collaboration/store/workspaceStore', () => ({
  useWorkspaceStore: jest.fn(),
  useInviteModalOpen: jest.fn(),
  useMemberActionLoading: jest.fn(),
}));

const {
  useListOrganizations,
  useGetOrganizationMembers,
  useUpdateMemberRole,
  useRemoveMember,
  useInviteMember,
} = require('@/features/collaboration/api');

const {
  useWorkspaceStore,
  useInviteModalOpen,
  useMemberActionLoading,
} = require('@/features/collaboration/store/workspaceStore');

const TestWrapper = ({ children, organizationId = 'org-1' }: { children: ReactNode; organizationId?: string }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  });

  return (
    <MemoryRouter initialEntries={[`/app/organization/${organizationId}`]}>
      <ChakraProvider>
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      </ChakraProvider>
    </MemoryRouter>
  );
};

const mockOrganizationsData = {
  organizations: [
    {
      organization: {
        id: 'org-1',
        name: '知行启赋教育中心',
        slug: 'zhixing-qifu-center',
        logo: 'https://via.placeholder.com/80x80?text=ZQ',
        createdAt: new Date('2024-01-15'),
        metadata: {
          description: '专注儿童特殊需求教育的专业机构'
        }
      },
      membership: {
        role: 'owner',
        joinedAt: new Date('2024-01-15')
      }
    }
  ],
  total: 1
};

const mockMembersData = {
  members: [
    {
      id: 'member-1',
      userId: 'user-1',
      organizationId: 'org-1',
      role: 'owner',
      createdAt: new Date('2024-01-15'),
      user: {
        id: 'user-1',
        name: '李主任',
        email: 'director@example.com',
        image: 'https://via.placeholder.com/80x80?text=李'
      }
    },
    {
      id: 'member-2',
      userId: 'user-2',
      organizationId: 'org-1',
      role: 'admin',
      createdAt: new Date('2024-02-10'),
      user: {
        id: 'user-2',
        name: '张老师',
        email: 'teacher.zhang@example.com'
      }
    }
  ],
  total: 2
};

describe('OrganizationWorkspace', () => {
  const mockSetInviteModalOpen = jest.fn();
  const mockAddMemberAction = jest.fn();
  const mockRemoveMemberAction = jest.fn();
  const mockSetError = jest.fn();
  const mockClearError = jest.fn();

  const mockUpdateMemberRoleMutation = {
    mutateAsync: jest.fn(),
    isPending: false,
    isSuccess: false,
    isError: false
  };

  const mockRemoveMemberMutation = {
    mutateAsync: jest.fn(),
    isPending: false,
    isSuccess: false,
    isError: false
  };

  const mockInviteMemberMutation = {
    mutateAsync: jest.fn(),
    isPending: false,
    isSuccess: false,
    isError: false
  };

  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();

    // Mock API hooks
    useListOrganizations.mockReturnValue({
      data: mockOrganizationsData,
      isLoading: false,
      error: null
    });

    useGetOrganizationMembers.mockReturnValue({
      data: mockMembersData,
      isLoading: false,
      error: null
    });

    useUpdateMemberRole.mockReturnValue(mockUpdateMemberRoleMutation);
    useRemoveMember.mockReturnValue(mockRemoveMemberMutation);
    useInviteMember.mockReturnValue(mockInviteMemberMutation);

    // Mock store hooks
    useInviteModalOpen.mockReturnValue(false);
    useMemberActionLoading.mockReturnValue(new Set());

    useWorkspaceStore.mockReturnValue({
      setInviteModalOpen: mockSetInviteModalOpen,
      addMemberAction: mockAddMemberAction,
      removeMemberAction: mockRemoveMemberAction,
      setError: mockSetError,
      clearError: mockClearError
    });
  });

  describe('Rendering', () => {
    it('should render organization header correctly', () => {
      render(
        <TestWrapper>
          <OrganizationWorkspace />
        </TestWrapper>
      );

      expect(screen.getByText('知行启赋教育中心')).toBeInTheDocument();
      expect(screen.getByText('组织工作空间 - 协作管理中心')).toBeInTheDocument();
      expect(screen.getByText('组织者')).toBeInTheDocument();
      expect(screen.getByText('专注儿童特殊需求教育的专业机构')).toBeInTheDocument();
    });

    it('should render breadcrumb navigation', () => {
      render(
        <TestWrapper>
          <OrganizationWorkspace />
        </TestWrapper>
      );

      expect(screen.getByText('首页')).toBeInTheDocument();
      expect(screen.getByText('合作')).toBeInTheDocument();
      expect(screen.getByText('知行启赋教育中心')).toBeInTheDocument();
    });

    it('should render workspace tabs', () => {
      render(
        <TestWrapper>
          <OrganizationWorkspace />
        </TestWrapper>
      );

      expect(screen.getByText('成员管理')).toBeInTheDocument();
      expect(screen.getByText('课程市场')).toBeInTheDocument();
      expect(screen.getByText('财务管理')).toBeInTheDocument();
      expect(screen.getAllByText('即将推出')).toHaveLength(2);
    });

    it('should render back button', () => {
      render(
        <TestWrapper>
          <OrganizationWorkspace />
        </TestWrapper>
      );

      expect(screen.getByText('返回合作中心')).toBeInTheDocument();
    });
  });

  describe('Loading States', () => {
    it('should show loading state when organizations are loading', () => {
      useListOrganizations.mockReturnValue({
        data: undefined,
        isLoading: true,
        error: null
      });

      render(
        <TestWrapper>
          <OrganizationWorkspace />
        </TestWrapper>
      );

      expect(screen.getByText('加载工作空间...')).toBeInTheDocument();
    });
  });

  describe('Error States', () => {
    it('should handle organizations loading error', () => {
      useListOrganizations.mockReturnValue({
        data: undefined,
        isLoading: false,
        error: new Error('Failed to load organizations')
      });

      render(
        <TestWrapper>
          <OrganizationWorkspace />
        </TestWrapper>
      );

      expect(screen.getByText('加载失败')).toBeInTheDocument();
      expect(screen.getByText('Failed to load organizations')).toBeInTheDocument();
    });

    it('should show organization not found message', () => {
      useListOrganizations.mockReturnValue({
        data: { organizations: [], total: 0 },
        isLoading: false,
        error: null
      });

      render(
        <TestWrapper organizationId="nonexistent">
          <OrganizationWorkspace />
        </TestWrapper>
      );

      expect(screen.getByText('工作空间不存在')).toBeInTheDocument();
      expect(screen.getByText('您无权访问此工作空间，或工作空间不存在。')).toBeInTheDocument();
    });
  });

  describe('Member Management Tab', () => {
    it('should render member management tab content', () => {
      render(
        <TestWrapper>
          <OrganizationWorkspace />
        </TestWrapper>
      );

      // Should render MemberManagementTab component
      expect(screen.getByText('组织成员')).toBeInTheDocument();
      expect(screen.getByText('管理组织成员和权限设置')).toBeInTheDocument();
    });

    it('should show invite member button for users with management permissions', () => {
      render(
        <TestWrapper>
          <OrganizationWorkspace />
        </TestWrapper>
      );

      expect(screen.getByText('邀请成员')).toBeInTheDocument();
    });

    it('should open invite modal when invite button is clicked', () => {
      render(
        <TestWrapper>
          <OrganizationWorkspace />
        </TestWrapper>
      );

      const inviteButton = screen.getByText('邀请成员');
      fireEvent.click(inviteButton);

      expect(mockSetInviteModalOpen).toHaveBeenCalledWith(true);
    });
  });

  describe('Member Actions', () => {
    it('should handle member role update', async () => {
      mockUpdateMemberRoleMutation.mutateAsync.mockResolvedValue({
        memberId: 'member-2',
        newRole: 'admin',
        updatedAt: new Date()
      });

      render(
        <TestWrapper>
          <OrganizationWorkspace />
        </TestWrapper>
      );

      // Simulate calling the update role handler
      const workspaceInstance = useWorkspaceStore.mock.results[0].value;
      
      // This would be called by the MemberCard component
      await workspaceInstance.handleUpdateMemberRole?.('member-2', 'admin');

      expect(mockAddMemberAction).toHaveBeenCalledWith('member-2');
      expect(mockUpdateMemberRoleMutation.mutateAsync).toHaveBeenCalledWith({
        memberId: 'member-2',
        newRole: 'admin',
        organizationId: 'org-1'
      });
    });

    it('should handle member removal', async () => {
      mockRemoveMemberMutation.mutateAsync.mockResolvedValue({
        memberId: 'member-2',
        removedAt: new Date()
      });

      render(
        <TestWrapper>
          <OrganizationWorkspace />
        </TestWrapper>
      );

      // This would be called by the MemberCard component
      const workspaceInstance = useWorkspaceStore.mock.results[0].value;
      await workspaceInstance.handleRemoveMember?.('member-2');

      expect(mockAddMemberAction).toHaveBeenCalledWith('member-2');
      expect(mockRemoveMemberMutation.mutateAsync).toHaveBeenCalledWith({
        memberIdOrEmail: 'member-2',
        organizationId: 'org-1'
      });
    });

    it('should handle member invitation', async () => {
      mockInviteMemberMutation.mutateAsync.mockResolvedValue({
        invitationId: 'inv-123',
        email: 'newmember@example.com',
        role: 'member',
        organizationId: 'org-1',
        invitedAt: new Date()
      });

      render(
        <TestWrapper>
          <OrganizationWorkspace />
        </TestWrapper>
      );

      // This would be called by the InviteMemberModal
      const workspaceInstance = useWorkspaceStore.mock.results[0].value;
      await workspaceInstance.handleInviteMemberSubmit?.({
        email: 'newmember@example.com',
        role: 'member'
      });

      expect(mockInviteMemberMutation.mutateAsync).toHaveBeenCalledWith({
        email: 'newmember@example.com',
        role: 'member',
        organizationId: 'org-1'
      });
    });
  });

  describe('Member Data Display', () => {
    it('should display member information correctly', () => {
      render(
        <TestWrapper>
          <OrganizationWorkspace />
        </TestWrapper>
      );

      expect(screen.getByText('李主任')).toBeInTheDocument();
      expect(screen.getByText('director@example.com')).toBeInTheDocument();
      expect(screen.getByText('张老师')).toBeInTheDocument();
      expect(screen.getByText('teacher.zhang@example.com')).toBeInTheDocument();
    });

    it('should show correct member count', () => {
      render(
        <TestWrapper>
          <OrganizationWorkspace />
        </TestWrapper>
      );

      expect(screen.getByText('共 2 名成员')).toBeInTheDocument();
    });
  });

  describe('Invite Member Modal', () => {
    it('should render invite member modal when open', () => {
      useInviteModalOpen.mockReturnValue(true);

      render(
        <TestWrapper>
          <OrganizationWorkspace />
        </TestWrapper>
      );

      expect(screen.getByText('邀请新成员')).toBeInTheDocument();
      expect(screen.getByText('邀请加入: 知行启赋教育中心')).toBeInTheDocument();
    });

    it('should not render invite member modal when closed', () => {
      useInviteModalOpen.mockReturnValue(false);

      render(
        <TestWrapper>
          <OrganizationWorkspace />
        </TestWrapper>
      );

      expect(screen.queryByText('邀请新成员')).not.toBeInTheDocument();
    });
  });

  describe('Role-based UI', () => {
    it('should show appropriate content for owner role', () => {
      render(
        <TestWrapper>
          <OrganizationWorkspace />
        </TestWrapper>
      );

      expect(screen.getByText('组织者')).toBeInTheDocument();
      expect(screen.getByText('邀请成员')).toBeInTheDocument();
    });

    it('should show appropriate content for admin role', () => {
      const adminOrgData = {
        ...mockOrganizationsData,
        organizations: [{
          ...mockOrganizationsData.organizations[0],
          membership: {
            role: 'admin',
            joinedAt: new Date('2024-01-20')
          }
        }]
      };

      useListOrganizations.mockReturnValue({
        data: adminOrgData,
        isLoading: false,
        error: null
      });

      render(
        <TestWrapper>
          <OrganizationWorkspace />
        </TestWrapper>
      );

      expect(screen.getByText('管理员')).toBeInTheDocument();
      expect(screen.getByText('邀请成员')).toBeInTheDocument();
    });

    it('should show restricted content for member role', () => {
      const memberOrgData = {
        ...mockOrganizationsData,
        organizations: [{
          ...mockOrganizationsData.organizations[0],
          membership: {
            role: 'member',
            joinedAt: new Date('2024-01-25')
          }
        }]
      };

      useListOrganizations.mockReturnValue({
        data: memberOrgData,
        isLoading: false,
        error: null
      });

      render(
        <TestWrapper>
          <OrganizationWorkspace />
        </TestWrapper>
      );

      expect(screen.getByText('成员')).toBeInTheDocument();
      // Member role should not see invite button
      expect(screen.queryByText('邀请成员')).not.toBeInTheDocument();
    });
  });

  describe('Navigation Integration', () => {
    it('should handle navigation back to collaboration page', () => {
      render(
        <TestWrapper>
          <OrganizationWorkspace />
        </TestWrapper>
      );

      const backButton = screen.getByText('返回合作中心');
      expect(backButton).toHaveAttribute('href', '/app/collaboration');
    });
  });

  describe('Accessibility', () => {
    it('should have proper heading hierarchy', () => {
      render(
        <TestWrapper>
          <OrganizationWorkspace />
        </TestWrapper>
      );

      const mainHeading = screen.getByRole('heading', { level: 1 });
      expect(mainHeading).toHaveTextContent('知行启赋教育中心');

      const subHeadings = screen.getAllByRole('heading', { level: 3 });
      expect(subHeadings).toHaveLength(1);
      expect(subHeadings[0]).toHaveTextContent('组织成员');
    });

    it('should have accessible tab navigation', () => {
      render(
        <TestWrapper>
          <OrganizationWorkspace />
        </TestWrapper>
      );

      const tablist = screen.getByRole('tablist');
      expect(tablist).toBeInTheDocument();

      const tabs = screen.getAllByRole('tab');
      expect(tabs).toHaveLength(3);
      expect(tabs[0]).toHaveAccessibleName(/成员管理/);
      expect(tabs[1]).toHaveAccessibleName(/课程市场/);
      expect(tabs[2]).toHaveAccessibleName(/财务管理/);
    });
  });
});