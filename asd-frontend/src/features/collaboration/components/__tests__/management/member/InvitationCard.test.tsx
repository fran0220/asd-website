import { render, screen, fireEvent } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { InvitationCard } from '../InvitationCard';
import type { InvitationWithDetails } from '../../types';

const TestWrapper = ({ children }: { children: ReactNode }) => (
  <ChakraProvider>
    {children}
  </ChakraProvider>
);

const createMockInvitation = (overrides?: Partial<InvitationWithDetails>): InvitationWithDetails => ({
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
  expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
  createdAt: new Date('2024-08-05'),
  ...overrides
});

describe('InvitationCard', () => {
  const mockOnAccept = jest.fn();
  const mockOnReject = jest.fn();
  const mockOnCancel = jest.fn();

  beforeEach(() => {
    mockOnAccept.mockClear();
    mockOnReject.mockClear();
    mockOnCancel.mockClear();
  });

  describe('Rendering', () => {
    it('should render invitation information correctly', () => {
      const invitation = createMockInvitation();
      
      render(
        <TestWrapper>
          <InvitationCard
            invitation={invitation}
            type="received"
            onAccept={mockOnAccept}
            onReject={mockOnReject}
          />
        </TestWrapper>
      );

      expect(screen.getByText('新兴教育机构')).toBeInTheDocument();
      expect(screen.getByText('成员')).toBeInTheDocument();
      expect(screen.getByText('待处理')).toBeInTheDocument();
      expect(screen.getByText('邀请邮箱: teacher@example.com')).toBeInTheDocument();
      expect(screen.getByText('邀请人: 张主任 (director@example.com)')).toBeInTheDocument();
    });

    it('should render different content for sent invitations', () => {
      const invitation = createMockInvitation();
      
      render(
        <TestWrapper>
          <InvitationCard
            invitation={invitation}
            type="sent"
            onCancel={mockOnCancel}
          />
        </TestWrapper>
      );

      expect(screen.getByText('邀请对象: teacher@example.com')).toBeInTheDocument();
    });

    it('should show avatar with organization logo', () => {
      const invitation = createMockInvitation();
      
      render(
        <TestWrapper>
          <InvitationCard
            invitation={invitation}
            type="received"
          />
        </TestWrapper>
      );

      const avatar = screen.getByRole('img');
      expect(avatar).toHaveAttribute('src', 'https://via.placeholder.com/60x60?text=NX');
    });
  });

  describe('Status Display', () => {
    it('should display correct status badges and colors', () => {
      const statuses = [
        { status: 'pending', label: '待处理' },
        { status: 'accepted', label: '已接受' },
        { status: 'declined', label: '已拒绝' },
        { status: 'cancelled', label: '已取消' }
      ];

      statuses.forEach(({ status, label }) => {
        const invitation = createMockInvitation({ status });
        
        const { unmount } = render(
          <TestWrapper>
            <InvitationCard
              invitation={invitation}
              type="received"
            />
          </TestWrapper>
        );

        expect(screen.getByText(label)).toBeInTheDocument();
        unmount();
      });
    });

    it('should display role badges correctly', () => {
      const roles = [
        { role: 'owner', label: '组织者' },
        { role: 'admin', label: '管理员' },
        { role: 'member', label: '成员' }
      ];

      roles.forEach(({ role, label }) => {
        const invitation = createMockInvitation({ role });
        
        const { unmount } = render(
          <TestWrapper>
            <InvitationCard
              invitation={invitation}
              type="received"
            />
          </TestWrapper>
        );

        expect(screen.getByText(label)).toBeInTheDocument();
        unmount();
      });
    });
  });

  describe('Expiration Handling', () => {
    it('should show expired badge for expired invitations', () => {
      const expiredInvitation = createMockInvitation({
        expiresAt: new Date(Date.now() - 24 * 60 * 60 * 1000) // 1 day ago
      });
      
      render(
        <TestWrapper>
          <InvitationCard
            invitation={expiredInvitation}
            type="received"
          />
        </TestWrapper>
      );

      expect(screen.getByText('已过期')).toBeInTheDocument();
      expect(screen.getByText('此邀请已过期，无法再进行操作')).toBeInTheDocument();
    });

    it('should show expiration date for non-expired invitations', () => {
      const invitation = createMockInvitation();
      
      render(
        <TestWrapper>
          <InvitationCard
            invitation={invitation}
            type="received"
          />
        </TestWrapper>
      );

      expect(screen.getByText(/到期时间:/)).toBeInTheDocument();
    });

    it('should apply reduced opacity for expired invitations', () => {
      const expiredInvitation = createMockInvitation({
        status: 'pending',
        expiresAt: new Date(Date.now() - 24 * 60 * 60 * 1000)
      });
      
      const { container } = render(
        <TestWrapper>
          <InvitationCard
            invitation={expiredInvitation}
            type="received"
          />
        </TestWrapper>
      );

      const card = container.querySelector('.chakra-card');
      expect(card).toHaveStyle('opacity: 0.7');
    });
  });

  describe('Action Buttons', () => {
    it('should show accept/reject buttons for received pending invitations', () => {
      const invitation = createMockInvitation();
      
      render(
        <TestWrapper>
          <InvitationCard
            invitation={invitation}
            type="received"
            onAccept={mockOnAccept}
            onReject={mockOnReject}
          />
        </TestWrapper>
      );

      expect(screen.getByText('接受邀请')).toBeInTheDocument();
      expect(screen.getByText('拒绝邀请')).toBeInTheDocument();
    });

    it('should show cancel button for sent pending invitations', () => {
      const invitation = createMockInvitation();
      
      render(
        <TestWrapper>
          <InvitationCard
            invitation={invitation}
            type="sent"
            onCancel={mockOnCancel}
          />
        </TestWrapper>
      );

      expect(screen.getByText('取消邀请')).toBeInTheDocument();
    });

    it('should not show action buttons for expired invitations', () => {
      const expiredInvitation = createMockInvitation({
        expiresAt: new Date(Date.now() - 24 * 60 * 60 * 1000)
      });
      
      render(
        <TestWrapper>
          <InvitationCard
            invitation={expiredInvitation}
            type="received"
            onAccept={mockOnAccept}
            onReject={mockOnReject}
          />
        </TestWrapper>
      );

      expect(screen.queryByText('接受邀请')).not.toBeInTheDocument();
      expect(screen.queryByText('拒绝邀请')).not.toBeInTheDocument();
    });

    it('should not show action buttons for non-pending invitations', () => {
      const acceptedInvitation = createMockInvitation({ status: 'accepted' });
      
      render(
        <TestWrapper>
          <InvitationCard
            invitation={acceptedInvitation}
            type="received"
            onAccept={mockOnAccept}
            onReject={mockOnReject}
          />
        </TestWrapper>
      );

      expect(screen.queryByText('接受邀请')).not.toBeInTheDocument();
      expect(screen.queryByText('拒绝邀请')).not.toBeInTheDocument();
      expect(screen.getByText('此邀请已被接受')).toBeInTheDocument();
    });
  });

  describe('Button Interactions', () => {
    it('should call onAccept when accept button is clicked', () => {
      const invitation = createMockInvitation();
      
      render(
        <TestWrapper>
          <InvitationCard
            invitation={invitation}
            type="received"
            onAccept={mockOnAccept}
            onReject={mockOnReject}
          />
        </TestWrapper>
      );

      const acceptButton = screen.getByText('接受邀请');
      fireEvent.click(acceptButton);

      expect(mockOnAccept).toHaveBeenCalledWith('inv-1');
    });

    it('should call onReject when reject button is clicked', () => {
      const invitation = createMockInvitation();
      
      render(
        <TestWrapper>
          <InvitationCard
            invitation={invitation}
            type="received"
            onAccept={mockOnAccept}
            onReject={mockOnReject}
          />
        </TestWrapper>
      );

      const rejectButton = screen.getByText('拒绝邀请');
      fireEvent.click(rejectButton);

      expect(mockOnReject).toHaveBeenCalledWith('inv-1');
    });

    it('should call onCancel when cancel button is clicked', () => {
      const invitation = createMockInvitation();
      
      render(
        <TestWrapper>
          <InvitationCard
            invitation={invitation}
            type="sent"
            onCancel={mockOnCancel}
          />
        </TestWrapper>
      );

      const cancelButton = screen.getByText('取消邀请');
      fireEvent.click(cancelButton);

      expect(mockOnCancel).toHaveBeenCalledWith('inv-1');
    });

    it('should disable buttons when loading', () => {
      const invitation = createMockInvitation();
      
      render(
        <TestWrapper>
          <InvitationCard
            invitation={invitation}
            type="received"
            onAccept={mockOnAccept}
            onReject={mockOnReject}
            isLoading={true}
          />
        </TestWrapper>
      );

      const acceptButton = screen.getByText('接受邀请');
      const rejectButton = screen.getByText('拒绝邀请');

      expect(acceptButton).toBeDisabled();
      expect(rejectButton).toBeDisabled();
    });
  });

  describe('Date Formatting', () => {
    it('should format dates in Chinese locale', () => {
      const invitation = createMockInvitation({
        createdAt: new Date('2024-08-05')
      });
      
      render(
        <TestWrapper>
          <InvitationCard
            invitation={invitation}
            type="received"
          />
        </TestWrapper>
      );

      expect(screen.getByText(/创建时间: 2024/)).toBeInTheDocument();
    });
  });

  describe('Status Messages', () => {
    it('should show correct status message for accepted invitations', () => {
      const invitation = createMockInvitation({ status: 'accepted' });
      
      render(
        <TestWrapper>
          <InvitationCard
            invitation={invitation}
            type="received"
          />
        </TestWrapper>
      );

      expect(screen.getByText('此邀请已被接受')).toBeInTheDocument();
    });

    it('should show correct status message for declined invitations', () => {
      const invitation = createMockInvitation({ status: 'declined' });
      
      render(
        <TestWrapper>
          <InvitationCard
            invitation={invitation}
            type="received"
          />
        </TestWrapper>
      );

      expect(screen.getByText('此邀请已被拒绝')).toBeInTheDocument();
    });

    it('should show correct status message for cancelled invitations', () => {
      const invitation = createMockInvitation({ status: 'cancelled' });
      
      render(
        <TestWrapper>
          <InvitationCard
            invitation={invitation}
            type="received"
          />
        </TestWrapper>
      );

      expect(screen.getByText('此邀请已被取消')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have proper accessibility attributes', () => {
      const invitation = createMockInvitation();
      
      render(
        <TestWrapper>
          <InvitationCard
            invitation={invitation}
            type="received"
            onAccept={mockOnAccept}
            onReject={mockOnReject}
          />
        </TestWrapper>
      );

      const acceptButton = screen.getByText('接受邀请');
      const rejectButton = screen.getByText('拒绝邀请');

      expect(acceptButton).toBeInTheDocument();
      expect(rejectButton).toBeInTheDocument();
      expect(acceptButton).toHaveAttribute('type', 'button');
      expect(rejectButton).toHaveAttribute('type', 'button');
    });
  });
});