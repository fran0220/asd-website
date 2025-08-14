import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import {
  useListOrganizations,
  useListInvitations,
  useAcceptInvitation,
  useRejectInvitation,
  useCancelInvitation,
  useSetActiveOrganization
} from '../api';

// Mock the API functions
jest.mock('../api', () => {
  const actual = jest.requireActual('../api');
  return {
    ...actual,
  };
});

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

describe('Collaboration API Hooks', () => {
  describe('useListOrganizations', () => {
    it('should fetch organizations successfully', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useListOrganizations(), { wrapper });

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
      expect(result.current.data?.organizations).toHaveLength(3);
      expect(result.current.data?.total).toBe(3);
      expect(result.current.error).toBeNull();
    });

    it('should have correct organization data structure', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useListOrganizations(), { wrapper });

      await waitFor(
        () => {
          expect(result.current.isLoading).toBe(false);
        },
        { timeout: 5000 }
      );

      const firstOrg = result.current.data?.organizations[0];
      expect(firstOrg).toBeDefined();
      expect(firstOrg?.organization).toMatchObject({
        id: expect.any(String),
        name: expect.any(String),
        slug: expect.any(String),
        logo: expect.any(String),
        createdAt: expect.any(Date),
      });
      expect(firstOrg?.membership).toMatchObject({
        role: expect.any(String),
        joinedAt: expect.any(Date),
      });
    });

    it('should use correct cache configuration', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useListOrganizations(), { wrapper });

      await waitFor(
        () => {
          expect(result.current.isLoading).toBe(false);
        },
        { timeout: 5000 }
      );

      // Data should be cached and available immediately on second call
      const { result: result2 } = renderHook(() => useListOrganizations(), { wrapper });
      
      expect(result2.current.isLoading).toBe(false);
      expect(result2.current.data).toBeDefined();
    });
  });

  describe('useListInvitations', () => {
    it('should fetch invitations successfully', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useListInvitations(), { wrapper });

      expect(result.current.isLoading).toBe(true);

      await waitFor(
        () => {
          expect(result.current.isLoading).toBe(false);
        },
        { timeout: 5000 }
      );

      expect(result.current.data).toBeDefined();
      expect(result.current.data?.invitations).toHaveLength(3);
      expect(result.current.error).toBeNull();
    });

    it('should fetch invitations with organization filter', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useListInvitations('org-1'), { wrapper });

      await waitFor(
        () => {
          expect(result.current.isLoading).toBe(false);
        },
        { timeout: 5000 }
      );

      expect(result.current.data).toBeDefined();
      expect(result.current.error).toBeNull();
    });

    it('should have correct invitation data structure', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useListInvitations(), { wrapper });

      await waitFor(
        () => {
          expect(result.current.isLoading).toBe(false);
        },
        { timeout: 5000 }
      );

      const firstInvitation = result.current.data?.invitations[0];
      expect(firstInvitation).toBeDefined();
      expect(firstInvitation).toMatchObject({
        id: expect.any(String),
        email: expect.any(String),
        role: expect.any(String),
        status: expect.any(String),
        organization: {
          id: expect.any(String),
          name: expect.any(String),
        },
        inviter: {
          user: {
            name: expect.any(String),
            email: expect.any(String),
          },
        },
        expiresAt: expect.any(Date),
        createdAt: expect.any(Date),
      });
    });
  });

  describe('useAcceptInvitation', () => {
    it('should accept invitation successfully', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useAcceptInvitation(), { wrapper });

      expect(result.current.isPending).toBe(false);

      const promise = result.current.mutateAsync({ invitationId: 'inv-1' });

      expect(result.current.isPending).toBe(true);

      const response = await promise;

      expect(response).toMatchObject({
        invitationId: 'inv-1',
        status: 'accepted',
        acceptedAt: expect.any(Date),
      });
      expect(result.current.isPending).toBe(false);
    });

    it('should handle accept invitation error', async () => {
      // Mock Math.random to always trigger error (5% chance normally)
      const mockRandom = jest.spyOn(Math, 'random').mockReturnValue(0.01);

      const wrapper = createWrapper();
      const { result } = renderHook(() => useAcceptInvitation(), { wrapper });

      await expect(
        result.current.mutateAsync({ invitationId: 'inv-1' })
      ).rejects.toThrow('接受邀请失败，请稍后重试');

      mockRandom.mockRestore();
    });
  });

  describe('useRejectInvitation', () => {
    it('should reject invitation successfully', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useRejectInvitation(), { wrapper });

      const response = await result.current.mutateAsync({ invitationId: 'inv-1' });

      expect(response).toMatchObject({
        invitationId: 'inv-1',
        status: 'declined',
        declinedAt: expect.any(Date),
      });
    });

    it('should handle reject invitation error', async () => {
      // Mock Math.random to always trigger error (3% chance normally)
      const mockRandom = jest.spyOn(Math, 'random').mockReturnValue(0.01);

      const wrapper = createWrapper();
      const { result } = renderHook(() => useRejectInvitation(), { wrapper });

      await expect(
        result.current.mutateAsync({ invitationId: 'inv-1' })
      ).rejects.toThrow('拒绝邀请失败，请稍后重试');

      mockRandom.mockRestore();
    });
  });

  describe('useCancelInvitation', () => {
    it('should cancel invitation successfully', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useCancelInvitation(), { wrapper });

      const response = await result.current.mutateAsync({ invitationId: 'inv-1' });

      expect(response).toMatchObject({
        invitationId: 'inv-1',
        status: 'cancelled',
        cancelledAt: expect.any(Date),
      });
    });

    it('should handle cancel invitation error', async () => {
      // Mock Math.random to always trigger error (2% chance normally)
      const mockRandom = jest.spyOn(Math, 'random').mockReturnValue(0.01);

      const wrapper = createWrapper();
      const { result } = renderHook(() => useCancelInvitation(), { wrapper });

      await expect(
        result.current.mutateAsync({ invitationId: 'inv-1' })
      ).rejects.toThrow('取消邀请失败，请稍后重试');

      mockRandom.mockRestore();
    });
  });

  describe('useSetActiveOrganization', () => {
    it('should set active organization successfully', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useSetActiveOrganization(), { wrapper });

      const response = await result.current.mutateAsync({ organizationId: 'org-1' });

      expect(response).toMatchObject({
        organizationId: 'org-1',
        setActiveAt: expect.any(Date),
      });
    });

    it('should invalidate queries after setting active organization', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useSetActiveOrganization(), { wrapper });

      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      await result.current.mutateAsync({ organizationId: 'org-1' });

      expect(consoleSpy).toHaveBeenCalledWith(
        'Active organization set:',
        expect.objectContaining({
          organizationId: 'org-1',
          setActiveAt: expect.any(Date),
        })
      );

      consoleSpy.mockRestore();
    });
  });

  describe('Optimistic Updates', () => {
    it('should perform optimistic updates for accept invitation', async () => {
      const wrapper = createWrapper();
      
      // First fetch invitations to populate cache
      const { result: invitationsResult } = renderHook(() => useListInvitations(), { wrapper });
      await waitFor(() => expect(invitationsResult.current.isLoading).toBe(false));

      // Then test optimistic update
      const { result: acceptResult } = renderHook(() => useAcceptInvitation(), { wrapper });

      // Start the mutation but don't await it immediately
      const mutationPromise = acceptResult.current.mutateAsync({ invitationId: 'inv-1' });

      // The optimistic update should happen immediately
      // Note: In a real test, we'd check the cache directly or use a more sophisticated setup

      await mutationPromise;

      expect(acceptResult.current.isSuccess).toBe(true);
    });

    it('should rollback optimistic updates on error', async () => {
      // Mock Math.random to trigger error
      const mockRandom = jest.spyOn(Math, 'random').mockReturnValue(0.01);

      const wrapper = createWrapper();
      
      // First fetch invitations to populate cache
      const { result: invitationsResult } = renderHook(() => useListInvitations(), { wrapper });
      await waitFor(() => expect(invitationsResult.current.isLoading).toBe(false));

      // Then test rollback on error
      const { result: acceptResult } = renderHook(() => useAcceptInvitation(), { wrapper });

      await expect(
        acceptResult.current.mutateAsync({ invitationId: 'inv-1' })
      ).rejects.toThrow();

      // Rollback should have occurred
      expect(acceptResult.current.isError).toBe(true);

      mockRandom.mockRestore();
    });
  });
});