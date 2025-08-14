/**
 * Contract Service Unit Tests
 * Tests for core contract management functionality
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ContractService } from '../../../asd-backend/src/domains/contract/services/contractService';
import type { PrismaClient } from '../../../asd-backend/src/generated/prisma';
import type { CreateContractData } from '../../../asd-backend/src/domains/contract/types/contract.types';

// Mock Prisma client
const mockPrisma = {
  project: {
    findFirst: vi.fn(),
  },
  contract: {
    create: vi.fn(),
    findFirst: vi.fn(),
    findUnique: vi.fn(),
    findMany: vi.fn(),
    update: vi.fn(),
  },
  contractTemplate: {
    findFirst: vi.fn(),
  },
  contractSignature: {
    create: vi.fn(),
  },
} as unknown as PrismaClient;

describe('ContractService', () => {
  let contractService: ContractService;

  beforeEach(() => {
    vi.clearAllMocks();
    contractService = new ContractService(mockPrisma);
  });

  describe('createContractFromProject', () => {
    const mockCreateData: CreateContractData = {
      projectId: 'project-123',
      contractTemplateId: 'template-123',
      totalAmount: 1000,
      paymentTerms: 'Monthly',
      customTerms: {},
    };

    it('should create contract successfully with valid data', async () => {
      // Mock project exists
      mockPrisma.project.findFirst = vi.fn().mockResolvedValue({
        id: 'project-123',
        title: 'Test Project',
        organizationId: 'org-123',
      });

      // Mock template exists
      mockPrisma.contractTemplate.findFirst = vi.fn().mockResolvedValue({
        id: 'template-123',
        templateContent: 'Contract for {{PROJECT_TITLE}}',
        templateName: 'STANDARD',
      });

      // Mock contract creation
      const mockContract = {
        id: 'contract-123',
        projectId: 'project-123',
        status: 'DRAFT',
        project: { id: 'project-123', title: 'Test Project', organizationId: 'org-123' },
        contractTemplate: { id: 'template-123' },
        signatures: [],
      };
      mockPrisma.contract.create = vi.fn().mockResolvedValue(mockContract);

      const result = await contractService.createContractFromProject(mockCreateData, 'org-123');

      expect(result).toEqual(mockContract);
      expect(mockPrisma.project.findFirst).toHaveBeenCalledWith({
        where: { id: 'project-123', organizationId: 'org-123' },
        include: { members: true, assessment: true },
      });
    });

    it('should throw error when project not found', async () => {
      mockPrisma.project.findFirst = vi.fn().mockResolvedValue(null);

      await expect(
        contractService.createContractFromProject(mockCreateData, 'org-123')
      ).rejects.toThrow('Project with ID project-123 not found or access denied');
    });
  });

  describe('getContractById', () => {
    it('should return contract when found', async () => {
      const mockContract = {
        id: 'contract-123',
        projectId: 'project-123',
        status: 'DRAFT',
        project: { id: 'project-123', title: 'Test Project', organizationId: 'org-123' },
        contractTemplate: { id: 'template-123' },
        signatures: [],
      };
      mockPrisma.contract.findFirst = vi.fn().mockResolvedValue(mockContract);

      const result = await contractService.getContractById('contract-123', 'org-123');

      expect(result).toEqual(mockContract);
      expect(mockPrisma.contract.findFirst).toHaveBeenCalledWith({
        where: { id: 'contract-123', organizationId: 'org-123' },
        include: {
          project: { select: { id: true, title: true, organizationId: true } },
          contractTemplate: true,
          signatures: {
            include: {
              signer: { select: { id: true, name: true, email: true } },
            },
          },
        },
      });
    });

    it('should return null when contract not found', async () => {
      mockPrisma.contract.findFirst = vi.fn().mockResolvedValue(null);

      const result = await contractService.getContractById('nonexistent', 'org-123');

      expect(result).toBeNull();
    });
  });

  describe('getContractsByProject', () => {
    it('should return contracts for project', async () => {
      const mockContracts = [
        {
          id: 'contract-1',
          projectId: 'project-123',
          status: 'DRAFT',
          totalAmount: { toNumber: () => 1000 },
          createdAt: new Date('2025-01-01'),
          signatures: [],
        },
        {
          id: 'contract-2',
          projectId: 'project-123',
          status: 'EXECUTED',
          totalAmount: { toNumber: () => 2000 },
          createdAt: new Date('2025-01-02'),
          signatures: [
            { signerRole: 'CLIENT' },
            { signerRole: 'PROFESSIONAL' },
          ],
        },
      ];
      mockPrisma.contract.findMany = vi.fn().mockResolvedValue(mockContracts);

      const result = await contractService.getContractsByProject('project-123', 'org-123');

      expect(result).toHaveLength(2);
      expect(result[0].signatureStatus.signingProgress).toBe(0);
      expect(result[1].signatureStatus.signingProgress).toBe(100);
    });
  });
});