import { render, screen, fireEvent } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { MemberCard } from '../MemberCard';
import type { MemberWithUser } from '../../types';

const TestWrapper = ({ children }: { children: ReactNode }) => (
  <ChakraProvider>
    {children}
  </ChakraProvider>
);

const createMockMember = (overrides?: Partial<MemberWithUser>): MemberWithUser => ({
  id: 'member-1',
  userId: 'user-1',
  organizationId: 'org-1',
  role: 'member',
  createdAt: new Date('2024-03-05'),
  user: {
    id: 'user-1',
    name: '张老师',
    email: 'teacher.zhang@example.com',
    image: 'https://via.placeholder.com/80x80?text=张'
  },
  ...overrides
});

describe('MemberCard', () => {
  const mockOnUpdateRole = jest.fn();
  const mockOnRemove = jest.fn();

  beforeEach(() => {
    mockOnUpdateRole.mockClear();
    mockOnRemove.mockClear();
  });

  describe('Rendering', () => {
    it('should render member information correctly', () => {
      const member = createMockMember();
      
      render(
        <TestWrapper>
          <MemberCard member={member} />
        </TestWrapper>
      );

      expect(screen.getByText('张老师')).toBeInTheDocument();
      expect(screen.getByText('teacher.zhang@example.com')).toBeInTheDocument();
      expect(screen.getByText('成员')).toBeInTheDocument();
      expect(screen.getByText(/加入时间: 2024年3月5日/)).toBeInTheDocument();
    });

    it('should display correct role badges and colors', () => {
      const roles = [
        { role: 'owner', label: '组织者' },
        { role: 'admin', label: '管理员' },
        { role: 'member', label: '成员' }
      ] as const;

      roles.forEach(({ role, label }) => {
        const member = createMockMember({ role });
        
        const { unmount } = render(
          <TestWrapper>
            <MemberCard member={member} />
          </TestWrapper>
        );

        expect(screen.getByText(label)).toBeInTheDocument();
        unmount();
      });
    });

    it('should show member avatar with correct props', () => {
      const member = createMockMember();
      
      render(
        <TestWrapper>
          <MemberCard member={member} />
        </TestWrapper>
      );

      const avatar = screen.getByRole('img');
      expect(avatar).toHaveAttribute('src', 'https://via.placeholder.com/80x80?text=张');
    });

    it('should format join date correctly', () => {
      const member = createMockMember();
      
      render(
        <TestWrapper>
          <MemberCard member={member} />
        </TestWrapper>
      );

      expect(screen.getByText(/加入时间: 2024年3月5日/)).toBeInTheDocument();
    });

    it('should show member ID prefix correctly', () => {
      const member = createMockMember();
      
      render(
        <TestWrapper>
          <MemberCard member={member} />
        </TestWrapper>
      );

      expect(screen.getByText('成员 ID: member-1...')).toBeInTheDocument();
    });
  });

  describe('Permission-based UI Display', () => {
    it('should not show action menu for members without management permissions', () => {
      const member = createMockMember();
      
      render(
        <TestWrapper>
          <MemberCard
            member={member}
            canManage={false}
            currentUserRole="member"
          />
        </TestWrapper>
      );

      expect(screen.queryByRole('button', { name: /更多/ })).not.toBeInTheDocument();
    });

    it('should show action menu for users with management permissions', () => {
      const member = createMockMember();
      
      render(
        <TestWrapper>
          <MemberCard
            member={member}
            canManage={true}
            currentUserRole="admin"
            onUpdateRole={mockOnUpdateRole}
            onRemove={mockOnRemove}
          />
        </TestWrapper>
      );

      expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it('should disable actions for owner members', () => {
      const ownerMember = createMockMember({ role: 'owner' });
      
      render(
        <TestWrapper>
          <MemberCard
            member={ownerMember}
            canManage={true}
            currentUserRole="admin"
          />
        </TestWrapper>
      );

      // Owner special indicator should be shown
      expect(screen.getByText('组织创建者，拥有最高权限')).toBeInTheDocument();
    });
  });

  describe('Role Management Actions', () => {
    it('should show promote to admin option for regular members', () => {
      const member = createMockMember({ role: 'member' });
      
      render(
        <TestWrapper>
          <MemberCard
            member={member}
            canManage={true}
            currentUserRole="admin"
            onUpdateRole={mockOnUpdateRole}
            onRemove={mockOnRemove}
          />
        </TestWrapper>
      );

      const menuButton = screen.getByRole('button');
      fireEvent.click(menuButton);

      expect(screen.getByText('升级为管理员')).toBeInTheDocument();
    });

    it('should show demote to member option for admin members', () => {
      const adminMember = createMockMember({ role: 'admin' });
      
      render(
        <TestWrapper>
          <MemberCard
            member={adminMember}
            canManage={true}
            currentUserRole="owner"
            onUpdateRole={mockOnUpdateRole}
            onRemove={mockOnRemove}
          />
        </TestWrapper>
      );

      const menuButton = screen.getByRole('button');
      fireEvent.click(menuButton);

      expect(screen.getByText('降级为普通成员')).toBeInTheDocument();
    });

    it('should call onUpdateRole when role change is selected', () => {
      const member = createMockMember({ role: 'member' });
      
      render(
        <TestWrapper>
          <MemberCard
            member={member}
            canManage={true}
            currentUserRole="admin"
            onUpdateRole={mockOnUpdateRole}
            onRemove={mockOnRemove}
          />
        </TestWrapper>
      );

      const menuButton = screen.getByRole('button');
      fireEvent.click(menuButton);

      const promoteButton = screen.getByText('升级为管理员');
      fireEvent.click(promoteButton);

      expect(mockOnUpdateRole).toHaveBeenCalledWith('member-1', 'admin');
    });
  });

  describe('Member Removal', () => {
    it('should show remove member option when user has permissions', () => {
      const member = createMockMember();
      
      render(
        <TestWrapper>
          <MemberCard
            member={member}
            canManage={true}
            currentUserRole="admin"
            onUpdateRole={mockOnUpdateRole}
            onRemove={mockOnRemove}
          />
        </TestWrapper>
      );

      const menuButton = screen.getByRole('button');
      fireEvent.click(menuButton);

      expect(screen.getByText('移除成员')).toBeInTheDocument();
    });

    it('should call onRemove when remove is selected', () => {
      const member = createMockMember();
      
      render(
        <TestWrapper>
          <MemberCard
            member={member}
            canManage={true}
            currentUserRole="admin"
            onUpdateRole={mockOnUpdateRole}
            onRemove={mockOnRemove}
          />
        </TestWrapper>
      );

      const menuButton = screen.getByRole('button');
      fireEvent.click(menuButton);

      const removeButton = screen.getByText('移除成员');
      fireEvent.click(removeButton);

      expect(mockOnRemove).toHaveBeenCalledWith('member-1');
    });

    it('should disable remove option for owner', () => {
      const ownerMember = createMockMember({ role: 'owner' });
      
      render(
        <TestWrapper>
          <MemberCard
            member={ownerMember}
            canManage={true}
            currentUserRole="owner"
            onRemove={mockOnRemove}
          />
        </TestWrapper>
      );

      // Owner cannot be removed, so no menu should appear
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });
  });

  describe('Loading States', () => {
    it('should show loading skeleton when isLoading is true', () => {
      const member = createMockMember();
      
      render(
        <TestWrapper>
          <MemberCard
            member={member}
            isLoading={true}
          />
        </TestWrapper>
      );

      // Should show skeleton elements instead of actual content
      const skeletons = screen.getAllByTestId('skeleton');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('should show processing indicator when member action is loading', () => {
      const member = createMockMember();
      
      render(
        <TestWrapper>
          <MemberCard
            member={member}
            isLoading={true}
          />
        </TestWrapper>
      );

      expect(screen.getByText('操作处理中...')).toBeInTheDocument();
    });

    it('should disable menu actions when loading', () => {
      const member = createMockMember();
      
      render(
        <TestWrapper>
          <MemberCard
            member={member}
            canManage={true}
            currentUserRole="admin"
            isLoading={true}
            onUpdateRole={mockOnUpdateRole}
            onRemove={mockOnRemove}
          />
        </TestWrapper>
      );

      const menuButton = screen.getByRole('button');
      expect(menuButton).toBeDisabled();
    });
  });

  describe('Accessibility', () => {
    it('should have proper accessibility attributes', () => {
      const member = createMockMember();
      
      render(
        <TestWrapper>
          <MemberCard
            member={member}
            canManage={true}
            currentUserRole="admin"
            onUpdateRole={mockOnUpdateRole}
            onRemove={mockOnRemove}
          />
        </TestWrapper>
      );

      const menuButton = screen.getByRole('button');
      expect(menuButton).toBeInTheDocument();
      expect(menuButton).toHaveAttribute('type', 'button');
    });

    it('should support keyboard navigation', () => {
      const member = createMockMember();
      
      render(
        <TestWrapper>
          <MemberCard
            member={member}
            canManage={true}
            currentUserRole="admin"
            onUpdateRole={mockOnUpdateRole}
            onRemove={mockOnRemove}
          />
        </TestWrapper>
      );

      const menuButton = screen.getByRole('button');
      
      // Focus the button
      menuButton.focus();
      expect(document.activeElement).toBe(menuButton);

      // Should be able to open with Enter key
      fireEvent.keyDown(menuButton, { key: 'Enter', code: 'Enter' });
      expect(screen.getByRole('menu')).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle missing user image gracefully', () => {
      const memberWithoutImage = createMockMember({
        user: {
          id: 'user-1',
          name: '张老师',
          email: 'teacher.zhang@example.com'
          // no image property
        }
      });
      
      render(
        <TestWrapper>
          <MemberCard member={memberWithoutImage} />
        </TestWrapper>
      );

      // Avatar should still render with name fallback
      expect(screen.getByText('张老师')).toBeInTheDocument();
    });

    it('should handle long names and emails properly', () => {
      const memberWithLongInfo = createMockMember({
        user: {
          id: 'user-1',
          name: '这是一个非常非常长的用户名称用来测试文本截断功能',
          email: 'very.long.email.address.for.testing.truncation@example.com'
        }
      });
      
      render(
        <TestWrapper>
          <MemberCard member={memberWithLongInfo} />
        </TestWrapper>
      );

      expect(screen.getByText('这是一个非常非常长的用户名称用来测试文本截断功能')).toBeInTheDocument();
      expect(screen.getByText('very.long.email.address.for.testing.truncation@example.com')).toBeInTheDocument();
    });
  });
});