# 8. Source Tree Integration

## Existing Project Structure

```
asd-backend/
├── src/
│   ├── auth/                    # Better Auth integration (95% complete)
│   ├── domains/                 # Domain-driven architecture
│   ├── services/                # Service layer (extend for consultation)
│   ├── routes/                  # API endpoints (extend for consultation)
│   ├── middleware/              # Security, validation, performance
│   └── utils/                   # Shared utilities
├── prisma/                      # Database schema and migrations
└── tests/                       # Comprehensive testing infrastructure

asd-frontend/
├── src/
│   ├── components/              # UI component library
│   ├── features/                # Feature-specific logic
│   ├── services/                # API integration (remove mocks)
│   ├── stores/                  # State management (Zustand)
│   └── pages/                   # Route components
```

## New File Organization

```
asd-backend/
├── src/
│   ├── domains/
│   │   ├── consultation/           # New consultation domain
│   │   │   ├── consultationService.ts
│   │   │   ├── consultationRoutes.ts
│   │   │   └── consultationValidation.ts
│   │   ├── assessment/             # New assessment domain
│   │   │   ├── assessmentService.ts
│   │   │   ├── reportGenerator.ts
│   │   │   └── pricingEngine.ts
│   │   ├── project/                # New project domain
│   │   │   ├── projectService.ts
│   │   │   ├── milestoneTracker.ts
│   │   │   └── sessionManager.ts
│   │   └── contract/               # New contract domain
│   │       ├── contractService.ts
│   │       ├── signatureManager.ts
│   │       └── templateEngine.ts
│   ├── routes/
│   │   ├── collaboration/          # Enhanced collaboration routes
│   │   │   ├── consultations.ts   # New consultation endpoints
│   │   │   ├── assessments.ts     # New assessment endpoints
│   │   │   ├── projects.ts        # New project endpoints
│   │   │   └── contracts.ts       # New contract endpoints

asd-frontend/
├── src/
│   ├── features/
│   │   ├── consultation/           # New consultation feature
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── services/
│   │   ├── assessment/             # New assessment feature
│   │   │   ├── components/
│   │   │   ├── forms/
│   │   │   └── reports/
│   │   ├── project/                # New project feature
│   │   │   ├── workspace/
│   │   │   ├── tracking/
│   │   │   └── collaboration/
│   │   └── contract/               # New contract feature
│   │       ├── templates/
│   │       ├── signature/
│   │       └── management/
```

## Integration Guidelines

- **File Naming:** Follow existing camelCase service patterns, maintain TypeScript naming conventions
- **Folder Organization:** Respect 8-file limit per folder, create domain-specific subfolders for consultation features
- **Import/Export Patterns:** Use existing barrel export patterns, maintain consistent module structure
