# 5. Component Architecture

## New Components

### ConsultationService

**Responsibility:** Core consultation workflow management and business logic
**Integration Points:** Better Auth Organization, existing User management, AI analysis systems

**Key Interfaces:**
- `createConsultation(organizationId, clientId, professionalId, consultationType)` - Schedule new consultation
- `updateConsultationStatus(consultationId, status, notes)` - Manage consultation lifecycle
- `getConsultationHistory(userId, organizationId)` - Retrieve consultation records
- `integrateCopilotAnalysis(consultationId, analysisData)` - Connect with existing AI systems

**Dependencies:**
- **Existing Components:** Better Auth Organization service, existing User service, CopilotKit integration layer
- **New Components:** AssessmentService (workflow progression), NotificationService (appointment reminders)

**Technology Stack:** TypeScript service class, Prisma ORM for data access, Better Auth for authorization

### AssessmentReportService

**Responsibility:** Professional assessment creation, report generation, and pricing recommendations
**Integration Points:** Existing AI analysis infrastructure, consultation workflows, PDF generation

**Key Interfaces:**
- `createAssessment(consultationId, assessmentType, professionalId)` - Initialize assessment
- `generateReport(assessmentId, templateType)` - Create formatted assessment report
- `calculatePricingRecommendation(assessmentData, historicalData)` - AI-driven pricing suggestions
- `exportAssessmentPDF(assessmentId, customizations)` - Generate client-ready reports

**Dependencies:**
- **Existing Components:** AI analysis services (AiAnalysis model), existing file management (Sharp, PDF generation)
- **New Components:** ConsultationService (data source), ProjectService (recommendations feed into projects)

**Technology Stack:** TypeScript service with AI integration, existing PDF generation tools, Mem0 for historical analysis

### ProjectManagementService

**Responsibility:** Course-based project lifecycle management and session tracking
**Integration Points:** Existing course delivery systems, payment processing, milestone management

**Key Interfaces:**
- `createProjectFromAssessment(assessmentId, projectPlan)` - Convert assessment to actionable project
- `trackSessionCompletion(projectId, sessionDetails, outcomes)` - Record delivered sessions
- `calculateProjectProgress(projectId)` - Real-time progress analytics
- `manageMilestones(projectId, milestoneUpdates)` - Project milestone tracking

**Dependencies:**
- **Existing Components:** Existing course delivery infrastructure, payment systems, user management
- **New Components:** AssessmentService (project initiation), ContractService (formalization)

**Technology Stack:** TypeScript service layer, integration with existing course patterns, analytics dashboard

### ContractManagementService

**Responsibility:** Digital contract generation, signature workflow, and legal compliance
**Integration Points:** Project creation workflow, payment systems, document storage

**Key Interfaces:**
- `generateContract(projectId, templateType, customTerms)` - Create contract from project requirements
- `initiateSigningWorkflow(contractId, signatories)` - Digital signature process
- `validateSignatures(contractId)` - Signature verification and legal compliance
- `trackContractStatus(contractId)` - Contract lifecycle management

**Dependencies:**
- **Existing Components:** File storage (existing OSS integration), user authentication (Better Auth)
- **New Components:** ProjectService (contract source), payment integration (existing payment systems)

**Technology Stack:** TypeScript service, digital signature libraries, existing file storage infrastructure

## Component Interaction Diagram

```mermaid
graph TB
    %% Existing System Foundation
    BA[Better Auth Organization] --> CS[ConsultationService]
    UA[User Management] --> CS
    AI[AI Analysis Systems] --> AS[AssessmentReportService]
    
    %% New Component Flow
    CS --> AS
    AS --> PS[ProjectManagementService]
    PS --> CMS[ContractManagementService]
    
    %% Integration with Existing Infrastructure
    CS --> CK[CopilotKit Integration]
    AS --> FMS[File Management Service]
    PS --> Pay[Existing Payment Systems]
    CMS --> OSS[Alibaba OSS Storage]
    
    %% Frontend Integration
    CS --> FC[Frontend Consultation UI]
    AS --> FA[Frontend Assessment UI]
    PS --> FP[Frontend Project UI]
    CMS --> FCM[Frontend Contract UI]
    
    %% Cross-cutting Concerns
    NS[Notification Service] --> CS
    NS --> PS
    NS --> CMS
    
    %% Data Flow
    CS -.->|consultation data| DB[(PostgreSQL)]
    AS -.->|assessment data| DB
    PS -.->|project data| DB
    CMS -.->|contract data| DB
```

## Integration Guidelines

- **File Naming:** Follow existing camelCase service patterns (consultationService.ts, assessmentReportService.ts)
- **Folder Organization:** Place new services in existing `src/services/` directory, maintain 8-file limit by creating consultation/ subfolder
- **Import/Export Patterns:** Use existing barrel export pattern from `src/services/index.ts` for consistent imports
