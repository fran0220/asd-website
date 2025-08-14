/**
 * Professional Service 单元测试
 * 测试专业档案管理服务的核心功能
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { ProfessionalService } from '@/domains/consultation/services/professionalService';
import type { 
  CreateProfessionalProfileRequest,
  UpdateProfessionalProfileRequest,
  ServiceOfferingRequest,
  AvailabilityRequest
} from '@/domains/consultation/validation/professional.validation';

// Mock Prisma client
const mockPrisma = {
  professional: {
    create: vi.fn(),
    findUnique: vi.fn(),
    update: vi.fn(),
    findFirst: vi.fn()
  },
  member: {
    findFirst: vi.fn()
  },
  serviceOffering: {
    create: vi.fn()
  },
  availability: {
    create: vi.fn()
  }
};

vi.mock('@/db/connection', () => ({
  prisma: mockPrisma
}));

// Mock logger
vi.mock('@/utils/logger', () => ({
  logger: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn()
  }
}));

describe('ProfessionalService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('createProfessionalProfile', () => {
    const validProfileData: CreateProfessionalProfileRequest = {
      userId: 'user_123',
      organizationId: 'org_456',
      specializations: ['ASD Assessment', 'Behavioral Analysis'],
      certifications: ['BCBA', 'Licensed Psychologist'],
      bio: '专业的自闭症评估师，有10年经验。'
    };

    it('应该成功创建专业档案', async () => {
      // Mock member exists
      mockPrisma.member.findFirst.mockResolvedValue({
        id: 'member_789',
        userId: 'user_123',
        organizationId: 'org_456'
      });

      // Mock no existing profile
      mockPrisma.professional.findUnique.mockResolvedValue(null);

      // Mock successful profile creation
      const mockProfile = {
        id: 'prof_123',
        userId: 'user_123',
        organizationId: 'org_456',
        specializations: ['ASD Assessment', 'Behavioral Analysis'],
        certifications: ['BCBA', 'Licensed Psychologist'],
        bio: '专业的自闭症评估师，有10年经验。',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        user: {
          id: 'user_123',
          name: 'Dr. Smith',
          email: 'dr.smith@example.com'
        }
      };

      mockPrisma.professional.create.mockResolvedValue(mockProfile);

      const result = await ProfessionalService.createProfessionalProfile(
        validProfileData,
        'user_123'
      );

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockProfile);
      expect(result.message).toBe('专业档案创建成功');

      expect(mockPrisma.member.findFirst).toHaveBeenCalledWith({
        where: {
          userId: 'user_123',
          organizationId: 'org_456'
        }
      });

      expect(mockPrisma.professional.findUnique).toHaveBeenCalledWith({
        where: { userId: 'user_123' }
      });

      expect(mockPrisma.professional.create).toHaveBeenCalledWith({
        data: {
          userId: 'user_123',
          organizationId: 'org_456',
          specializations: ['ASD Assessment', 'Behavioral Analysis'],
          certifications: ['BCBA', 'Licensed Psychologist'],
          bio: '专业的自闭症评估师，有10年经验。'
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        }
      });
    });

    it('应该拒绝非组织成员创建档案', async () => {
      // Mock member not found
      mockPrisma.member.findFirst.mockResolvedValue(null);

      const result = await ProfessionalService.createProfessionalProfile(
        validProfileData,
        'user_123'
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('ORGANIZATION_ACCESS_DENIED');
      expect(result.message).toBe('用户不属于该组织');

      expect(mockPrisma.professional.findUnique).not.toHaveBeenCalled();
      expect(mockPrisma.professional.create).not.toHaveBeenCalled();
    });

    it('应该拒绝创建重复档案', async () => {
      // Mock member exists
      mockPrisma.member.findFirst.mockResolvedValue({
        id: 'member_789',
        userId: 'user_123',
        organizationId: 'org_456'
      });

      // Mock existing profile
      mockPrisma.professional.findUnique.mockResolvedValue({
        id: 'prof_existing',
        userId: 'user_123'
      });

      const result = await ProfessionalService.createProfessionalProfile(
        validProfileData,
        'user_123'
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('PROFILE_ALREADY_EXISTS');
      expect(result.message).toBe('专业档案已存在');

      expect(mockPrisma.professional.create).not.toHaveBeenCalled();
    });

    it('应该正确处理数据库错误', async () => {
      mockPrisma.member.findFirst.mockResolvedValue({
        id: 'member_789',
        userId: 'user_123',
        organizationId: 'org_456'
      });

      mockPrisma.professional.findUnique.mockResolvedValue(null);
      mockPrisma.professional.create.mockRejectedValue(new Error('Database error'));

      const result = await ProfessionalService.createProfessionalProfile(
        validProfileData,
        'user_123'
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('CREATE_PROFILE_FAILED');
      expect(result.message).toBe('创建专业档案失败');
    });
  });

  describe('updateProfessionalProfile', () => {
    const updateData: UpdateProfessionalProfileRequest = {
      specializations: ['ASD Assessment', 'Speech Therapy'],
      bio: '更新的专业简介',
      isActive: true
    };

    it('应该成功更新专业档案', async () => {
      const existingProfile = {
        id: 'prof_123',
        userId: 'user_123',
        organizationId: 'org_456'
      };

      const updatedProfile = {
        ...existingProfile,
        specializations: ['ASD Assessment', 'Speech Therapy'],
        bio: '更新的专业简介',
        isActive: true,
        updatedAt: new Date(),
        user: {
          id: 'user_123',
          name: 'Dr. Smith',
          email: 'dr.smith@example.com'
        }
      };

      mockPrisma.professional.findUnique.mockResolvedValue(existingProfile);
      mockPrisma.professional.update.mockResolvedValue(updatedProfile);

      const result = await ProfessionalService.updateProfessionalProfile(
        'prof_123',
        updateData,
        'user_123'
      );

      expect(result.success).toBe(true);
      expect(result.data).toEqual(updatedProfile);
      expect(result.message).toBe('专业档案更新成功');

      expect(mockPrisma.professional.update).toHaveBeenCalledWith({
        where: { id: 'prof_123' },
        data: {
          specializations: ['ASD Assessment', 'Speech Therapy'],
          bio: '更新的专业简介',
          isActive: true
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        }
      });
    });

    it('应该拒绝更新不存在的档案', async () => {
      mockPrisma.professional.findUnique.mockResolvedValue(null);

      const result = await ProfessionalService.updateProfessionalProfile(
        'prof_nonexistent',
        updateData,
        'user_123'
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('PROFILE_NOT_FOUND');
      expect(result.message).toBe('专业档案不存在');

      expect(mockPrisma.professional.update).not.toHaveBeenCalled();
    });

    it('应该拒绝非所有者更新档案', async () => {
      const existingProfile = {
        id: 'prof_123',
        userId: 'user_different',
        organizationId: 'org_456'
      };

      mockPrisma.professional.findUnique.mockResolvedValue(existingProfile);

      const result = await ProfessionalService.updateProfessionalProfile(
        'prof_123',
        updateData,
        'user_123'
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('ACCESS_DENIED');
      expect(result.message).toBe('无权限修改此档案');

      expect(mockPrisma.professional.update).not.toHaveBeenCalled();
    });
  });

  describe('getProfessionalProfile', () => {
    const mockProfile = {
      id: 'prof_123',
      userId: 'user_123',
      organizationId: 'org_456',
      specializations: ['ASD Assessment'],
      certifications: ['BCBA'],
      bio: '专业简介',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      user: {
        id: 'user_123',
        name: 'Dr. Smith',
        email: 'dr.smith@example.com'
      },
      serviceOfferings: [{
        id: 'service_1',
        consultationType: 'INITIAL_ASSESSMENT',
        duration: 60,
        rate: 300,
        description: '初次评估服务'
      }],
      availabilities: [{
        id: 'avail_1',
        dayOfWeek: 1,
        startTime: '09:00',
        endTime: '17:00'
      }]
    };

    it('应该返回公开视图（默认）', async () => {
      mockPrisma.professional.findUnique.mockResolvedValue(mockProfile);

      const result = await ProfessionalService.getProfessionalProfile(
        'prof_123',
        { view: 'public', includeServices: false, includeAvailability: false }
      );

      expect(result.success).toBe(true);
      expect(result.data).toEqual({
        id: 'prof_123',
        specializations: ['ASD Assessment'],
        bio: '专业简介',
        isActive: true,
        user: mockProfile.user
      });
    });

    it('应该返回完整视图（档案所有者）', async () => {
      mockPrisma.professional.findUnique.mockResolvedValue(mockProfile);

      const result = await ProfessionalService.getProfessionalProfile(
        'prof_123',
        { view: 'full', includeServices: true, includeAvailability: true },
        'user_123'
      );

      expect(result.success).toBe(true);
      expect(result.data.organizationId).toBe('org_456');
      expect(result.data.certifications).toEqual(['BCBA']);
      expect(result.data.serviceOfferings).toBeDefined();
      expect(result.data.availabilities).toBeDefined();
    });

    it('应该包含基本服务信息（公开视图）', async () => {
      mockPrisma.professional.findUnique.mockResolvedValue(mockProfile);

      const result = await ProfessionalService.getProfessionalProfile(
        'prof_123',
        { view: 'public', includeServices: true, includeAvailability: false }
      );

      expect(result.success).toBe(true);
      expect(result.data.serviceOfferings).toEqual([{
        id: 'service_1',
        consultationType: 'INITIAL_ASSESSMENT',
        duration: 60,
        description: '初次评估服务'
      }]);
    });

    it('应该拒绝访问不存在的档案', async () => {
      mockPrisma.professional.findUnique.mockResolvedValue(null);

      const result = await ProfessionalService.getProfessionalProfile(
        'prof_nonexistent',
        { view: 'public', includeServices: false, includeAvailability: false }
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('PROFILE_NOT_FOUND');
      expect(result.message).toBe('专业档案不存在');
    });
  });

  describe('createServiceOffering', () => {
    const serviceData: ServiceOfferingRequest = {
      consultationType: 'INITIAL_ASSESSMENT',
      duration: 60,
      rate: 300,
      description: '初次评估服务',
      isActive: true
    };

    it('应该成功创建服务配置', async () => {
      const mockProfile = {
        id: 'prof_123',
        userId: 'user_123'
      };

      const mockService = {
        id: 'service_123',
        professionalId: 'prof_123',
        ...serviceData,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPrisma.professional.findUnique.mockResolvedValue(mockProfile);
      mockPrisma.serviceOffering.create.mockResolvedValue(mockService);

      const result = await ProfessionalService.createServiceOffering(
        'prof_123',
        serviceData,
        'user_123'
      );

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockService);
      expect(result.message).toBe('服务配置创建成功');

      expect(mockPrisma.serviceOffering.create).toHaveBeenCalledWith({
        data: {
          professionalId: 'prof_123',
          consultationType: 'INITIAL_ASSESSMENT',
          duration: 60,
          rate: 300,
          description: '初次评估服务',
          isActive: true
        }
      });
    });

    it('应该拒绝非所有者创建服务配置', async () => {
      const mockProfile = {
        id: 'prof_123',
        userId: 'user_different'
      };

      mockPrisma.professional.findUnique.mockResolvedValue(mockProfile);

      const result = await ProfessionalService.createServiceOffering(
        'prof_123',
        serviceData,
        'user_123'
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('ACCESS_DENIED');
      expect(result.message).toBe('无权限操作此档案');

      expect(mockPrisma.serviceOffering.create).not.toHaveBeenCalled();
    });

    it('应该拒绝为不存在的档案创建服务配置', async () => {
      mockPrisma.professional.findUnique.mockResolvedValue(null);

      const result = await ProfessionalService.createServiceOffering(
        'prof_nonexistent',
        serviceData,
        'user_123'
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('ACCESS_DENIED');
      expect(result.message).toBe('无权限操作此档案');

      expect(mockPrisma.serviceOffering.create).not.toHaveBeenCalled();
    });
  });

  describe('createAvailability', () => {
    const availabilityData: AvailabilityRequest = {
      dayOfWeek: 1,
      startTime: '09:00',
      endTime: '17:00',
      timeZone: 'Asia/Shanghai',
      isRecurring: true,
      specificDate: '2024-12-25'
    };

    it('应该成功创建可用性配置', async () => {
      const mockProfile = {
        id: 'prof_123',
        userId: 'user_123'
      };

      const mockAvailability = {
        id: 'avail_123',
        professionalId: 'prof_123',
        dayOfWeek: 1,
        startTime: '09:00',
        endTime: '17:00',
        timeZone: 'Asia/Shanghai',
        isRecurring: true,
        specificDate: new Date('2024-12-25'),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPrisma.professional.findUnique.mockResolvedValue(mockProfile);
      mockPrisma.availability.create.mockResolvedValue(mockAvailability);

      const result = await ProfessionalService.createAvailability(
        'prof_123',
        availabilityData,
        'user_123'
      );

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockAvailability);
      expect(result.message).toBe('可用性配置创建成功');

      expect(mockPrisma.availability.create).toHaveBeenCalledWith({
        data: {
          professionalId: 'prof_123',
          dayOfWeek: 1,
          startTime: '09:00',
          endTime: '17:00',
          timeZone: 'Asia/Shanghai',
          isRecurring: true,
          specificDate: new Date('2024-12-25')
        }
      });
    });

    it('应该正确处理无具体日期的重复可用性', async () => {
      const mockProfile = {
        id: 'prof_123',
        userId: 'user_123'
      };

      const recurringData = {
        ...availabilityData,
        specificDate: undefined
      };

      mockPrisma.professional.findUnique.mockResolvedValue(mockProfile);
      mockPrisma.availability.create.mockResolvedValue({
        id: 'avail_123',
        professionalId: 'prof_123',
        ...recurringData,
        specificDate: null
      });

      const result = await ProfessionalService.createAvailability(
        'prof_123',
        recurringData,
        'user_123'
      );

      expect(result.success).toBe(true);
      expect(mockPrisma.availability.create).toHaveBeenCalledWith({
        data: {
          professionalId: 'prof_123',
          dayOfWeek: 1,
          startTime: '09:00',
          endTime: '17:00',
          timeZone: 'Asia/Shanghai',
          isRecurring: true,
          specificDate: null
        }
      });
    });

    it('应该拒绝非所有者创建可用性配置', async () => {
      const mockProfile = {
        id: 'prof_123',
        userId: 'user_different'
      };

      mockPrisma.professional.findUnique.mockResolvedValue(mockProfile);

      const result = await ProfessionalService.createAvailability(
        'prof_123',
        availabilityData,
        'user_123'
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('ACCESS_DENIED');
      expect(result.message).toBe('无权限操作此档案');

      expect(mockPrisma.availability.create).not.toHaveBeenCalled();
    });
  });

  describe('错误处理', () => {
    it('应该正确记录创建档案的错误日志', async () => {
      const { logger } = await import('@/utils/logger');
      
      mockPrisma.member.findFirst.mockRejectedValue(new Error('Database connection failed'));

      const validProfileData: CreateProfessionalProfileRequest = {
        userId: 'user_123',
        organizationId: 'org_456',
        specializations: ['ASD Assessment'],
        certifications: ['BCBA'],
        bio: '测试简介'
      };

      const result = await ProfessionalService.createProfessionalProfile(
        validProfileData,
        'user_123'
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('CREATE_PROFILE_FAILED');
      
      expect(logger.error).toHaveBeenCalledWith(
        '创建专业档案失败',
        expect.objectContaining({
          error: expect.any(Error),
          data: validProfileData
        })
      );
    });

    it('应该正确记录更新档案的错误日志', async () => {
      const { logger } = await import('@/utils/logger');
      
      mockPrisma.professional.findUnique.mockRejectedValue(new Error('Database error'));

      const updateData: UpdateProfessionalProfileRequest = {
        bio: '更新的简介'
      };

      const result = await ProfessionalService.updateProfessionalProfile(
        'prof_123',
        updateData,
        'user_123'
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('UPDATE_PROFILE_FAILED');
      
      expect(logger.error).toHaveBeenCalledWith(
        '更新专业档案失败',
        expect.objectContaining({
          error: expect.any(Error),
          profileId: 'prof_123',
          data: updateData
        })
      );
    });
  });
});