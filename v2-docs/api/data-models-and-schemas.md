# Data Models and Validation Schemas

## Overview
This document describes the complete data model architecture for the ASD platform, including Prisma database schemas, Zod validation schemas, and entity relationships.

## Database Schema Architecture

### Schema Organization
The Prisma schema is organized into logical groups:

1. **Better Auth Core Tables (7 tables)** - Authentication and session management
2. **Business Core Tables (11 tables)** - Core business entities
3. **Communication System Tables (5+ tables)** - Chat and messaging
4. **File Management Tables** - Document and media handling
5. **Notification Tables** - Real-time notifications

### Database Technology Stack
- **Database**: PostgreSQL
- **ORM**: Prisma 5.16.1
- **Connection**: Pool manager with performance monitoring
- **Migrations**: Structured migration system in `/migrations/`

## Core Data Models

### 1. Better Auth Tables

#### User Model
```prisma
model User {
  id                              String    @id
  name                            String
  email                           String    @unique
  emailVerified                   Boolean
  image                           String?
  createdAt                       DateTime
  updatedAt                       DateTime
  role                            String?
  banned                          Boolean?
  banReason                       String?
  banExpires                      DateTime?
  
  // Professional certification status
  professionalCertificationStatus String?   @default("NONE") @db.VarChar(20)
  certificationAppliedAt          DateTime?
  certificationReviewedAt         DateTime?
  
  // Relationships
  sessions                        Session[]
  accounts                        Account[]
  members                         Member[]
  invitations                     Invitation[]
  childProfile                    ChildProfile?
  professionalBasicInfo           ProfessionalBasicInfo?
  professionalServiceInfo         ProfessionalServiceInfo?
  professionalCertifications      ProfessionalCertification[]
  collaborationNeeds              CollaborationNeed[]
  // ... additional relationships
}
```

**Key Features**:
- Better Auth standard fields
- Professional certification workflow integration
- Comprehensive relationship mapping
- Role-based access control support

#### Session Model
```prisma
model Session {
  id                   String   @id
  expiresAt            DateTime
  token                String   @unique
  createdAt            DateTime
  updatedAt            DateTime
  ipAddress            String?
  userAgent            String?
  userId               String
  user                 User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  impersonatedBy       String?
  activeOrganizationId String?
}
```

**Features**:
- 7-day session expiration
- Organization context support
- Security tracking (IP, User Agent)
- Impersonation support

#### Organization Model
```prisma
model Organization {
  id                    String                 @id
  name                  String
  slug                  String?                @unique
  logo                  String?
  createdAt             DateTime
  updatedAt             DateTime               @updatedAt
  metadata              String?
  
  // Relationships
  members               Member[]
  invitations           Invitation[]
  childProfile          ChildProfile?
  collaborationSessions CollaborationSession[]
}
```

### 2. Profile Management Models

#### ChildProfile Model
```prisma
model ChildProfile {
  id             String  @id @default(cuid())
  userId         String  @unique
  organizationId String? @unique

  // Basic child information
  childName   String   @db.VarChar(100)
  birthDate   DateTime @db.Date
  gender      String?  @db.VarChar(10)
  ageInMonths Int?

  // Development level assessment (1-5 scale, optional)
  socialInteractionLevel    String?   @db.VarChar(1)
  motorSkillsLevel          String?   @db.VarChar(1)
  cognitiveLevel            String?   @db.VarChar(1)
  communicationLevel        String?   @db.VarChar(1)
  selfCareLevel             String?   @db.VarChar(1)
  developmentAssessmentDate DateTime? @db.Date

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  // Relationships
  user         User          @relation(fields: [userId], references: [id], onDelete: Cascade)
  organization Organization? @relation(fields: [organizationId], references: [id])
  aiAnalyses   AiAnalysis[]
}
```

**Features**:
- Comprehensive child development tracking
- Age-based development milestones
- Assessment scoring (1-5 scale)
- Organization integration

#### ProfessionalBasicInfo Model
```prisma
model ProfessionalBasicInfo {
  id     String @id @default(cuid())
  userId String @unique

  // Registration basic fields
  fullName        String  @db.VarChar(100)
  publicName      String? @db.VarChar(100)
  phoneNumber     String? @db.VarChar(20)
  workUnit        String? @db.VarChar(200)
  experienceYears Int     @default(0)

  // Agreement consent
  agreesToTerms             Boolean   @default(false)
  agreesToProfessionalTerms Boolean   @default(false)
  termsAgreedAt             DateTime?
  professionalTermsAgreedAt DateTime?

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

#### ProfessionalServiceInfo Model
```prisma
model ProfessionalServiceInfo {
  id     String @id @default(cuid())
  userId String @unique

  // Service capabilities
  canProvideTeaching     Boolean @default(false)
  canProvideTherapy      Boolean @default(false)
  canProvideAssessment   Boolean @default(false)
  canProvideConsultation Boolean @default(false)

  // Supervisor capabilities
  canSuperviseTeachers  Boolean @default(false)
  canTrainProfessionals Boolean @default(false)

  // Service modes
  providesOnlineService  Boolean @default(true)
  providesOfflineService Boolean @default(false)

  // Service details
  serviceLocation String  @db.VarChar(200) // "Province,City,District"
  hourlyRate      Decimal @db.Decimal(10, 2)
  serviceStatus   String  @default("active") @db.VarChar(20)

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

### 3. Collaboration Models

#### CollaborationNeed Model
```prisma
model CollaborationNeed {
  id              String    @id @default(cuid())
  userId          String

  // Service requirement information
  serviceType     String    @db.VarChar(50) // behavior_intervention, speech_therapy, etc
  serviceMode     String    @db.VarChar(20) // online, offline, hybrid
  serviceLocation String    @db.VarChar(200) // "Province,City,District"
  
  // Need status
  status          String    @default("active") @db.VarChar(20) // active, fulfilled, cancelled
  priority        String    @default("medium") @db.VarChar(10) // high, medium, low
  
  // Optional detailed description
  description     String?
  specialRequests String?
  
  // Time related
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  targetStartDate DateTime?

  user User @relation("UserNeeds", fields: [userId], references: [id], onDelete: Cascade)
}
```

### 4. AI Analysis Models

#### AiAnalysis Model
```prisma
model AiAnalysis {
  id              String    @id @default(cuid())
  creatorId       String
  childProfileId  String?
  analysisType    String    @db.VarChar(50)
  analysisSubtype String?   @db.VarChar(50)
  status          String    @default("pending") @db.VarChar(20)
  fileUrl         String?   @db.VarChar(500)
  analysis        String?   // Analysis input content
  analysisResult  String?   // Analysis result
  result          String?   // Result field
  error           String?   // Error field
  completedAt     DateTime?
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt

  childProfile ChildProfile? @relation(fields: [childProfileId], references: [id])
  creator      User          @relation("CreatedAnalyses", fields: [creatorId], references: [id])
}
```

### 5. Communication Models

#### Chat Model
```prisma
model Chat {
  id          String   @id @default(cuid())
  type        String   @db.VarChar(20) // "direct", "group", "system_notification"
  title       String?  @db.VarChar(200)
  description String?
  metadata    Json?
  createdBy   String?
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  participants ChatParticipant[]
  messages     Message[]
}
```

#### ChatParticipant Model
```prisma
model ChatParticipant {
  id         String    @id @default(cuid())
  chatId     String
  userId     String
  role       String    @default("member") @db.VarChar(20) // "admin", "member", "readonly", "none"
  joinedAt   DateTime  @default(now())
  leftAt     DateTime?
  isMuted    Boolean   @default(false)
  lastReadAt DateTime?

  chat Chat @relation(fields: [chatId], references: [id], onDelete: Cascade)
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([chatId, userId])
}
```

## Zod Validation Schemas

### Schema Location
- **Primary location**: `/asd-backend/src/config/schemas/`
- **Domain-specific**: Individual domain folders contain their own schema files
- **Common schemas**: `/asd-backend/src/config/schemas/common.schemas.ts`

### Key Validation Schemas

#### User Validation Schema
```typescript
// From auth domain
const userSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(100),
  email: z.string().email(),
  emailVerified: z.boolean(),
  image: z.string().url().optional(),
  role: z.enum(['parent', 'teacher', 'supervisor', 'admin']).optional(),
  professionalCertificationStatus: z.enum(['NONE', 'PENDING', 'APPROVED', 'REJECTED']).default('NONE'),
});
```

#### Chat Validation Schemas
```typescript
// From chat domain routes
const chatTypeSchema = z.enum(['direct', 'group', 'system_notification']);
const messageTypeSchema = z.enum(['text', 'image', 'file', 'system']);
const permissionSchema = z.enum(['admin', 'member', 'readonly', 'none']);

const createChatRequestSchema = z.object({
  type: chatTypeSchema,
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional(),
  participants: z.array(z.string().uuid()).optional(),
  metadata: z.record(z.string(), z.any()).optional(),
});
```

#### Response Schema Patterns
```typescript
// Standardized API response format
const apiResponseSchema = z.object({
  success: z.boolean(),
  data: z.any().optional(),
  message: z.string().optional(),
  timestamp: z.string(),
  error: z.string().optional(),
});
```

## Data Relationships and Constraints

### Primary Relationships

#### User-Centric Relationships
```
User (1) → ChildProfile (0..1)
User (1) → ProfessionalBasicInfo (0..1)
User (1) → ProfessionalServiceInfo (0..1)
User (1) → ProfessionalCertification (0..*)
User (1) → CollaborationNeed (0..*)
User (1) → AiAnalysis (0..*)
User (1) → ChatParticipant (0..*)
```

#### Organization Relationships
```
Organization (1) → Member (0..*)
Organization (1) → Invitation (0..*)
Organization (1) → ChildProfile (0..1)
Organization (1) → CollaborationSession (0..*)
```

#### Chat System Relationships
```
Chat (1) → ChatParticipant (0..*)
Chat (1) → Message (0..*)
User (1) → ChatParticipant (0..*)
User (1) → Message (0..*)
```

### Constraints and Indexes

#### Performance Indexes
```sql
-- User lookup optimization
CREATE INDEX idx_user_email ON "user"(email);
CREATE INDEX idx_user_role ON "user"(role);

-- Child profile optimization
CREATE INDEX idx_child_profile_user ON "childProfile"(userId);
CREATE INDEX idx_child_profile_age ON "childProfile"(ageInMonths);

-- Collaboration optimization
CREATE INDEX idx_collaboration_need_user ON "collaborationNeed"(userId);
CREATE INDEX idx_collaboration_need_service ON "collaborationNeed"(serviceType);
CREATE INDEX idx_collaboration_need_status ON "collaborationNeed"(status);

-- Chat system optimization
CREATE INDEX idx_chat_type ON "chat"(type);
CREATE INDEX idx_chat_participant_chat ON "chatParticipant"(chatId);
CREATE INDEX idx_chat_participant_user ON "chatParticipant"(userId);
```

#### Data Constraints
- **Email uniqueness**: Enforced at database level
- **Organization slug uniqueness**: Enforced with unique constraint
- **Chat participant uniqueness**: Composite unique constraint on (chatId, userId)
- **Cascade deletes**: Configured for data integrity
- **Required fields**: Enforced through Prisma schema and Zod validation

## Validation Patterns

### Input Validation Flow
1. **Client-side**: Basic validation using Zod schemas
2. **API endpoint**: Hono + Zod OpenAPI validation
3. **Service layer**: Business logic validation
4. **Database**: Final constraint enforcement

### Error Handling
```typescript
// Standardized validation error format
interface ValidationError {
  success: false;
  error: 'VALIDATION_ERROR';
  message: string;
  details: ZodIssue[];
}
```

### Custom Validation Rules
- **Professional certification**: Status workflow validation
- **Organization membership**: Role-based access validation
- **Chat permissions**: Participant role validation
- **File uploads**: Size and type validation

## Migration Strategy

### Schema Evolution
- **Location**: `/asd-backend/prisma/migrations/`
- **Naming**: Timestamped with descriptive names
- **Rollback**: SQL rollback scripts maintained
- **Testing**: Migration validation in test environment

### Data Migration Patterns
- **Backward compatibility**: Maintained during transitions
- **Default values**: Provided for new columns
- **Index migration**: Performance optimization during updates
- **Relationship updates**: Cascade properly configured

## Performance Considerations

### Query Optimization
- **Index strategy**: Based on common query patterns
- **Relationship loading**: Prisma includes for efficiency
- **Pagination**: Cursor-based for large datasets
- **Caching**: Redis integration for frequent queries

### Data Volume Planning
- **User profiles**: Scalable to 100K+ users
- **Messages**: Partitioning strategy for chat history
- **AI analyses**: Archival strategy for old analyses
- **File references**: Cleanup strategy for unused files

## Security and Privacy

### Data Protection
- **PII encryption**: Sensitive fields encrypted at rest
- **Access control**: Organization-scoped queries
- **Audit trails**: Change tracking for sensitive data
- **Data retention**: Automated cleanup policies

### Compliance Features
- **User consent**: Terms agreement tracking
- **Data export**: GDPR compliance support
- **Data deletion**: Cascade delete with privacy respect
- **Access logging**: Comprehensive audit trails