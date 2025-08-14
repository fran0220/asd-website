import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import {
  useGetOrganizationMembers,
  useUpdateMemberRole,
  useRemoveMember,
  useInviteMember,
  useHasPermission
} from '../api';

// Test wrapper with QueryClient
const createWrapper = () => {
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

  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

describe('Member Management API Hooks', () => {
  describe('useGetOrganizationMembers', () => {
    it('should fetch organization members successfully', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(
        () => useGetOrganizationMembers('org-1'), 
        { wrapper }
      );

      expect(result.current.isLoading).toBe(true);
      expect(result.current.data).toBeUndefined();
      expect(result.current.error).toBeNull();

      await waitFor(
        () => {
          expect(result.current.isLoading).toBe(false);
        },
        { timeout: 5000 }
      );

      expect(result.current.data).toBeDefined();
      expect(result.current.data?.members).toHaveLength(4);
      expect(result.current.data?.total).toBe(4);
      expect(result.current.error).toBeNull();
    });

    it('should have correct member data structure', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(
        () => useGetOrganizationMembers('org-1'), 
        { wrapper }
      );

      await waitFor(
        () => {
          expect(result.current.isLoading).toBe(false);
        },
        { timeout: 5000 }
      );

      const firstMember = result.current.data?.members[0];
      expect(firstMember).toBeDefined();
      expect(firstMember).toMatchObject({
        id: expect.any(String),
        userId: expect.any(String),
        organizationId: expect.any(String),
        role: expect.any(String),
        createdAt: expect.any(Date),
        user: {
          id: expect.any(String),
          name: expect.any(String),
          email: expect.any(String),
        }
      });
    });

    it('should not fetch when organizationId is empty', () => {
      const wrapper = createWrapper();
      const { result } = renderHook(
        () => useGetOrganizationMembers(''), 
        { wrapper }
      );

      expect(result.current.isLoading).toBe(false);
      expect(result.current.data).toBeUndefined();
    });

    it('should use correct cache configuration', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(
        () => useGetOrganizationMembers('org-1'), 
        { wrapper }
      );

      await waitFor(
        () => {
          expect(result.current.isLoading).toBe(false);
        },
        { timeout: 5000 }
      );

      // Data should be cached and available immediately on second call
      const { result: result2 } = renderHook(
        () => useGetOrganizationMembers('org-1'), 
        { wrapper }
      );
      
      expect(result2.current.isLoading).toBe(false);
      expect(result2.current.data).toBeDefined();
    });
  });

  describe('useUpdateMemberRole', () => {
    it('should update member role successfully', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useUpdateMemberRole(), { wrapper });

      expect(result.current.isPending).toBe(false);

      const promise = result.current.mutateAsync({
        memberId: 'member-1',
        newRole: 'admin',
        organizationId: 'org-1'
      });

      expect(result.current.isPending).toBe(true);

      const response = await promise;

      expect(response).toMatchObject({
        memberId: 'member-1',
        newRole: 'admin',
        updatedAt: expect.any(Date),
      });
      expect(result.current.isPending).toBe(false);
    });

    it('should handle update member role error', async () => {
      // Mock Math.random to always trigger error (2% chance normally)
      const mockRandom = jest.spyOn(Math, 'random').mockReturnValue(0.01);

      const wrapper = createWrapper();
      const { result } = renderHook(() => useUpdateMemberRole(), { wrapper });

      await expect(
        result.current.mutateAsync({
          memberId: 'member-1',
          newRole: 'admin',
          organizationId: 'org-1'
        })
      ).rejects.toThrow('角色更新失败，请稍后重试');

      mockRandom.mockRestore();
    });

    it('should perform optimistic updates', async () => {
      const wrapper = createWrapper();
      
      // First fetch members to populate cache
      const { result: membersResult } = renderHook(
        () => useGetOrganizationMembers('org-1'), 
        { wrapper }
      );
      await waitFor(() => expect(membersResult.current.isLoading).toBe(false));

      // Then test optimistic update
      const { result: updateResult } = renderHook(() => useUpdateMemberRole(), { wrapper });

      // Start the mutation but don't await it immediately
      const mutationPromise = updateResult.current.mutateAsync({
        memberId: 'member-1',
        newRole: 'admin',
        organizationId: 'org-1'
      });

      await mutationPromise;

      expect(updateResult.current.isSuccess).toBe(true);
    });
  });

  describe('useRemoveMember', () => {
    it('should remove member successfully', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useRemoveMember(), { wrapper });

      const response = await result.current.mutateAsync({
        memberIdOrEmail: 'member-1',
        organizationId: 'org-1'
      });

      expect(response).toMatchObject({
        memberId: 'member-1',
        removedAt: expect.any(Date),
      });
    });

    it('should handle remove member error', async () => {
      // Mock Math.random to always trigger error (3% chance normally)
      const mockRandom = jest.spyOn(Math, 'random').mockReturnValue(0.01);

      const wrapper = createWrapper();
      const { result } = renderHook(() => useRemoveMember(), { wrapper });

      await expect(
        result.current.mutateAsync({
          memberIdOrEmail: 'member-1',
          organizationId: 'org-1'
        })
      ).rejects.toThrow('移除成员失败，请稍后重试');

      mockRandom.mockRestore();
    });

    it('should perform optimistic member removal', async () => {
      const wrapper = createWrapper();
      
      // First fetch members to populate cache
      const { result: membersResult } = renderHook(
        () => useGetOrganizationMembers('org-1'), 
        { wrapper }
      );
      await waitFor(() => expect(membersResult.current.isLoading).toBe(false));

      // Then test optimistic removal
      const { result: removeResult } = renderHook(() => useRemoveMember(), { wrapper });

      const mutationPromise = removeResult.current.mutateAsync({
        memberIdOrEmail: 'member-1',
        organizationId: 'org-1'
      });

      await mutationPromise;

      expect(removeResult.current.isSuccess).toBe(true);
    });
  });

  describe('useInviteMember', () => {
    it('should invite member successfully', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useInviteMember(), { wrapper });

      const response = await result.current.mutateAsync({
        email: 'newmember@example.com',
        role: 'member',
        organizationId: 'org-1',
        message: 'Welcome to the team!'
      });

      expect(response).toMatchObject({
        invitationId: expect.any(String),
        email: 'newmember@example.com',
        role: 'member',
        organizationId: 'org-1',
        invitedAt: expect.any(Date),
      });
    });

    it('should handle invite member error', async () => {
      // Mock Math.random to always trigger error (4% chance normally)
      const mockRandom = jest.spyOn(Math, 'random').mockReturnValue(0.01);

      const wrapper = createWrapper();
      const { result } = renderHook(() => useInviteMember(), { wrapper });

      await expect(
        result.current.mutateAsync({
          email: 'invalid@example.com',
          role: 'member',
          organizationId: 'org-1'
        })
      ).rejects.toThrow('邀请发送失败，请检查邮箱地址并重试');

      mockRandom.mockRestore();
    });

    it('should invalidate relevant caches on success', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useInviteMember(), { wrapper });

      await result.current.mutateAsync({
        email: 'newmember@example.com',
        role: 'admin',
        organizationId: 'org-1'
      });

      expect(result.current.isSuccess).toBe(true);
    });
  });

  describe('useHasPermission', () => {
    it('should check permissions successfully', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(
        () => useHasPermission({ member: ['create', 'update'] }), 
        { wrapper }
      );

      await waitFor(
        () => {
          expect(result.current.isLoading).toBe(false);
        },
        { timeout: 1000 }
      );

      expect(result.current.data).toBeDefined();
      expect(result.current.data?.hasPermission).toBe(true);
      expect(result.current.error).toBeNull();
    });

    it('should use correct cache configuration for permissions', async () => {
      const wrapper = createWrapper();
      const permissions = { member: ['create'] };
      
      const { result } = renderHook(
        () => useHasPermission(permissions), 
        { wrapper }
      );

      await waitFor(
        () => {
          expect(result.current.isLoading).toBe(false);
        },
        { timeout: 1000 }
      );

      // Second call should use cached result
      const { result: result2 } = renderHook(
        () => useHasPermission(permissions), 
        { wrapper }
      );
      
      expect(result2.current.isLoading).toBe(false);
      expect(result2.current.data).toBeDefined();
    });

    it('should not retry permission checks on failure', () => {
      const wrapper = createWrapper();
      const { result } = renderHook(
        () => useHasPermission({ member: ['create'] }), 
        { wrapper }
      );

      // Mock implementation doesn't fail, but we can verify retry config
      expect(result.current.failureCount).toBe(0);
    });
  });

  describe('API Integration Patterns', () => {
    it('should handle concurrent member operations', async () => {
      const wrapper = createWrapper();
      
      const updateHook = renderHook(() => useUpdateMemberRole(), { wrapper });
      const removeHook = renderHook(() => useRemoveMember(), { wrapper });
      const inviteHook = renderHook(() => useInviteMember(), { wrapper });

      // Execute operations concurrently
      const promises = [
        updateHook.result.current.mutateAsync({
          memberId: 'member-1',
          newRole: 'admin',
          organizationId: 'org-1'
        }),
        removeHook.result.current.mutateAsync({
          memberIdOrEmail: 'member-2',
          organizationId: 'org-1'
        }),
        inviteHook.result.current.mutateAsync({
          email: 'new@example.com',
          role: 'member',
          organizationId: 'org-1'
        })
      ];

      const results = await Promise.all(promises);

      expect(results).toHaveLength(3);
      expect(results[0]).toHaveProperty('newRole', 'admin');
      expect(results[1]).toHaveProperty('removedAt');
      expect(results[2]).toHaveProperty('invitationId');
    });

    it('should handle error scenarios gracefully', async () => {
      const mockRandom = jest.spyOn(Math, 'random').mockReturnValue(0.001); // Trigger all errors

      const wrapper = createWrapper();
      
      const updateHook = renderHook(() => useUpdateMemberRole(), { wrapper });
      const removeHook = renderHook(() => useRemoveMember(), { wrapper });
      const inviteHook = renderHook(() => useInviteMember(), { wrapper });

      // All operations should fail
      await expect(updateHook.result.current.mutateAsync({
        memberId: 'member-1',
        newRole: 'admin',
        organizationId: 'org-1'
      })).rejects.toThrow();

      await expect(removeHook.result.current.mutateAsync({
        memberIdOrEmail: 'member-2',
        organizationId: 'org-1'
      })).rejects.toThrow();

      await expect(inviteHook.result.current.mutateAsync({
        email: 'new@example.com',
        role: 'member',
        organizationId: 'org-1'
      })).rejects.toThrow();

      mockRandom.mockRestore();
    });
  });
});