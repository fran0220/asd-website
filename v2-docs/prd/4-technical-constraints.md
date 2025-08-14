# 4. Technical Constraints

## Integration Requirements
- **Better Auth Organization**: Leverage 95% mature plugin for multi-tenant architecture
- **Existing Database**: Work within current PostgreSQL schema, incremental migrations only
- **API Consistency**: Maintain RESTful patterns established in existing backend
- **Frontend Framework**: Continue with React + Chakra UI ecosystem

## Technology Stack Constraints
- **Backend**: Must use Hono framework, Prisma ORM, TypeScript
- **Database**: PostgreSQL with Redis caching layer
- **Cloud Platform**: Alibaba Cloud services (ECS, RDS, OSS, DirectMail)
- **Build System**: Vite for frontend, existing deployment pipeline

## Risk Assessment
- **Technical Risk**: Better Auth Organization plugin maturity (95% complete, 5% unknown)
- **Integration Risk**: Frontend-backend alignment complexity (currently 28% gaps)
- **Business Risk**: User adoption of new consultation model
- **Timeline Risk**: 12-week MVP delivery with 62.5% resource reduction

## Mitigation Strategies  
- **Phased Rollout**: Gradual feature release with canary deployment
- **Feature Toggles**: Dynamic feature enablement for risk management
- **Automated Testing**: Comprehensive E2E test suite before production
- **Rollback Plans**: Database and application rollback procedures
