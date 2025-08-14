import type { 
  GetOrganizationMembersResponse,
  MemberWithUser,
  MemberRoleUpdateResponse,
  RemoveMemberResponse,
  InviteMemberResponse,
  NewMemberInvitation,
  PermissionRequest,
  PermissionResult 
} from '../types';

export const mockGetOrganizationMembers = async (organizationId: string): Promise<GetOrganizationMembersResponse> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Mock members data
  const members: MemberWithUser[] = [
    {
      id: 'member-1',
      userId: 'user-1',
      organizationId,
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
      organizationId,
      role: 'admin',
      createdAt: new Date('2024-02-10'),
      user: {
        id: 'user-2',
        name: '张老师',
        email: 'teacher.zhang@example.com',
        image: 'https://via.placeholder.com/80x80?text=张'
      }
    },
    {
      id: 'member-3',
      userId: 'user-3',
      organizationId,
      role: 'member',
      createdAt: new Date('2024-03-05'),
      user: {
        id: 'user-3',
        name: '王家长',
        email: 'parent.wang@example.com',
        image: 'https://via.placeholder.com/80x80?text=王'
      }
    },
    {
      id: 'member-4',
      userId: 'user-4',
      organizationId,
      role: 'member',
      createdAt: new Date('2024-03-12'),
      user: {
        id: 'user-4',
        name: '陈医生',
        email: 'doctor.chen@example.com'
      }
    }
  ];

  return { members, total: members.length };
};

export const mockUpdateMemberRole = async (memberId: string, newRole: 'admin' | 'member'): Promise<MemberRoleUpdateResponse> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 800));
  
  // Simulate potential error (2% chance)
  if (Math.random() < 0.02) {
    throw new Error('角色更新失败，请稍后重试');
  }
  
  return {
    memberId,
    newRole,
    updatedAt: new Date()
  };
};

export const mockRemoveMember = async (memberIdOrEmail: string): Promise<RemoveMemberResponse> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1200));
  
  // Simulate potential error (3% chance)
  if (Math.random() < 0.03) {
    throw new Error('移除成员失败，请稍后重试');
  }
  
  return {
    memberId: memberIdOrEmail,
    removedAt: new Date()
  };
};

export const mockInviteMember = async (invitation: NewMemberInvitation): Promise<InviteMemberResponse> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Simulate potential error (4% chance)
  if (Math.random() < 0.04) {
    throw new Error('邀请发送失败，请检查邮箱地址并重试');
  }
  
  return {
    invitationId: `inv-${Date.now()}`,
    email: invitation.email,
    role: invitation.role,
    organizationId: invitation.organizationId || '',
    invitedAt: new Date()
  };
};

export const mockCheckPermissions = async (permissions: PermissionRequest['permissions']): Promise<PermissionResult> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 300));
  
  // Mock permission check - always allow for development
  return {
    hasPermission: true,
    missingPermissions: undefined
  };
};