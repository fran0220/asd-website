# 10. Coding Standards and Conventions

## Existing Standards Compliance

**Code Style:** TypeScript strict mode, ESLint configuration with security plugins, Prettier formatting
**Linting Rules:** 200-line file limits, 8-file folder limits, no-secrets validation, security scanning
**Testing Patterns:** Vitest with comprehensive E2E, integration, and unit test coverage
**Documentation Style:** JSDoc comments, comprehensive README files, architectural documentation

## Enhancement-Specific Standards

- **Consultation Domain Patterns:** Follow existing domain-driven design conventions for new consultation entities
- **API Consistency:** Maintain Hono + Zod OpenAPI patterns for all new consultation endpoints
- **Better Auth Integration:** Use established organization-based permission patterns for consultation access control

## Critical Integration Rules

- **Existing API Compatibility:** Maintain 100% backward compatibility with current course and user management APIs
- **Database Integration:** Use additive-only schema changes, leverage existing Prisma migration infrastructure
- **Error Handling:** Follow established error handling patterns, integrate with existing logging middleware
- **Logging Consistency:** Use existing Winston logging configuration, extend with consultation-specific log categories
