# ASD Platform API Reference

## Overview
Complete API reference for the ASD Professional Education Platform, providing endpoints for authentication, profile management, collaboration, AI analysis, and real-time communication.

## Base URLs
- **Development**: `http://localhost:8082`
- **Production**: `https://api.agent-behavior.com`

## Authentication
All API endpoints use **Better Auth** cookie-based authentication. Protected endpoints require a valid session cookie.

### Authentication Flow
1. Sign up or sign in via `/api/auth/*` endpoints
2. Session cookie is automatically set
3. Include `credentials: 'include'` in API requests
4. Session automatically refreshes as needed

## API Structure

### Endpoint Categories

1. **System Endpoints** - Health checks and API information
2. **Authentication** - Better Auth native endpoints
3. **Profile Management** - User and professional profiles
4. **Chat System** - Real-time messaging
5. **File Management** - Upload and media handling
6. **AI Functions** - Analysis and assessment tools
7. **Collaboration** - Professional services and matching
8. **SSE Communication** - Real-time updates

## System Endpoints

### GET `/`
Get basic API information and status.

**Response:**
```json
{
  "success": true,
  "message": "ASD Backend API is running",
  "data": {
    "name": "ASD Platform API",
    "version": "2.0.0",
    "environment": "development",
    "timestamp": "2024-01-01T00:00:00.000Z",
    "features": {},
    "architecture": {
      "pattern": "Domain-Driven Design (DDD)",
      "authentication": "Better Auth"
    }
  }
}
```

### GET `/health`
Comprehensive system health check.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 3600,
  "version": "2.0.0",
  "environment": "development",
  "services": {
    "database": { "status": "healthy" },
    "auth": { "status": "healthy" },
    "cache": { "status": "healthy" }
  }
}
```

## Authentication Endpoints

### POST `/api/auth/sign-in`
Authenticate user with email and password.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "user@example.com",
      "role": "parent"
    },
    "session": {
      "id": "session-id",
      "expiresAt": "2024-01-08T00:00:00.000Z"
    }
  }
}
```

### POST `/api/auth/sign-up`
Register a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "user@example.com",
  "password": "password123",
  "role": "parent"
}
```

**Validation Rules:**
- Email must be valid and unique
- Password minimum 6 characters
- Name required, 1-100 characters
- Role must be one of: `parent`, `teacher`, `supervisor`, `admin`

### GET `/api/auth/session`
Get current user session information.

**Headers:** Requires authentication cookie

**Response:**
```json
{
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "user@example.com",
    "role": "parent",
    "professionalCertificationStatus": "NONE"
  },
  "session": {
    "id": "session-id",
    "expiresAt": "2024-01-08T00:00:00.000Z",
    "activeOrganizationId": "org-uuid"
  }
}
```

### POST `/api/auth/sign-out`
End current user session.

**Headers:** Requires authentication cookie

**Response:**
```json
{
  "success": true,
  "message": "Sign out successful"
}
```

## Chat System Endpoints

### GET `/api/v1/chat/`
Retrieve list of chats for authenticated user.

**Headers:** Requires authentication cookie

**Query Parameters:**
- `page` (integer): Page number (default: 1)
- `limit` (integer): Items per page, max 100 (default: 20)
- `type` (string): Filter by chat type (`direct`, `group`, `system_notification`)
- `search` (string): Search in chat titles

**Response:**
```json
{
  "success": true,
  "data": {
    "chats": [
      {
        "id": "chat-uuid",
        "type": "direct",
        "title": "Chat with Professional",
        "isActive": true,
        "createdAt": "2024-01-01T00:00:00.000Z",
        "participants": [
          {
            "id": "participant-uuid",
            "user": {
              "id": "user-uuid",
              "name": "Professional Name",
              "image": "https://example.com/avatar.jpg"
            },
            "role": "member",
            "joinedAt": "2024-01-01T00:00:00.000Z"
          }
        ],
        "lastMessage": {
          "id": "message-uuid",
          "content": "Hello, how can I help?",
          "sentAt": "2024-01-01T12:00:00.000Z"
        },
        "messageCount": 15,
        "participantCount": 2,
        "userPermission": "member"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 5,
      "pages": 1
    }
  }
}
```

### POST `/api/v1/chat/`
Create a new chat session.

**Headers:** Requires authentication cookie

**Request Body:**
```json
{
  "type": "direct",
  "title": "Consultation Request",
  "description": "Need help with child behavior assessment",
  "participants": ["user-uuid-1", "user-uuid-2"],
  "metadata": {
    "priority": "high",
    "category": "consultation"
  }
}
```

**Validation Rules:**
- `type` is required, must be one of: `direct`, `group`, `system_notification`
- `title` optional, 1-200 characters if provided
- `description` optional, max 1000 characters
- `participants` optional, array of valid user UUIDs

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "new-chat-uuid",
    "type": "direct",
    "title": "Consultation Request",
    "description": "Need help with child behavior assessment",
    "createdBy": "creator-uuid",
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "participants": [],
    "messageCount": 0,
    "participantCount": 1,
    "userPermission": "admin"
  }
}
```

### GET `/api/v1/chat/{chatId}`
Retrieve detailed information about a specific chat.

**Headers:** Requires authentication cookie

**Path Parameters:**
- `chatId` (UUID): Chat identifier

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "chat-uuid",
    "type": "direct",
    "title": "Professional Consultation",
    "participants": [
      {
        "id": "participant-uuid",
        "user": {
          "id": "user-uuid",
          "name": "Dr. Smith",
          "image": "https://example.com/dr-smith.jpg"
        },
        "role": "admin",
        "joinedAt": "2024-01-01T00:00:00.000Z",
        "isMuted": false,
        "lastReadAt": "2024-01-01T12:30:00.000Z"
      }
    ],
    "messageCount": 25,
    "userPermission": "member"
  }
}
```

**Error Responses:**
- `401`: User not authenticated
- `403`: No access to this chat
- `404`: Chat not found

### GET `/api/v1/chat/{chatId}/context`
Get enhanced chat context with AI memory integration.

**Headers:** Requires authentication cookie

**Path Parameters:**
- `chatId` (UUID): Chat identifier

**Query Parameters:**
- `userRole` (string): User role for context
- `runId` (string): Run ID for tracking

**Response:**
```json
{
  "success": true,
  "data": {
    "chatHistory": [
      {
        "role": "user",
        "content": "I need help with my child's behavior",
        "timestamp": "2024-01-01T10:00:00.000Z"
      },
      {
        "role": "assistant",
        "content": "I understand. Can you tell me more?",
        "timestamp": "2024-01-01T10:01:00.000Z"
      }
    ],
    "memoryContext": {
      "enhanced": true,
      "memoriesUsed": 5,
      "contextPrompt": "User has previously discussed challenges with social interaction..."
    }
  }
}
```

### POST `/api/v1/chat/{chatId}/memory`
Record chat conversation to mem0 memory system.

**Headers:** Requires authentication cookie

**Path Parameters:**
- `chatId` (UUID): Chat identifier

**Request Body:**
```json
{
  "messages": [
    {
      "role": "user",
      "content": "My child struggles with social interaction"
    },
    {
      "role": "assistant", 
      "content": "Let's work on some strategies together"
    }
  ],
  "userRole": "parent"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "recorded": true,
    "message": "聊天记忆记录成功"
  }
}
```

## File Management Endpoints

### POST `/api/v1/files/upload`
Upload file to Alibaba Cloud OSS.

**Headers:** Requires authentication cookie

**Request Body:** `multipart/form-data`
- `file` (binary): File to upload
- `category` (string): File category (required)
- `description` (string): File description (optional)

**Supported File Types:**
- Images: `image/jpeg`, `image/png`, `image/gif`, `image/webp`
- Videos: `video/mp4`, `video/avi`, `video/mov`, `video/webm`
- Audio: `audio/mp3`, `audio/wav`, `audio/ogg`, `audio/m4a`

**File Size Limit:** 100MB

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "file-uuid",
    "fileName": "child-behavior.mp4",
    "ossUrl": "https://oss.example.com/files/child-behavior.mp4",
    "fileSize": 15728640,
    "fileType": "video/mp4"
  },
  "message": "File uploaded successfully"
}
```

**Error Responses:**
- `400`: Invalid file type or size exceeds limit
- `401`: Authentication required
- `500`: Upload failed

## AI Functions Endpoints

### GET `/api/v1/functions/analyses`
Retrieve list of AI analyses with filtering and pagination.

**Headers:** Requires authentication cookie

**Query Parameters:**
- `page` (integer): Page number (default: 1)
- `pageSize` (integer): Items per page, max 100 (default: 20)
- `type` (string): Filter by analysis type (`scale`, `multimodal`)
- `childProfileId` (UUID): Filter by child profile
- `dateFrom` (date): Filter analyses from date (YYYY-MM-DD)
- `dateTo` (date): Filter analyses to date (YYYY-MM-DD)
- `search` (string): Search in analysis titles/descriptions

**Response:**
```json
{
  "success": true,
  "data": {
    "data": [
      {
        "id": "analysis-uuid",
        "type": "multimodal",
        "childProfile": {
          "id": "child-uuid",
          "name": "小明"
        },
        "analysisDate": "2024-01-01T10:00:00.000Z",
        "riskLevel": "moderate",
        "status": "completed",
        "title": "行为分析报告",
        "summary": "基于视频分析的儿童社交互动评估",
        "analysisSubtype": "video_analysis",
        "fileUrl": "https://oss.example.com/analysis-file.mp4",
        "completedAt": "2024-01-01T10:30:00.000Z"
      }
    ],
    "total": 150,
    "page": 1,
    "pageSize": 20,
    "hasMore": true,
    "summary": {
      "totalCount": 150,
      "typeBreakdown": {
        "scale": 80,
        "multimodal": 70
      },
      "riskBreakdown": {
        "low": 60,
        "moderate": 70,
        "high": 20
      }
    }
  }
}
```

### GET `/api/v1/functions/scale-analysis`
Get scale-specific analyses (CARS, M-CHAT, ADOS, etc.).

**Headers:** Requires authentication cookie

**Query Parameters:** Same as `/analyses` endpoint

**Response:** Similar structure to analyses endpoint, filtered for scale analysis type.

### GET `/api/v1/functions/multimodal-analysis`
Get multimodal analyses (video, audio, image analysis).

**Headers:** Requires authentication cookie

**Query Parameters:** Same as `/analyses` endpoint

**Response:** Similar structure to analyses endpoint, filtered for multimodal analysis type.

## Profile Management Endpoints

### GET `/api/v1/profile/basic`
Get user's basic profile information.

**Headers:** Requires authentication cookie

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "user-uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "image": "https://example.com/avatar.jpg",
    "role": "parent",
    "professionalCertificationStatus": "APPROVED",
    "childProfile": {
      "id": "child-uuid",
      "childName": "小明",
      "birthDate": "2018-05-15",
      "ageInMonths": 68,
      "socialInteractionLevel": "3",
      "motorSkillsLevel": "4",
      "cognitiveLevel": "3"
    },
    "professionalBasicInfo": {
      "id": "prof-uuid",
      "fullName": "Dr. John Doe",
      "publicName": "Dr. Doe",
      "experienceYears": 10,
      "workUnit": "Children's Hospital"
    }
  }
}
```

### PUT `/api/v1/profile/basic`
Update user's basic profile information.

**Headers:** Requires authentication cookie

**Request Body:**
```json
{
  "name": "John Smith",
  "image": "https://example.com/new-avatar.jpg"
}
```

**Validation Rules:**
- `name`: 1-100 characters if provided
- `image`: Valid URL if provided

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "user-uuid",
    "name": "John Smith",
    "email": "john@example.com",
    "image": "https://example.com/new-avatar.jpg",
    "updatedAt": "2024-01-01T12:00:00.000Z"
  }
}
```

## Error Handling

### Standard Error Response Format
```json
{
  "success": false,
  "error": "ERROR_CODE",
  "message": "Human-readable error description",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "details": {}
}
```

### Common Error Codes

#### Authentication Errors
- `AUTH_ERROR` (401): Authentication required
- `FORBIDDEN` (403): Access denied for authenticated user
- `SESSION_EXPIRED` (401): Session has expired

#### Validation Errors
- `VALIDATION_ERROR` (400): Request data validation failed
- `BAD_REQUEST` (400): Invalid request format or parameters

#### Resource Errors
- `NOT_FOUND` (404): Requested resource does not exist
- `CONFLICT` (409): Resource conflict (e.g., duplicate email)

#### Server Errors
- `DATABASE_ERROR` (500): Database operation failed
- `INTERNAL_ERROR` (500): Unexpected server error
- `CONFIG_ERROR` (500): Configuration error

### Validation Error Details
When validation fails, the `details` field contains specific validation issues:

```json
{
  "success": false,
  "error": "VALIDATION_ERROR",
  "message": "Invalid request data",
  "details": [
    {
      "code": "invalid_type",
      "expected": "string",
      "received": "number",
      "path": ["name"],
      "message": "Expected string, received number"
    }
  ]
}
```

## Rate Limiting

### Rate Limit Headers
All responses include rate limiting headers:
- `X-RateLimit-Limit`: Request limit per time window
- `X-RateLimit-Remaining`: Remaining requests in current window
- `X-RateLimit-Reset`: Time when the rate limit resets (Unix timestamp)

### Rate Limits
- **Authentication endpoints**: 10 requests per minute per IP
- **File upload**: 5 requests per minute per user
- **General API**: 100 requests per minute per user
- **Chat API**: 50 requests per minute per user

### Rate Limit Exceeded Response
```json
{
  "success": false,
  "error": "RATE_LIMIT_EXCEEDED",
  "message": "Too many requests. Please try again later.",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## CORS and Security

### CORS Configuration
- **Allowed Origins**: 
  - Development: `http://localhost:5173`, `http://localhost:3000`, etc.
  - Production: `https://agent-behavior.com`, `https://www.agent-behavior.com`
- **Allowed Methods**: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS`
- **Credentials**: Required (`credentials: 'include'`)

### Security Headers
All responses include security headers:
- `Strict-Transport-Security`: HTTPS enforcement
- `X-Content-Type-Options`: MIME type sniffing protection
- `X-Frame-Options`: Clickjacking protection
- `Content-Security-Policy`: XSS protection

### Cookie Security
- **HttpOnly**: Session cookies are HttpOnly
- **Secure**: HTTPS-only in production
- **SameSite**: CSRF protection
- **Expiration**: 7-day session expiration with automatic refresh

## API Versioning

### Current Version
- **Version**: v2.0.0
- **Base Path**: `/api/v1/` for business endpoints
- **Better Auth**: `/api/auth/` (no versioning, follows Better Auth standard)

### Backward Compatibility
- Major version changes may introduce breaking changes
- Minor version changes maintain backward compatibility
- Deprecated endpoints are supported for 6 months after deprecation notice

## OpenAPI Specification

### Interactive Documentation
- **Development**: `http://localhost:8082/api/docs`
- **Production**: `https://api.agent-behavior.com/api/docs`

### OpenAPI JSON
- **Endpoint**: `/api/openapi.json`
- **Version**: OpenAPI 3.1.1
- **Auto-generated**: From Zod schemas and route definitions

## SDK and Client Libraries

### Official Libraries
- **JavaScript/TypeScript**: Better Auth React client included
- **Auto-generated**: OpenAPI clients can be generated for any language

### Usage Examples

#### JavaScript/TypeScript
```typescript
import { authClient } from '@/lib/auth-client';

// Authentication
const { data: session } = authClient.useSession();

// API calls with authentication
const response = await fetch('/api/v1/profile/basic', {
  credentials: 'include',
  headers: {
    'Content-Type': 'application/json',
  },
});
```

#### cURL Examples
```bash
# Sign in
curl -X POST http://localhost:8082/api/auth/sign-in \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}' \
  -c cookies.txt

# Get profile (with saved cookies)
curl -X GET http://localhost:8082/api/v1/profile/basic \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

## Development and Testing

### Development Setup
1. Set up environment variables
2. Run database migrations
3. Start development server: `npm run dev`
4. Access API docs: `http://localhost:8082/api/docs`

### Testing Endpoints
- Use the interactive Swagger UI at `/api/docs`
- Postman collection available for import
- Unit and integration tests in `/tests/` directory

### Health Monitoring
- **Health Check**: `GET /health`
- **API Info**: `GET /api/info`
- **Performance Metrics**: Available via monitoring middleware