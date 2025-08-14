/**
 * Tests for Organization Middleware
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { organizationMiddleware, getOrganizationContext, validateOrganizationAccess } from '../../../../asd-backend/src/shared/middleware/organizationMiddleware';

// Mock Prisma
const mockPrisma = {
  member: {
    findFirst: vi.fn(),
  },
};

// Mock dependencies
vi.mock('../../../../asd-backend/src/db/connection', () => ({
  prisma: mockPrisma,
}));

vi.mock('../../../../asd-backend/src/utils/logger', () => ({
  logger: {
    debug: vi.fn(),
    error: vi.fn(),
  },
}));

describe('Organization Middleware', () => {
  let mockContext: any;
  let mockNext: any;

  beforeEach(() => {
    mockContext = {
      get: vi.fn(),
      set: vi.fn(),
      json: vi.fn(),
      req: {
        header: vi.fn(),
        query: vi.fn(),
        path: '/test',
      },
    };
    mockNext = vi.fn();
    vi.clearAllMocks();
  });

  describe('organizationMiddleware', () => {
    it('should return 401 when user is not authenticated', async () => {
      mockContext.get.mockReturnValue(null);
      mockContext.json.mockReturnValue('unauthorized');

      const middleware = organizationMiddleware();
      const result = await middleware(mockContext, mockNext);

      expect(mockContext.json).toHaveBeenCalledWith({
        success: false,
        message: 'Authentication required'
      }, 401);
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should get organization ID from header', async () => {
      const userId = 'user-123';
      const orgId = 'org-456';
      
      mockContext.get.mockReturnValue({ id: userId });
      mockContext.req.header.mockReturnValue(orgId);
      mockContext.req.query.mockReturnValue(undefined);
      
      const mockMembership = {
        organizationId: orgId,
        role: 'ADMIN',
        organization: { id: orgId, name: 'Test Org' },
      };
      
      mockPrisma.member.findFirst.mockResolvedValue(mockMembership);

      const middleware = organizationMiddleware();
      await middleware(mockContext, mockNext);

      expect(mockContext.set).toHaveBeenCalledWith('organization', {
        organizationId: orgId,
        organization: mockMembership.organization,
        memberRole: 'ADMIN',
      });
      expect(mockNext).toHaveBeenCalled();
    });

    it('should get organization ID from query params', async () => {
      const userId = 'user-123';
      const orgId = 'org-456';
      
      mockContext.get.mockReturnValue({ id: userId });
      mockContext.req.header.mockReturnValue(undefined);
      mockContext.req.query.mockReturnValue(orgId);
      
      const mockMembership = {
        organizationId: orgId,
        role: 'PROFESSIONAL',
        organization: { id: orgId, name: 'Test Org' },
      };
      
      mockPrisma.member.findFirst.mockResolvedValue(mockMembership);

      const middleware = organizationMiddleware();
      await middleware(mockContext, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    it('should return 403 when user is not member of organization', async () => {
      const userId = 'user-123';
      const orgId = 'org-456';
      
      mockContext.get.mockReturnValue({ id: userId });
      mockContext.req.header.mockReturnValue(orgId);
      mockPrisma.member.findFirst.mockResolvedValue(null);
      mockContext.json.mockReturnValue('forbidden');

      const middleware = organizationMiddleware();
      const result = await middleware(mockContext, mockNext);

      expect(mockContext.json).toHaveBeenCalledWith({
        success: false,
        message: 'Access denied to organization'
      }, 403);
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should check required permissions', async () => {
      const userId = 'user-123';
      const orgId = 'org-456';
      
      mockContext.get.mockReturnValue({ id: userId });
      mockContext.req.header.mockReturnValue(orgId);
      
      const mockMembership = {
        organizationId: orgId,
        role: 'CLIENT', // Client role should not have create permissions
        organization: { id: orgId, name: 'Test Org' },
      };
      
      mockPrisma.member.findFirst.mockResolvedValue(mockMembership);
      mockContext.json.mockReturnValue('forbidden');

      const middleware = organizationMiddleware(['create_projects']);
      const result = await middleware(mockContext, mockNext);

      expect(mockContext.json).toHaveBeenCalledWith({
        success: false,
        message: 'Insufficient permissions'
      }, 403);
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should allow admin users all permissions', async () => {
      const userId = 'user-123';
      const orgId = 'org-456';
      
      mockContext.get.mockReturnValue({ id: userId });
      mockContext.req.header.mockReturnValue(orgId);
      
      const mockMembership = {
        organizationId: orgId,
        role: 'ADMIN', // Admin should have all permissions
        organization: { id: orgId, name: 'Test Org' },
      };
      
      mockPrisma.member.findFirst.mockResolvedValue(mockMembership);

      const middleware = organizationMiddleware(['create_projects', 'delete_projects']);
      await middleware(mockContext, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    it('should handle database errors gracefully', async () => {
      const userId = 'user-123';
      const orgId = 'org-456';
      
      mockContext.get.mockReturnValue({ id: userId });
      mockContext.req.header.mockReturnValue(orgId);
      mockPrisma.member.findFirst.mockRejectedValue(new Error('Database connection failed'));
      mockContext.json.mockReturnValue('server error');

      const middleware = organizationMiddleware();
      const result = await middleware(mockContext, mockNext);

      expect(mockContext.json).toHaveBeenCalledWith({
        success: false,
        message: 'Organization validation failed'
      }, 500);
      expect(mockNext).not.toHaveBeenCalled();
    });
  });

  describe('getOrganizationContext', () => {
    it('should return organization context when available', () => {
      const orgContext = {
        organizationId: 'org-123',
        organization: { id: 'org-123', name: 'Test' },
        memberRole: 'ADMIN',
      };
      
      mockContext.get.mockReturnValue(orgContext);

      const result = getOrganizationContext(mockContext);

      expect(result).toEqual(orgContext);
    });

    it('should throw error when organization context not found', () => {
      mockContext.get.mockReturnValue(null);

      expect(() => getOrganizationContext(mockContext)).toThrow(
        'Organization context not found. Ensure organizationMiddleware is used.'
      );
    });
  });

  describe('validateOrganizationAccess', () => {
    it('should return true when organization IDs match', () => {
      const orgId = 'org-123';
      const result = validateOrganizationAccess(orgId, orgId);
      expect(result).toBe(true);
    });

    it('should return false when organization IDs do not match', () => {
      const result = validateOrganizationAccess('org-123', 'org-456');
      expect(result).toBe(false);
    });
  });
});