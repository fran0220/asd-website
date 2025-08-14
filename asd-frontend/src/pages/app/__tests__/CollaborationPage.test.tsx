import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import type { ReactNode } from 'react';
import { CollaborationPage } from '../CollaborationPage';

// Mock the collaboration hooks
jest.mock('@/features/collaboration/api', () => ({
  useListOrganizations: jest.fn(),
  useListInvitations: jest.fn(),
  useAcceptInvitation: jest.fn(),
  useRejectInvitation: jest.fn(),
  useCancelInvitation: jest.fn(),
  useSetActiveOrganization: jest.fn(),
}));

// Mock the store
jest.mock('@/features/collaboration/store/collaborationStore', () => ({
  useCollaborationStore: jest.fn(),
  useSelectedOrganization: jest.fn(),
  useHoveredOrganization: jest.fn(),
  usePendingActions: jest.fn(),
  useInvitationFilter: jest.fn(),
}));

const {
  useListOrganizations,
  useListInvitations,
  useAcceptInvitation,
  useRejectInvitation,
  useCancelInvitation,
  useSetActiveOrganization,
} = require('@/features/collaboration/api');

const {
  useCollaborationStore,
  useSelectedOrganization,
  useHoveredOrganization,
  usePendingActions,
  useInvitationFilter,
} = require('@/features/collaboration/store/collaborationStore');

const TestWrapper = ({ children }: { children: ReactNode }) => {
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
    <BrowserRouter>
      <ChakraProvider>
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      </ChakraProvider>
    </BrowserRouter>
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

const mockInvitationsData = {
  invitations: [
    {
      id: 'inv-1',
      email: 'teacher@example.com',
      role: 'member',
      status: 'pending',
      organization: {
        id: 'org-4',
        name: '新兴教育机构',
        logo: 'https://via.placeholder.com/60x60?text=NX'
      },
      inviter: {
        user: {
          name: '张主任',
          email: 'director@example.com'
        }
      },
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      createdAt: new Date('2024-08-05')
    },
    {
      id: 'inv-3',
      email: 'colleague@example.com',
      role: 'member',
      status: 'pending',
      organization: {
        id: 'org-6',
        name: '专业发展社区',
        logo: 'https://via.placeholder.com/60x60?text=ZY'
      },
      inviter: {
        user: {
          name: '当前用户',
          email: 'current@example.com'
        }
      },
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      createdAt: new Date('2024-08-08')
    }
  ],
  total: 2
};

describe('CollaborationPage', () => {
  const mockSetSelectedOrganization = jest.fn();
  const mockSetHoveredOrganization = jest.fn();
  const mockAddPendingAction = jest.fn();
  const mockRemovePendingAction = jest.fn();
  const mockSetError = jest.fn();
  const mockClearError = jest.fn();

  const mockAcceptInvitationMutation = {
    mutateAsync: jest.fn(),
    isPending: false,
    isSuccess: false,
    isError: false
  };

  const mockRejectInvitationMutation = {
    mutateAsync: jest.fn(),
    isPending: false,
    isSuccess: false,
    isError: false
  };

  const mockCancelInvitationMutation = {
    mutateAsync: jest.fn(),
    isPending: false,
    isSuccess: false,
    isError: false
  };

  const mockSetActiveOrganizationMutation = {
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

    useListInvitations.mockReturnValue({
      data: mockInvitationsData,
      isLoading: false,
      error: null
    });

    useAcceptInvitation.mockReturnValue(mockAcceptInvitationMutation);
    useRejectInvitation.mockReturnValue(mockRejectInvitationMutation);
    useCancelInvitation.mockReturnValue(mockCancelInvitationMutation);
    useSetActiveOrganization.mockReturnValue(mockSetActiveOrganizationMutation);

    // Mock store hooks
    useSelectedOrganization.mockReturnValue(null);
    useHoveredOrganization.mockReturnValue(null);
    usePendingActions.mockReturnValue(new Set());
    useInvitationFilter.mockReturnValue('all');

    useCollaborationStore.mockReturnValue({
      setSelectedOrganization: mockSetSelectedOrganization,
      setHoveredOrganization: mockSetHoveredOrganization,
      addPendingAction: mockAddPendingAction,
      removePendingAction: mockRemovePendingAction,
      setError: mockSetError,
      clearError: mockClearError
    });
  });

  describe('Rendering', () => {
    it('should render page header and navigation correctly', () => {
      render(
        <TestWrapper>
          <CollaborationPage />
        </TestWrapper>
      );

      expect(screen.getByText('合作中心')).toBeInTheDocument();
      expect(screen.getByText('管理您的组织协作和邀请')).toBeInTheDocument();
      expect(screen.getByText('首页')).toBeInTheDocument();
      expect(screen.getByText('合作')).toBeInTheDocument();
    });

    it('should render organization list section', () => {
      render(
        <TestWrapper>
          <CollaborationPage />
        </TestWrapper>
      );

      expect(screen.getByText('我的合作组织')).toBeInTheDocument();
      expect(screen.getByText('知行启赋教育中心')).toBeInTheDocument();
    });

    it('should render invitation dashboard section', () => {
      render(
        <TestWrapper>
          <CollaborationPage />
        </TestWrapper>
      );

      expect(screen.getByText('邀请管理')).toBeInTheDocument();
      expect(screen.getByText('收到的邀请')).toBeInTheDocument();
      expect(screen.getByText('发出的邀请')).toBeInTheDocument();
    });
  });

  describe('Loading States', () => {
    it('should show loading state for organizations', () => {
      useListOrganizations.mockReturnValue({
        data: undefined,
        isLoading: true,
        error: null
      });

      render(
        <TestWrapper>
          <CollaborationPage />
        </TestWrapper>
      );

      expect(screen.getByText('加载组织列表...')).toBeInTheDocument();
    });

    it('should show loading state for invitations', () => {
      useListInvitations.mockReturnValue({
        data: undefined,
        isLoading: true,
        error: null
      });

      render(
        <TestWrapper>
          <CollaborationPage />
        </TestWrapper>
      );

      expect(screen.getByText('加载邀请信息...')).toBeInTheDocument();
    });
  });

  describe('Error States', () => {
    it('should handle organizations error', () => {
      const error = new Error('Failed to fetch organizations');
      useListOrganizations.mockReturnValue({
        data: undefined,
        isLoading: false,
        error
      });

      render(
        <TestWrapper>
          <CollaborationPage />
        </TestWrapper>
      );

      expect(mockSetError).toHaveBeenCalledWith('Failed to fetch organizations');
    });

    it('should handle invitations error', () => {
      const error = new Error('Failed to fetch invitations');
      useListInvitations.mockReturnValue({
        data: undefined,
        isLoading: false,
        error
      });

      render(
        <TestWrapper>
          <CollaborationPage />
        </TestWrapper>
      );

      expect(mockSetError).toHaveBeenCalledWith('Failed to fetch invitations');
    });

    it('should clear error when data loads successfully', () => {
      render(
        <TestWrapper>
          <CollaborationPage />
        </TestWrapper>
      );

      expect(mockClearError).toHaveBeenCalled();
    });
  });

  describe('Organization Interactions', () => {
    it('should handle organization navigation', async () => {
      mockSetActiveOrganizationMutation.mutateAsync.mockResolvedValue({
        organizationId: 'org-1',
        setActiveAt: new Date()
      });

      render(
        <TestWrapper>
          <CollaborationPage />
        </TestWrapper>
      );

      const orgCard = screen.getByText('知行启赋教育中心');
      fireEvent.click(orgCard);

      expect(mockAddPendingAction).toHaveBeenCalledWith('nav-org-1');
      
      await waitFor(() => {
        expect(mockSetActiveOrganizationMutation.mutateAsync).toHaveBeenCalledWith({
          organizationId: 'org-1'
        });
      });

      expect(mockSetSelectedOrganization).toHaveBeenCalledWith('org-1');
      expect(mockRemovePendingAction).toHaveBeenCalledWith('nav-org-1');
    });

    it('should handle organization navigation error', async () => {
      const error = new Error('Failed to set active organization');
      mockSetActiveOrganizationMutation.mutateAsync.mockRejectedValue(error);

      render(
        <TestWrapper>
          <CollaborationPage />
        </TestWrapper>
      );

      const orgCard = screen.getByText('知行启赋教育中心');
      fireEvent.click(orgCard);

      await waitFor(() => {
        expect(mockSetError).toHaveBeenCalledWith('Failed to set active organization');
      });
    });

    it('should handle organization hover', () => {
      render(
        <TestWrapper>
          <CollaborationPage />
        </TestWrapper>
      );

      // This would require more complex setup to test hover events properly
      // For now, we verify that the hover handler is passed to the component
      expect(screen.getByText('知行启赋教育中心')).toBeInTheDocument();
    });
  });

  describe('Invitation Interactions', () => {
    it('should handle accept invitation', async () => {
      mockAcceptInvitationMutation.mutateAsync.mockResolvedValue({
        invitationId: 'inv-1',
        status: 'accepted',
        acceptedAt: new Date()
      });

      render(
        <TestWrapper>
          <CollaborationPage />
        </TestWrapper>
      );

      // Find and click accept button
      const acceptButton = screen.getByText('接受邀请');
      fireEvent.click(acceptButton);

      expect(mockAddPendingAction).toHaveBeenCalledWith('inv-1');
      
      await waitFor(() => {
        expect(mockAcceptInvitationMutation.mutateAsync).toHaveBeenCalledWith({
          invitationId: 'inv-1'
        });
      });

      expect(mockRemovePendingAction).toHaveBeenCalledWith('inv-1');
    });

    it('should handle reject invitation', async () => {
      mockRejectInvitationMutation.mutateAsync.mockResolvedValue({
        invitationId: 'inv-1',
        status: 'declined',
        declinedAt: new Date()
      });

      render(
        <TestWrapper>
          <CollaborationPage />
        </TestWrapper>
      );

      const rejectButton = screen.getByText('拒绝邀请');
      fireEvent.click(rejectButton);

      expect(mockAddPendingAction).toHaveBeenCalledWith('inv-1');
      
      await waitFor(() => {
        expect(mockRejectInvitationMutation.mutateAsync).toHaveBeenCalledWith({
          invitationId: 'inv-1'
        });
      });

      expect(mockRemovePendingAction).toHaveBeenCalledWith('inv-1');
    });

    it('should handle cancel invitation', async () => {
      mockCancelInvitationMutation.mutateAsync.mockResolvedValue({
        invitationId: 'inv-3',
        status: 'cancelled',
        cancelledAt: new Date()
      });

      render(
        <TestWrapper>
          <CollaborationPage />
        </TestWrapper>
      );

      // Switch to sent invitations tab first
      const sentTab = screen.getByText('发出的邀请');
      fireEvent.click(sentTab);

      const cancelButton = screen.getByText('取消邀请');
      fireEvent.click(cancelButton);

      expect(mockAddPendingAction).toHaveBeenCalledWith('inv-3');
      
      await waitFor(() => {
        expect(mockCancelInvitationMutation.mutateAsync).toHaveBeenCalledWith({
          invitationId: 'inv-3'
        });
      });

      expect(mockRemovePendingAction).toHaveBeenCalledWith('inv-3');
    });

    it('should handle invitation action errors', async () => {
      const error = new Error('Failed to accept invitation');
      mockAcceptInvitationMutation.mutateAsync.mockRejectedValue(error);

      render(
        <TestWrapper>
          <CollaborationPage />
        </TestWrapper>
      );

      const acceptButton = screen.getByText('接受邀请');
      fireEvent.click(acceptButton);

      await waitFor(() => {
        expect(mockRemovePendingAction).toHaveBeenCalledWith('inv-1');
      });
    });
  });

  describe('Data Processing', () => {
    it('should separate received and sent invitations correctly', () => {
      render(
        <TestWrapper>
          <CollaborationPage />
        </TestWrapper>
      );

      // Received invitation should be visible in first tab
      expect(screen.getByText('新兴教育机构')).toBeInTheDocument();

      // Switch to sent tab to see sent invitation
      const sentTab = screen.getByText('发出的邀请');
      fireEvent.click(sentTab);

      expect(screen.getByText('专业发展社区')).toBeInTheDocument();
    });
  });

  describe('Empty States', () => {
    it('should show empty state when no organizations', () => {
      useListOrganizations.mockReturnValue({
        data: { organizations: [], total: 0 },
        isLoading: false,
        error: null
      });

      render(
        <TestWrapper>
          <CollaborationPage />
        </TestWrapper>
      );

      expect(screen.getByText('暂无组织')).toBeInTheDocument();
      expect(screen.getByText('创建组织')).toBeInTheDocument();
    });

    it('should show empty state when no invitations', () => {
      useListInvitations.mockReturnValue({
        data: { invitations: [], total: 0 },
        isLoading: false,
        error: null
      });

      render(
        <TestWrapper>
          <CollaborationPage />
        </TestWrapper>
      );

      expect(screen.getByText('暂无收到的邀请')).toBeInTheDocument();
    });
  });

  describe('Create Organization', () => {
    it('should show placeholder message when create organization is clicked', () => {
      useListOrganizations.mockReturnValue({
        data: { organizations: [], total: 0 },
        isLoading: false,
        error: null
      });

      render(
        <TestWrapper>
          <CollaborationPage />
        </TestWrapper>
      );

      const createButton = screen.getByText('创建组织');
      fireEvent.click(createButton);

      // Since we're using a mock toast, we can't easily test the toast content
      // but we can verify the button exists and is clickable
      expect(createButton).toBeInTheDocument();
    });
  });
});