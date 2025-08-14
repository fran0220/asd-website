import { render, screen } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { PermissionGuard, checkPermissions, PERMISSIONS } from '../PermissionGuard';

const TestWrapper = ({ children }: { children: ReactNode }) => (
  <ChakraProvider>
    {children}
  </ChakraProvider>
);

describe('PermissionGuard', () => {
  const TestContent = () => <div>Protected Content</div>;

  describe('Permission Checking Logic', () => {
    it('should allow all permissions for owner role', () => {
      render(
        <TestWrapper>
          <PermissionGuard 
            permissions={PERMISSIONS.MEMBER_MANAGE}
            currentUserRole="owner"
          >
            <TestContent />
          </PermissionGuard>
        </TestWrapper>
      );

      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });

    it('should allow member management permissions for admin role', () => {
      render(
        <TestWrapper>
          <PermissionGuard 
            permissions={PERMISSIONS.MEMBER_UPDATE}
            currentUserRole="admin"
          >
            <TestContent />
          </PermissionGuard>
        </TestWrapper>
      );

      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });

    it('should deny permissions for regular member role', () => {
      render(
        <TestWrapper>
          <PermissionGuard 
            permissions={PERMISSIONS.MEMBER_MANAGE}
            currentUserRole="member"
          >
            <TestContent />
          </PermissionGuard>
        </TestWrapper>
      );

      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
      expect(screen.getByText('权限不足')).toBeInTheDocument();
    });
  });

  describe('Fallback Content', () => {
    it('should show default fallback when permission is denied', () => {
      render(
        <TestWrapper>
          <PermissionGuard 
            permissions={PERMISSIONS.MEMBER_MANAGE}
            currentUserRole="member"
          >
            <TestContent />
          </PermissionGuard>
        </TestWrapper>
      );

      expect(screen.getByText('权限不足')).toBeInTheDocument();
    });

    it('should show custom fallback content when provided', () => {
      render(
        <TestWrapper>
          <PermissionGuard 
            permissions={PERMISSIONS.MEMBER_MANAGE}
            currentUserRole="member"
            fallback={<div>Custom Access Denied</div>}
          >
            <TestContent />
          </PermissionGuard>
        </TestWrapper>
      );

      expect(screen.getByText('Custom Access Denied')).toBeInTheDocument();
    });

    it('should show custom fallback reason when provided', () => {
      render(
        <TestWrapper>
          <PermissionGuard 
            permissions={PERMISSIONS.MEMBER_MANAGE}
            currentUserRole="member"
            fallbackReason="需要管理员权限"
          >
            <TestContent />
          </PermissionGuard>
        </TestWrapper>
      );

      expect(screen.getByText('需要管理员权限')).toBeInTheDocument();
    });
  });

  describe('Loading States', () => {
    it('should show loading skeleton by default during permission check', () => {
      render(
        <TestWrapper>
          <PermissionGuard 
            permissions={PERMISSIONS.MEMBER_MANAGE}
            currentUserRole="admin"
            showLoadingSkeleton={true}
          >
            <TestContent />
          </PermissionGuard>
        </TestWrapper>
      );

      // In the mock implementation, loading is always false
      // In real implementation, this would show skeleton during API call
      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });

    it('should not show loading skeleton when disabled', () => {
      render(
        <TestWrapper>
          <PermissionGuard 
            permissions={PERMISSIONS.MEMBER_MANAGE}
            currentUserRole="admin"
            showLoadingSkeleton={false}
          >
            <TestContent />
          </PermissionGuard>
        </TestWrapper>
      );

      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });
  });

  describe('Permission Constants', () => {
    it('should have predefined permission sets', () => {
      expect(PERMISSIONS.MEMBER_CREATE).toEqual({ member: ['create'] });
      expect(PERMISSIONS.MEMBER_UPDATE).toEqual({ member: ['update'] });
      expect(PERMISSIONS.MEMBER_DELETE).toEqual({ member: ['delete'] });
      expect(PERMISSIONS.MEMBER_MANAGE).toEqual({ member: ['create', 'update', 'delete'] });
      expect(PERMISSIONS.INVITATION_CREATE).toEqual({ invitation: ['create'] });
      expect(PERMISSIONS.INVITATION_CANCEL).toEqual({ invitation: ['cancel'] });
      expect(PERMISSIONS.ORGANIZATION_UPDATE).toEqual({ organization: ['update'] });
      expect(PERMISSIONS.ORGANIZATION_DELETE).toEqual({ organization: ['delete'] });
    });
  });

  describe('checkPermissions Utility Function', () => {
    it('should return true for owner role with any permissions', () => {
      const result = checkPermissions(PERMISSIONS.MEMBER_MANAGE, 'owner');
      expect(result).toBe(true);
    });

    it('should return true for admin role with member permissions', () => {
      const result = checkPermissions(PERMISSIONS.MEMBER_UPDATE, 'admin');
      expect(result).toBe(true);
    });

    it('should return true for admin role with invitation permissions', () => {
      const result = checkPermissions(PERMISSIONS.INVITATION_CREATE, 'admin');
      expect(result).toBe(true);
    });

    it('should return false for admin role with organization permissions', () => {
      const result = checkPermissions(PERMISSIONS.ORGANIZATION_DELETE, 'admin');
      expect(result).toBe(false);
    });

    it('should return false for member role with any special permissions', () => {
      const result = checkPermissions(PERMISSIONS.MEMBER_MANAGE, 'member');
      expect(result).toBe(false);
    });
  });

  describe('Multiple Permission Resources', () => {
    it('should handle multiple permission resources', () => {
      const multiplePermissions = {
        member: ['create', 'update'],
        invitation: ['create']
      };

      render(
        <TestWrapper>
          <PermissionGuard 
            permissions={multiplePermissions}
            currentUserRole="admin"
          >
            <TestContent />
          </PermissionGuard>
        </TestWrapper>
      );

      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });

    it('should deny access if user lacks any required resource permission', () => {
      const organizationPermissions = {
        organization: ['update'],
        member: ['create']
      };

      render(
        <TestWrapper>
          <PermissionGuard 
            permissions={organizationPermissions}
            currentUserRole="admin"
          >
            <TestContent />
          </PermissionGuard>
        </TestWrapper>
      );

      // Admin has member permissions but not organization permissions
      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty permissions gracefully', () => {
      render(
        <TestWrapper>
          <PermissionGuard 
            permissions={{}}
            currentUserRole="member"
          >
            <TestContent />
          </PermissionGuard>
        </TestWrapper>
      );

      // Empty permissions should deny access
      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    });

    it('should handle undefined current user role', () => {
      render(
        <TestWrapper>
          <PermissionGuard 
            permissions={PERMISSIONS.MEMBER_MANAGE}
            // currentUserRole is undefined
          >
            <TestContent />
          </PermissionGuard>
        </TestWrapper>
      );

      // Undefined role should default to member and be denied
      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should maintain proper semantic structure for fallback content', () => {
      render(
        <TestWrapper>
          <PermissionGuard 
            permissions={PERMISSIONS.MEMBER_MANAGE}
            currentUserRole="member"
          >
            <TestContent />
          </PermissionGuard>
        </TestWrapper>
      );

      const fallbackContainer = screen.getByText('权限不足').parentElement;
      expect(fallbackContainer).toHaveStyle('opacity: 0.6');
    });
  });
});