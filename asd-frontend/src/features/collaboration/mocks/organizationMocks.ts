import type { ListOrganizationsResponse, OrganizationWithMembership } from '../types';

export const mockListOrganizations = async (): Promise<ListOrganizationsResponse> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1200));
  
  // Mock organizations data
  const organizations: OrganizationWithMembership[] = [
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
    },
    {
      organization: {
        id: 'org-2',
        name: '家长互助支持小组',
        slug: 'parent-support-group',
        logo: 'https://via.placeholder.com/80x80?text=JZ',
        createdAt: new Date('2024-02-10'),
      },
      membership: {
        role: 'admin',
        joinedAt: new Date('2024-02-12')
      }
    },
    {
      organization: {
        id: 'org-3',
        name: '专业咨询师联盟',
        slug: 'professional-alliance',
        createdAt: new Date('2024-03-05'),
      },
      membership: {
        role: 'member',
        joinedAt: new Date('2024-03-08')
      }
    }
  ];

  return { organizations, total: organizations.length };
};