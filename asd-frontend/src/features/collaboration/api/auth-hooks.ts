import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { 
  OrganizationWithMembership,
  InvitationWithDetails,
  AcceptInvitationRequest,
  RejectInvitationRequest,
  CancelInvitationRequest,
  SetActiveOrganizationRequest,
  ListOrganizationsResponse,
  ListInvitationsResponse,
  MemberWithUser,
  NewMemberInvitation,
  MemberRoleUpdate,
  RemoveMemberRequest,
  PermissionRequest,
  PermissionResult,
  GetOrganizationMembersResponse,
  MemberRoleUpdateResponse,
  RemoveMemberResponse,
  InviteMemberResponse,
} from '../types';

// Real Better Auth client integration
import { authClient } from '@/lib/auth-client';

// =================== ORGANIZATION MANAGEMENT API HOOKS ===================

export const useListOrganizations = () => {
  return useQuery({
    queryKey: ['organizations'],
    queryFn: async (): Promise<ListOrganizationsResponse> => {
      const response = await authClient.organization.list();
      if (!response.data) {
        throw new Error('Failed to fetch organizations');
      }
      return {
        organizations: response.data.map((org: any) => ({
          id: org.id,
          name: org.name,
          slug: org.slug,
          logo: org.logo,
          metadata: org.metadata ? JSON.parse(org.metadata) : {},
          createdAt: org.createdAt,
          updatedAt: org.updatedAt,
          membership: {
            role: org.member?.role || 'member',
            joinedAt: org.member?.createdAt,
          }
        }))
      };
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: (failureCount, error) => {
      if (failureCount < 2) {
        console.warn(`Organizations fetch retry attempt ${failureCount + 1}:`, error);
        return true;
      }
      return false;
    }
  });
};

export const useListInvitations = (organizationId?: string) => {
  return useQuery({
    queryKey: ['invitations', organizationId],
    queryFn: async (): Promise<ListInvitationsResponse> => {
      const response = organizationId 
        ? await authClient.organization.listInvitations({ query: { organizationId } })
        : await authClient.organization.listUserInvitations();
      
      if (!response.data) {
        throw new Error('Failed to fetch invitations');
      }
      
      return {
        invitations: response.data.map((invitation: any) => ({
          id: invitation.id,
          email: invitation.email,
          role: invitation.role,
          status: invitation.status,
          organizationId: invitation.organizationId,
          organizationName: invitation.organization?.name,
          inviterName: invitation.inviter?.name,
          invitedAt: invitation.createdAt,
          expiresAt: invitation.expiresAt,
        }))
      };
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error) => {
      if (failureCount < 2) {
        console.warn(`Invitations fetch retry attempt ${failureCount + 1}:`, error);
        return true;
      }
      return false;
    }
  });
};

export const useAcceptInvitation = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (request: AcceptInvitationRequest) => {
      const response = await authClient.organization.acceptInvitation({ invitationId: request.invitationId });
      if (!response.data) {
        throw new Error('Failed to accept invitation');
      }
      return response.data;
    },
    onMutate: async (variables) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['invitations'] });

      // Get previous data for rollback
      const previousInvitations = queryClient.getQueryData<ListInvitationsResponse>(['invitations']);
      
      // Optimistically update the invitation status
      if (previousInvitations) {
        const updatedInvitations = {
          ...previousInvitations,
          invitations: previousInvitations.invitations.map(inv =>
            inv.id === variables.invitationId
              ? { ...inv, status: 'accepted' as const }
              : inv
          )
        };
        
        queryClient.setQueryData(['invitations'], updatedInvitations);
      }

      return { previousInvitations };
    },
    onError: (_error, _variables, context) => {
      // Rollback optimistic update
      if (context?.previousInvitations) {
        queryClient.setQueryData(['invitations'], context.previousInvitations);
      }
    },
    onSuccess: (_data, _variables) => {
      // Refetch to ensure data consistency
      queryClient.invalidateQueries({ queryKey: ['invitations'] });
      queryClient.invalidateQueries({ queryKey: ['organizations'] });
    }
  });
};

export const useRejectInvitation = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (request: RejectInvitationRequest) => {
      const response = await authClient.organization.rejectInvitation({ invitationId: request.invitationId });
      if (!response.data) {
        throw new Error('Failed to reject invitation');
      }
      return response.data;
    },
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: ['invitations'] });
      
      const previousInvitations = queryClient.getQueryData<ListInvitationsResponse>(['invitations']);
      
      if (previousInvitations) {
        const updatedInvitations = {
          ...previousInvitations,
          invitations: previousInvitations.invitations.map(inv =>
            inv.id === variables.invitationId
              ? { ...inv, status: 'declined' as const }
              : inv
          )
        };
        
        queryClient.setQueryData(['invitations'], updatedInvitations);
      }

      return { previousInvitations };
    },
    onError: (_error, _variables, context) => {
      if (context?.previousInvitations) {
        queryClient.setQueryData(['invitations'], context.previousInvitations);
      }
    },
    onSuccess: (_data, _variables) => {
      queryClient.invalidateQueries({ queryKey: ['invitations'] });
    }
  });
};

export const useCancelInvitation = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (request: CancelInvitationRequest) => {
      const response = await authClient.organization.cancelInvitation({ invitationId: request.invitationId });
      if (!response.data) {
        throw new Error('Failed to cancel invitation');
      }
      return response.data;
    },
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: ['invitations'] });
      
      const previousInvitations = queryClient.getQueryData<ListInvitationsResponse>(['invitations']);
      
      if (previousInvitations) {
        const updatedInvitations = {
          ...previousInvitations,
          invitations: previousInvitations.invitations.map(inv =>
            inv.id === variables.invitationId
              ? { ...inv, status: 'cancelled' as const }
              : inv
          )
        };
        
        queryClient.setQueryData(['invitations'], updatedInvitations);
      }

      return { previousInvitations };
    },
    onError: (_error, _variables, context) => {
      if (context?.previousInvitations) {
        queryClient.setQueryData(['invitations'], context.previousInvitations);
      }
    },
    onSuccess: (_data, _variables) => {
      queryClient.invalidateQueries({ queryKey: ['invitations'] });
    }
  });
};

export const useSetActiveOrganization = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (request: SetActiveOrganizationRequest) => {
      const response = await authClient.organization.setActive({ organizationId: request.organizationId });
      if (!response.data) {
        throw new Error('Failed to set active organization');
      }
      return response.data;
    },
    onSuccess: (data, _variables) => {
      console.log('Active organization set:', data);
      // Update active organization cache if needed
      queryClient.invalidateQueries({ queryKey: ['activeOrganization'] });
    },
    onError: (error) => {
      console.error('Failed to set active organization:', error);
    }
  });
};