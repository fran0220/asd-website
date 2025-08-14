/**
 * Tests for Query Builders
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { 
  OrganizationResourceBuilder, 
  UserResourceBuilder, 
  SearchQueryBuilder,
  createQueryBuilder 
} from '../../../../asd-backend/src/shared/database/queryBuilders';

// Mock Prisma client
const mockPrismaModel = {
  findMany: vi.fn(),
  findFirst: vi.fn(),
  count: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
};

const mockPrisma = {
  testModel: mockPrismaModel,
};

// Mock logger
vi.mock('../../../../asd-backend/src/utils/logger', () => ({
  logger: {
    error: vi.fn(),
  },
}));

describe('Query Builders', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('OrganizationResourceBuilder', () => {
    let builder: OrganizationResourceBuilder<any>;

    beforeEach(() => {
      builder = new OrganizationResourceBuilder(mockPrisma as any, 'testModel');
    });

    describe('getByOrganization', () => {
      it('should fetch paginated resources for organization', async () => {
        const organizationId = 'org-123';
        const mockItems = [{ id: '1', name: 'Test 1' }, { id: '2', name: 'Test 2' }];
        const mockCount = 10;

        mockPrismaModel.findMany.mockResolvedValue(mockItems);
        mockPrismaModel.count.mockResolvedValue(mockCount);

        const result = await builder.getByOrganization(organizationId, {
          page: 1,
          limit: 5,
        });

        expect(mockPrismaModel.findMany).toHaveBeenCalledWith({
          where: { organizationId },
          skip: 0,
          take: 5,
          orderBy: { createdAt: 'desc' },
          include: undefined,
        });

        expect(mockPrismaModel.count).toHaveBeenCalledWith({
          where: { organizationId },
        });

        expect(result).toEqual({
          items: mockItems,
          pagination: {
            page: 1,
            limit: 5,
            total: 10,
            totalPages: 2,
            hasNext: true,
            hasPrev: false,
          },
        });
      });

      it('should apply custom sorting and filtering', async () => {
        const organizationId = 'org-123';
        const mockItems = [];
        const mockCount = 0;

        mockPrismaModel.findMany.mockResolvedValue(mockItems);
        mockPrismaModel.count.mockResolvedValue(mockCount);

        await builder.getByOrganization(organizationId, {
          sortBy: 'name',
          sortOrder: 'asc',
          where: { status: 'ACTIVE' },
        });

        expect(mockPrismaModel.findMany).toHaveBeenCalledWith({
          where: { organizationId, status: 'ACTIVE' },
          skip: 0,
          take: 10,
          orderBy: { name: 'asc' },
          include: undefined,
        });
      });
    });

    describe('getById', () => {
      it('should fetch single resource by ID with organization validation', async () => {
        const organizationId = 'org-123';
        const resourceId = 'resource-456';
        const mockResource = { id: resourceId, name: 'Test Resource' };

        mockPrismaModel.findFirst.mockResolvedValue(mockResource);

        const result = await builder.getById(resourceId, organizationId);

        expect(mockPrismaModel.findFirst).toHaveBeenCalledWith({
          where: { organizationId, id: resourceId },
          include: undefined,
        });

        expect(result).toEqual(mockResource);
      });

      it('should return null when resource not found', async () => {
        const organizationId = 'org-123';
        const resourceId = 'nonexistent';

        mockPrismaModel.findFirst.mockResolvedValue(null);

        const result = await builder.getById(resourceId, organizationId);

        expect(result).toBeNull();
      });
    });

    describe('create', () => {
      it('should create resource with organization association', async () => {
        const organizationId = 'org-123';
        const data = { name: 'New Resource' };
        const mockCreated = { id: 'new-123', ...data, organizationId };

        mockPrismaModel.create.mockResolvedValue(mockCreated);

        const result = await builder.create(data, organizationId);

        expect(mockPrismaModel.create).toHaveBeenCalledWith({
          data: { ...data, organizationId },
        });

        expect(result).toEqual(mockCreated);
      });
    });

    describe('update', () => {
      it('should update existing resource with organization validation', async () => {
        const organizationId = 'org-123';
        const resourceId = 'resource-456';
        const updateData = { name: 'Updated Name' };
        const mockExisting = { id: resourceId, organizationId, name: 'Old Name' };
        const mockUpdated = { ...mockExisting, ...updateData };

        mockPrismaModel.findFirst.mockResolvedValue(mockExisting);
        mockPrismaModel.update.mockResolvedValue(mockUpdated);

        const result = await builder.update(resourceId, organizationId, updateData);

        expect(mockPrismaModel.findFirst).toHaveBeenCalledWith({
          where: { organizationId, id: resourceId },
          include: undefined,
        });

        expect(mockPrismaModel.update).toHaveBeenCalledWith({
          where: { id: resourceId },
          data: updateData,
        });

        expect(result).toEqual(mockUpdated);
      });

      it('should return null when resource does not exist', async () => {
        const organizationId = 'org-123';
        const resourceId = 'nonexistent';
        const updateData = { name: 'Updated Name' };

        mockPrismaModel.findFirst.mockResolvedValue(null);

        const result = await builder.update(resourceId, organizationId, updateData);

        expect(result).toBeNull();
        expect(mockPrismaModel.update).not.toHaveBeenCalled();
      });
    });

    describe('delete', () => {
      it('should delete existing resource with organization validation', async () => {
        const organizationId = 'org-123';
        const resourceId = 'resource-456';
        const mockExisting = { id: resourceId, organizationId };

        mockPrismaModel.findFirst.mockResolvedValue(mockExisting);
        mockPrismaModel.delete.mockResolvedValue(mockExisting);

        const result = await builder.delete(resourceId, organizationId);

        expect(mockPrismaModel.findFirst).toHaveBeenCalledWith({
          where: { organizationId, id: resourceId },
          include: undefined,
        });

        expect(mockPrismaModel.delete).toHaveBeenCalledWith({
          where: { id: resourceId },
        });

        expect(result).toBe(true);
      });

      it('should return false when resource does not exist', async () => {
        const organizationId = 'org-123';
        const resourceId = 'nonexistent';

        mockPrismaModel.findFirst.mockResolvedValue(null);

        const result = await builder.delete(resourceId, organizationId);

        expect(result).toBe(false);
        expect(mockPrismaModel.delete).not.toHaveBeenCalled();
      });
    });

    describe('softDelete', () => {
      it('should soft delete resource by setting isDeleted flag', async () => {
        const organizationId = 'org-123';
        const resourceId = 'resource-456';
        const mockExisting = { id: resourceId, organizationId };
        const mockUpdated = { ...mockExisting, isDeleted: true, deletedAt: expect.any(Date) };

        mockPrismaModel.findFirst.mockResolvedValue(mockExisting);
        mockPrismaModel.update.mockResolvedValue(mockUpdated);

        const result = await builder.softDelete(resourceId, organizationId);

        expect(mockPrismaModel.update).toHaveBeenCalledWith({
          where: { id: resourceId },
          data: {
            isDeleted: true,
            deletedAt: expect.any(Date),
          },
        });

        expect(result).toBe(true);
      });
    });
  });

  describe('SearchQueryBuilder', () => {
    let searchBuilder: SearchQueryBuilder<any>;

    beforeEach(() => {
      searchBuilder = new SearchQueryBuilder(mockPrisma as any, 'testModel');
    });

    describe('search', () => {
      it('should perform full-text search with organization scoping', async () => {
        const organizationId = 'org-123';
        const searchQuery = 'test query';
        const searchFields = ['name', 'description'];
        const mockResults = [{ id: '1', name: 'Test Item' }];
        const mockCount = 1;

        mockPrismaModel.findMany.mockResolvedValue(mockResults);
        mockPrismaModel.count.mockResolvedValue(mockCount);

        const result = await searchBuilder.search(
          organizationId,
          searchQuery,
          searchFields,
          { page: 1, limit: 10 }
        );

        expect(mockPrismaModel.findMany).toHaveBeenCalledWith({
          where: {
            organizationId,
            OR: [
              { name: { contains: searchQuery, mode: 'insensitive' } },
              { description: { contains: searchQuery, mode: 'insensitive' } },
            ],
          },
          skip: 0,
          take: 10,
          orderBy: { _relevance: 'desc' },
          include: undefined,
        });

        expect(result).toEqual({
          items: mockResults,
          pagination: {
            page: 1,
            limit: 10,
            total: 1,
            totalPages: 1,
            hasNext: false,
            hasPrev: false,
          },
        });
      });
    });
  });

  describe('createQueryBuilder factory', () => {
    it('should create organization query builder', () => {
      const builder = createQueryBuilder.organization(mockPrisma as any, 'testModel');
      expect(builder).toBeInstanceOf(OrganizationResourceBuilder);
    });

    it('should create user query builder', () => {
      const builder = createQueryBuilder.user(mockPrisma as any, 'testModel');
      expect(builder).toBeInstanceOf(UserResourceBuilder);
    });

    it('should create search query builder', () => {
      const builder = createQueryBuilder.search(mockPrisma as any, 'testModel');
      expect(builder).toBeInstanceOf(SearchQueryBuilder);
    });
  });
});