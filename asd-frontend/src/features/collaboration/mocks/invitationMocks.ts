import type { ListInvitationsResponse, InvitationWithDetails } from '../types';

export const mockListInvitations = async (_organizationId?: string): Promise<ListInvitationsResponse> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 800));
  
  const currentDate = new Date();
  const futureDate = new Date(currentDate.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days from now
  const pastDate = new Date(currentDate.getTime() - 2 * 24 * 60 * 60 * 1000); // 2 days ago

  // Mock invitations data
  const invitations: InvitationWithDetails[] = [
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
      expiresAt: futureDate,
      createdAt: new Date('2024-08-05')
    },
    {
      id: 'inv-2',
      email: 'parent@example.com',
      role: 'admin',
      status: 'accepted',
      organization: {
        id: 'org-5',
        name: '康复训练中心'
      },
      inviter: {
        user: {
          name: '李医生',
          email: 'doctor.li@example.com'
        }
      },
      expiresAt: pastDate,
      createdAt: new Date('2024-07-28')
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
      expiresAt: futureDate,
      createdAt: new Date('2024-08-08')
    }
  ];

  return { invitations, total: invitations.length };
};

export const mockAcceptInvitation = async (invitationId: string) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Simulate potential error (5% chance)
  if (Math.random() < 0.05) {
    throw new Error('接受邀请失败，请稍后重试');
  }
  
  return { invitationId, status: 'accepted', acceptedAt: new Date() };
};

export const mockRejectInvitation = async (invitationId: string) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 800));
  
  // Simulate potential error (3% chance)
  if (Math.random() < 0.03) {
    throw new Error('拒绝邀请失败，请稍后重试');
  }
  
  return { invitationId, status: 'declined', declinedAt: new Date() };
};

export const mockCancelInvitation = async (invitationId: string) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 600));
  
  // Simulate potential error (2% chance)
  if (Math.random() < 0.02) {
    throw new Error('取消邀请失败，请稍后重试');
  }
  
  return { invitationId, status: 'cancelled', cancelledAt: new Date() };
};

export const mockSetActiveOrganization = async (organizationId: string) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  return { organizationId, setActiveAt: new Date() };
};