# 6. API Design and Integration

## API Integration Strategy

**API Integration Strategy:** RESTful endpoint expansion following existing Hono + Zod OpenAPI patterns
**Authentication:** Better Auth Organization middleware for multi-tenant consultation access
**Versioning:** Maintain v1 API compatibility, add consultation endpoints to existing namespace

## New API Endpoints

### Consultation Management API

**Endpoint:** `/api/v1/collaboration/consultations`
**Method:** POST, GET, PUT, DELETE
**Purpose:** Professional consultation lifecycle management
**Integration:** Extends existing collaboration API namespace with consultation-specific workflows

#### Request (POST /api/v1/collaboration/consultations)
```json
{
  "organizationId": "string",
  "clientUserId": "string", 
  "professionalUserId": "string",
  "consultationType": "INITIAL_ASSESSMENT | FOLLOW_UP | SPECIALIZED",
  "scheduledAt": "2025-01-15T10:00:00Z",
  "duration": 60,
  "notes": "Initial consultation for ASD assessment"
}
```

#### Response (201 Created)
```json
{
  "success": true,
  "data": {
    "id": "cons_12345",
    "organizationId": "org_67890",
    "status": "SCHEDULED",
    "consultationType": "INITIAL_ASSESSMENT",
    "scheduledAt": "2025-01-15T10:00:00Z",
    "duration": 60,
    "client": {
      "id": "user_111",
      "name": "Jane Smith",
      "email": "jane@example.com"
    },
    "professional": {
      "id": "user_222", 
      "name": "Dr. John Doe",
      "specialization": "ASD Assessment"
    },
    "createdAt": "2025-01-10T08:30:00Z"
  },
  "message": "Consultation scheduled successfully"
}
```

### Assessment Reports API

**Endpoint:** `/api/v1/collaboration/assessments`
**Method:** POST, GET, PUT
**Purpose:** Professional assessment creation and report management
**Integration:** Connects with existing AI analysis systems and consultation workflows

#### Request (POST /api/v1/collaboration/assessments)
```json
{
  "consultationId": "cons_12345",
  "assessmentType": "INITIAL | PROGRESS | COMPREHENSIVE",
  "assessmentData": {
    "behavioralObservations": "string",
    "communicationSkills": "rating_scale",
    "socialInteraction": "rating_scale",
    "sensoryResponses": "detailed_notes"
  },
  "recommendations": "Structured intervention recommendations",
  "pricingRecommendation": 5000.00
}
```

#### Response (201 Created)
```json
{
  "success": true,
  "data": {
    "id": "assess_67890",
    "consultationId": "cons_12345", 
    "assessmentType": "INITIAL",
    "status": "COMPLETED",
    "recommendations": "Structured intervention recommendations",
    "pricingRecommendation": 5000.00,
    "reportUrl": "/api/v1/collaboration/assessments/assess_67890/report.pdf",
    "createdAt": "2025-01-15T11:30:00Z"
  },
  "message": "Assessment completed successfully"
}
```

### Project Management API

**Endpoint:** `/api/v1/collaboration/projects`  
**Method:** POST, GET, PUT, DELETE
**Purpose:** Course-based project lifecycle and session tracking
**Integration:** Builds upon existing course delivery infrastructure with project-specific enhancements

#### Request (POST /api/v1/collaboration/projects)
```json
{
  "organizationId": "org_67890",
  "assessmentId": "assess_67890",
  "title": "ASD Intervention Program - Jane Smith",
  "description": "6-month structured intervention program",
  "totalSessions": 24,
  "sessionRate": 200.00,
  "startDate": "2025-02-01T00:00:00Z",
  "expectedEndDate": "2025-08-01T00:00:00Z"
}
```

#### Response (201 Created)
```json
{
  "success": true,
  "data": {
    "id": "proj_11111",
    "organizationId": "org_67890",
    "title": "ASD Intervention Program - Jane Smith",
    "status": "PLANNING",
    "totalSessions": 24,
    "completedSessions": 0,
    "budget": 4800.00,
    "progressPercentage": 0,
    "milestones": [
      {
        "id": "mile_1",
        "title": "Initial Goals Assessment", 
        "targetDate": "2025-02-15T00:00:00Z",
        "status": "PENDING"
      }
    ],
    "createdAt": "2025-01-20T09:00:00Z"
  },
  "message": "Project created successfully"
}
```

### Contract Management API

**Endpoint:** `/api/v1/collaboration/contracts`
**Method:** POST, GET, PUT
**Purpose:** Digital contract generation and signature workflow
**Integration:** Connects projects with payment systems and document storage

#### Request (POST /api/v1/collaboration/contracts)
```json
{
  "projectId": "proj_11111",
  "contractTemplate": "STANDARD_INTERVENTION",
  "customTerms": {
    "paymentSchedule": "MONTHLY",
    "cancellationPolicy": "48_HOURS",
    "sessionRescheduling": "24_HOURS"
  },
  "totalAmount": 4800.00
}
```

#### Response (201 Created)
```json
{
  "success": true,
  "data": {
    "id": "contract_22222",
    "projectId": "proj_11111",
    "status": "DRAFT",
    "contractContent": "Generated contract text with terms...",
    "totalAmount": 4800.00,
    "signingUrl": "/api/v1/collaboration/contracts/contract_22222/sign",
    "signatureStatus": {
      "clientSigned": false,
      "professionalSigned": false,
      "allPartiesSigned": false
    },
    "createdAt": "2025-01-25T14:00:00Z"
  },
  "message": "Contract generated successfully"
}
```
