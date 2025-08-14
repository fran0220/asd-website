# 4. Data Models and Schema Changes

## New Data Models

### Consultation

**Purpose:** Track professional consultation sessions and workflows
**Integration:** Extends existing User and Organization models through Better Auth relationships

**Key Attributes:**
- `id`: UUID - Primary key
- `organizationId`: String - Links to Better Auth organization
- `clientUserId`: String - References existing User table
- `professionalUserId`: String - References existing User table  
- `status`: Enum - SCHEDULED, IN_PROGRESS, COMPLETED, CANCELLED
- `consultationType`: Enum - INITIAL_ASSESSMENT, FOLLOW_UP, SPECIALIZED
- `scheduledAt`: DateTime - Consultation appointment time
- `duration`: Int - Duration in minutes
- `notes`: Text - Professional notes and observations
- `createdAt`: DateTime - Record creation timestamp
- `updatedAt`: DateTime - Last modification timestamp

**Relationships:**
- **With Existing:** User (client and professional), Organization (multi-tenant isolation)
- **With New:** Assessment (one-to-many), ConsultationSession (detailed records)

### Assessment

**Purpose:** Structured assessment reports and recommendations  
**Integration:** Connected to consultation workflow and existing AI analysis systems

**Key Attributes:**
- `id`: UUID - Primary key
- `consultationId`: String - References Consultation table
- `assessmentType`: Enum - INITIAL, PROGRESS, COMPREHENSIVE
- `assessmentData`: JSON - Structured assessment responses
- `recommendations`: Text - Professional recommendations
- `pricingRecommendation`: Decimal - Suggested service pricing
- `status`: Enum - DRAFT, COMPLETED, REVIEWED
- `createdAt`: DateTime - Assessment creation
- `updatedAt`: DateTime - Last modification

**Relationships:**
- **With Existing:** Links to existing AiAnalysis for data correlation
- **With New:** Consultation (parent relationship), Project (assessment drives project creation)

### Project  

**Purpose:** Course-based project management and milestone tracking
**Integration:** Builds upon existing course delivery infrastructure

**Key Attributes:**
- `id`: UUID - Primary key
- `organizationId`: String - Multi-tenant isolation
- `assessmentId`: String - Originated from assessment recommendations
- `title`: String - Project name
- `description`: Text - Project scope and objectives
- `totalSessions`: Int - Planned course sessions
- `completedSessions`: Int - Delivered sessions
- `status`: Enum - PLANNING, ACTIVE, COMPLETED, PAUSED
- `startDate`: DateTime - Project commencement
- `expectedEndDate`: DateTime - Planned completion
- `actualEndDate`: DateTime - Actual completion
- `budget`: Decimal - Total project budget
- `sessionRate`: Decimal - Per-session pricing

**Relationships:**
- **With Existing:** Organization (tenant isolation), builds on existing course delivery patterns
- **With New:** Assessment (source), Contract (formalization), ProjectSession (detailed tracking)

### Contract

**Purpose:** Digital contract management and signing workflow
**Integration:** Connects projects with payment systems

**Key Attributes:**
- `id`: UUID - Primary key  
- `projectId`: String - Associated project
- `contractTemplate`: String - Template identifier
- `contractContent`: Text - Generated contract text
- `clientSignature`: JSON - Digital signature data
- `professionalSignature`: JSON - Professional signature data
- `signedAt`: DateTime - Contract execution timestamp
- `status`: Enum - DRAFT, PENDING_SIGNATURES, EXECUTED, CANCELLED
- `totalAmount`: Decimal - Contract value
- `paymentTerms`: String - Payment schedule description

**Relationships:**
- **With Existing:** Integrates with existing payment infrastructure
- **With New:** Project (parent), Payment records (financial tracking)

## Schema Integration Strategy

**Database Changes Required:**
- **New Tables:** 4 core tables (Consultation, Assessment, Project, Contract)
- **Modified Tables:** User table extensions for professional certification status (already implemented)
- **New Indexes:** Performance optimization for consultation queries, organization-based lookups  
- **Migration Strategy:** Incremental Prisma migrations using existing migration infrastructure

**Backward Compatibility:**
- Zero breaking changes to existing User, Organization, and course-related tables
- All new tables use additive foreign key relationships
- Existing API endpoints remain unchanged
- Progressive enhancement approach allows existing functionality to continue
