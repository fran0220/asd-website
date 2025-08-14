# ASD Platform API Documentation

## Overview
Complete API documentation for the ASD Professional Education Platform, providing comprehensive information about endpoints, authentication, data models, and development practices.

## Documentation Structure

### 📚 Core Documentation
- **[API Reference](./api-reference.md)** - Complete endpoint documentation with examples
- **[OpenAPI Specification](./openapi.yaml)** - Machine-readable API specification
- **[Development Setup](./development-setup.md)** - Setup instructions for API development and testing

### 🔐 Authentication & Security
- **[Authentication Patterns](./authentication-patterns.md)** - Better Auth integration and session management
- **[Error Handling Patterns](./error-handling-patterns.md)** - Error handling, validation, and debugging

### 📊 Data & Architecture
- **[Data Models and Schemas](./data-models-and-schemas.md)** - Prisma schemas, Zod validation, and relationships
- **[Mock vs Real API Mapping](./mock-vs-real-api-mapping.md)** - API implementation status and migration plan

## Quick Start

### 1. Interactive Documentation
Visit the **Swagger UI** for hands-on API exploration:
- **Development**: `http://localhost:8082/api/docs`
- **Production**: `https://api.agent-behavior.com/api/docs`

### 2. Authentication Flow
```bash
# Sign up
curl -X POST http://localhost:8082/api/auth/sign-up \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123","role":"parent"}' \
  -c cookies.txt

# Access protected endpoints
curl -X GET http://localhost:8082/api/v1/profile/basic \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

### 3. Frontend Integration
```typescript
import { authClient } from '@/lib/auth-client';

// Authentication
const { data: session } = authClient.useSession();

// API calls
const response = await fetch('/api/v1/chat/', {
  credentials: 'include',
  headers: { 'Content-Type': 'application/json' },
});
```

## API Overview

### Base URLs
- **Development**: `http://localhost:8082`
- **Production**: `https://api.agent-behavior.com`

### Authentication
- **Method**: Cookie-based sessions (Better Auth)
- **Security**: HTTPS, CSRF protection, rate limiting
- **Organization**: Multi-tenant with organization-based access control

### Key Features
- **Type-safe**: Complete TypeScript + Zod validation
- **Real-time**: SSE for live updates
- **File handling**: Alibaba Cloud OSS integration
- **AI services**: Analysis and memory management
- **Chat system**: Real-time messaging with AI enhancement

## Endpoint Categories

### System & Health
- `GET /` - API information
- `GET /health` - System health check

### Authentication (Better Auth)
- `POST /api/auth/sign-in` - User authentication
- `POST /api/auth/sign-up` - User registration
- `GET /api/auth/session` - Session information
- `POST /api/auth/sign-out` - Session termination

### Profile Management
- `GET /api/v1/profile/basic` - Get user profile
- `PUT /api/v1/profile/basic` - Update user profile
- Additional profile endpoints for child and professional data

### Chat System
- `GET /api/v1/chat/` - List user chats
- `POST /api/v1/chat/` - Create new chat
- `GET /api/v1/chat/{chatId}` - Get chat details
- `GET /api/v1/chat/{chatId}/context` - AI-enhanced chat context

### File Management
- `POST /api/v1/files/upload` - Upload files to OSS

### AI Functions
- `GET /api/v1/functions/analyses` - List AI analyses
- `GET /api/v1/functions/scale-analysis` - Scale-specific analyses
- `GET /api/v1/functions/multimodal-analysis` - Multimodal analyses

### Collaboration
- Professional services and matching endpoints
- Course and consultation management

## Response Format

### Success Response
```json
{
  "success": true,
  "data": { /* response data */ },
  "message": "Operation completed successfully",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Error Response
```json
{
  "success": false,
  "error": "ERROR_CODE",
  "message": "Human-readable error description",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "details": { /* additional error information */ }
}
```

## Implementation Status

### ✅ Fully Implemented (Real APIs)
- **Authentication**: Better Auth native endpoints
- **Chat System**: Real-time messaging with AI enhancement  
- **File Management**: Alibaba Cloud OSS integration
- **Profile Management**: Complete user profile system
- **AI Functions**: Analysis and assessment tools
- **System Health**: Monitoring and status endpoints

### ⚠️ Hybrid Implementation
- **Frontend Chat Service**: Real backend with development mock wrapper
- **Collaboration Frontend**: Some mock auth clients in development

### 📊 Architecture Highlights
- **Backend**: 80% real API coverage
- **Framework**: Hono + Zod OpenAPI with TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: Better Auth with organization support
- **Real-time**: Server-Sent Events (SSE)
- **File Storage**: Alibaba Cloud OSS
- **AI Integration**: OpenAI + Mem0 memory system

## Data Models

### Core Entities
- **User**: Authentication and profile data
- **Organization**: Multi-tenant collaboration
- **ChildProfile**: Child development tracking
- **ProfessionalInfo**: Professional service details
- **Chat**: Real-time messaging system
- **AiAnalysis**: Assessment and analysis results

### Relationships
```
User (1) → ChildProfile (0..1)
User (1) → ProfessionalInfo (0..1)
User (1) → ChatParticipant (0..*)
Organization (1) → Member (0..*)
Chat (1) → Message (0..*)
```

## Development Workflow

### 1. Setup Environment
Follow the [Development Setup Guide](./development-setup.md) for complete configuration instructions.

### 2. API Development
1. Define Zod schemas for validation
2. Create OpenAPI route definitions
3. Implement service layer logic
4. Add authentication middleware
5. Write tests and documentation

### 3. Testing Strategy
- **Unit Tests**: Service layer and utility functions
- **Integration Tests**: API endpoints with database
- **E2E Tests**: Complete user workflows
- **API Testing**: Swagger UI and Postman collections

## Version Information

### Current Version
- **API Version**: v2.0.0
- **OpenAPI**: 3.1.1
- **Better Auth**: 1.3.4
- **Framework**: Hono 4.8.12 + Zod OpenAPI

### Versioning Strategy
- **Major versions**: Breaking changes (advance notice provided)
- **Minor versions**: New features, backward compatible
- **Patch versions**: Bug fixes and security updates

## Support & Contributing

### Getting Help
1. Review this documentation
2. Check [Error Handling Patterns](./error-handling-patterns.md)
3. Use interactive API docs for testing
4. Consult [Development Setup](./development-setup.md) for configuration

### Documentation Updates
- Documentation is generated from OpenAPI specification
- Route schemas automatically update API docs
- Manual updates required for guides and examples

### Best Practices
- Use TypeScript for type safety
- Validate all inputs with Zod schemas
- Follow Better Auth patterns for authentication
- Implement proper error handling
- Write comprehensive tests
- Document new endpoints in OpenAPI format

## Links & Resources

### Interactive Tools
- **Swagger UI**: [/api/docs](http://localhost:8082/api/docs)
- **OpenAPI JSON**: [/api/openapi.json](http://localhost:8082/api/openapi.json)
- **Health Check**: [/health](http://localhost:8082/health)

### External Documentation
- [Better Auth Documentation](https://www.better-auth.com/docs)
- [Hono Framework](https://hono.dev/)
- [Zod Validation](https://zod.dev/)
- [Prisma ORM](https://www.prisma.io/docs)

### Development Tools
- [Prisma Studio](http://localhost:5555) - Database GUI
- [Thunder Client](https://www.thunderclient.com/) - VS Code REST client
- [Postman](https://www.postman.com/) - API testing platform