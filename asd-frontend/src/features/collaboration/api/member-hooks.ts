import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { 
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

// =================== MEMBER MANAGEMENT API HOOKS ===================
// Using Better Auth organization plugin for member management

export const useGetOrganizationMembers = (organizationId: string) => {
  return useQuery({
    queryKey: ['organizations', organizationId, 'members'],
    queryFn: async (): Promise<GetOrganizationMembersResponse> => {
      const response = await authClient.organization.getFullOrganization({ 
        query: { organizationId } 
      });
      
      if (!response.data) {
        throw new Error('Failed to fetch organization members');
      }
      
      const org = response.data;
      return {
        members: org.members?.map((member: any) => ({
          id: member.id,
          role: member.role,
          user: {
            id: member.user.id,
            email: member.user.email,
            name: member.user.name,
            image: member.user.image,
          },
          joinedAt: member.createdAt,
        })) || [],
        total: org.members?.length || 0,
      };
    },
    enabled: !!organizationId,
    staleTime: 3 * 60 * 1000, // 3 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error) => {
      if (failureCount < 2) {
        console.warn(`Members fetch retry attempt ${failureCount + 1}:`, error);
        return true;
      }
      return false;
    }
  });
};

export const useUpdateMemberRole = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ memberId, newRole, organizationId }: MemberRoleUpdate): Promise<MemberRoleUpdateResponse> => {
      const response = await authClient.organization.updateMemberRole({ 
        memberId, 
        role: newRole 
      });
      
      if (!response.data) {
        throw new Error('Failed to update member role');
      }
      
      return {
        memberId,
        newRole,
        updatedAt: new Date(),
      };
    },
    onMutate: async (variables) => {
      // Cancel outgoing queries
      const queryKey = ['organizations', variables.organizationId, 'members'];
      await queryClient.cancelQueries({ queryKey });

      // Get previous data for rollback
      const previousMembers = queryClient.getQueryData<GetOrganizationMembersResponse>(queryKey);
      
      // Optimistically update member role
      if (previousMembers) {
        const updatedMembers = {
          ...previousMembers,
          members: previousMembers.members.map(member =>
            member.id === variables.memberId
              ? { ...member, role: variables.newRole }
              : member
          )
        };
        
        queryClient.setQueryData(queryKey, updatedMembers);
      }

      return { previousMembers, queryKey };
    },
    onError: (_error, variables, context) => {
      // Rollback optimistic update
      if (context?.previousMembers) {
        queryClient.setQueryData(context.queryKey, context.previousMembers);
      }
    },
    onSuccess: (_data, variables) => {
      // Refetch to ensure data consistency
      queryClient.invalidateQueries({ 
        queryKey: ['organizations', variables.organizationId, 'members'] 
      });
    }
  });
};

export const useRemoveMember = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ memberIdOrEmail, organizationId }: RemoveMemberRequest): Promise<RemoveMemberResponse> => {
      const response = await authClient.organization.removeMember({ 
        memberIdOrEmail 
      });
      
      if (!response.data) {
        throw new Error('Failed to remove member');
      }
      
      return {
        success: true,
        removedMemberId: memberIdOrEmail,
        removedAt: new Date(),
      };
    },
    onMutate: async (variables) => {
      // Cancel outgoing queries
      const queryKey = ['organizations', variables.organizationId, 'members'];
      await queryClient.cancelQueries({ queryKey });

      // Get previous data for rollback
      const previousMembers = queryClient.getQueryData<GetOrganizationMembersResponse>(queryKey);
      
      // Optimistically remove member
      if (previousMembers) {
        const updatedMembers = {
          ...previousMembers,
          members: previousMembers.members.filter(member => 
            member.id !== variables.memberIdOrEmail && 
            member.user.email !== variables.memberIdOrEmail
          ),
          total: previousMembers.total - 1
        };
        
        queryClient.setQueryData(queryKey, updatedMembers);
      }

      return { previousMembers, queryKey };
    },
    onError: (_error, variables, context) => {
      // Rollback optimistic update
      if (context?.previousMembers) {
        queryClient.setQueryData(context.queryKey, context.previousMembers);
      }
    },
    onSuccess: (_data, variables) => {
      // Refetch to ensure data consistency
      queryClient.invalidateQueries({ 
        queryKey: ['organizations', variables.organizationId, 'members'] 
      });
      // Also update invitation cache as member count may affect invitations
      queryClient.invalidateQueries({ queryKey: ['invitations'] });
    }
  });
};

export const useInviteMember = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (invitation: NewMemberInvitation): Promise<InviteMemberResponse> => {
      const response = await authClient.organization.inviteMember({
        email: invitation.email,
        role: invitation.role,
        organizationId: invitation.organizationId,
      });
      
      if (!response.data) {
        throw new Error('Failed to invite member');
      }
      
      return {
        invitationId: response.data.id,
        email: invitation.email,
        role: invitation.role,
        invitedAt: new Date(),
      };
    },
    onSuccess: (_data, variables) => {
      // Update invitation list cache
      queryClient.invalidateQueries({ queryKey: ['invitations'] });
      
      // If organization ID is provided, also update members cache
      if (variables.organizationId) {
        queryClient.invalidateQueries({ 
          queryKey: ['organizations', variables.organizationId, 'members'] 
        });
      }
    }
  });
};

export const useHasPermission = (permissions: PermissionRequest['permissions']) => {
  return useQuery({
    queryKey: ['permissions', permissions],
    queryFn: async (): Promise<PermissionResult> => {
      // Use Better Auth session to check permissions
      const session = await authClient.getSession();
      
      if (!session.data?.user) {
        return {
          hasPermission: false,
          missingPermissions: permissions,
        };
      }
      
      // Simple role-based permission check
      // In a real implementation, this would check against backend permissions
      const userRole = session.data.user.role || 'parent';
      const hasAllPermissions = permissions.every(permission => {
        // Basic permission logic - can be enhanced
        if (userRole === 'admin') return true;
        if (userRole === 'supervisor' && permission.includes('view')) return true;
        if (userRole === 'teacher' && permission.includes('course')) return true;
        if (userRole === 'parent' && permission.includes('child')) return true;
        return false;
      });
      
      return {
        hasPermission: hasAllPermissions,
        missingPermissions: hasAllPermissions ? [] : permissions,
      };
    },
    staleTime: 5 * 60 * 1000, // 5 minutes cache
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: false // Don't retry permission checks
  });
};