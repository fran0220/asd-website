# Mock vs Real API Mapping

## Overview
This document catalogs the current state of API implementations across the ASD platform, identifying which endpoints are currently mocked vs real, and providing a transition plan.

## Analysis Summary

### Real API Endpoints (Implemented)
The following endpoints are fully implemented with real backend functionality:

#### 1. Better Auth Routes (Real - 100% Implemented)
- **Base Path**: `/api/auth/*`
- **Status**: ✅ **REAL** - Native Better Auth implementation
- **Endpoints**:
  - `POST /api/auth/sign-in` - Email/password authentication
  - `POST /api/auth/sign-up` - User registration
  - `POST /api/auth/sign-out` - Session termination
  - `GET /api/auth/session` - Session validation
  - `POST /api/auth/forgot-password` - Password reset
  - `POST /api/auth/reset-password` - Password reset confirmation
  - `GET /api/auth/organization/*` - Organization management
  - All other Better Auth native endpoints

#### 2. Chat System (Real)
- **Base Path**: `/api/v1/chat/*`
- **Status**: ✅ **REAL** - Full implementation with OpenAPI
- **Endpoints**:
  - `POST /api/v1/chat/` - Create chat
  - `GET /api/v1/chat/` - Get user chats
  - `GET /api/v1/chat/{chatId}` - Get chat details
  - `GET /api/v1/chat/{chatId}/context` - Get enhanced chat context with mem0
  - `POST /api/v1/chat/{chatId}/memory` - Record chat memory

#### 3. File Management (Real)
- **Base Path**: `/api/v1/files/*`
- **Status**: ✅ **REAL** - Full implementation with Alibaba Cloud OSS
- **Frontend Service**: `/src/services/fileManagementService.ts` - **REAL API CALLS**
- **Implementation**: Uses actual `/api/v1/file-management/upload` endpoint

#### 4. System Health & Info (Real)
- **Endpoints**:
  - `GET /` - API info
  - `GET /health` - Health check
  - `GET /api/info` - Detailed API information
  - `GET /api/health` - System health status
- **Status**: ✅ **REAL** - Full implementation

#### 5. Functions/Analysis (Real)
- **Base Path**: `/api/v1/functions/*`
- **Status**: ✅ **REAL** - Full implementation
- **Frontend Service**: `/src/services/analysisResultsService.ts` - **REAL API CALLS**
- **Endpoints**:
  - `GET /api/v1/functions/analyses` - List all analyses
  - `GET /api/v1/functions/scale-analysis` - List scale analyses  
  - `GET /api/v1/functions/multimodal-analysis` - List multimodal analyses

#### 6. Profile Management (Real)
- **Base Path**: `/api/v1/profile/*`
- **Status**: ✅ **REAL** - Full implementation
- **Frontend API**: `/src/features/profile/api.ts` - **REAL API CALLS**

#### 7. Collaboration Domain (Real)
- **Base Path**: `/api/v1/collaboration/*`
- **Status**: ✅ **REAL** - Full implementation

#### 8. SSE Real-time Communication (Real)
- **Base Path**: `/api/v1/sse/*`
- **Status**: ✅ **REAL** - Full implementation
- **Frontend**: `/src/services/chatService.ts` - **HYBRID** (Real SSE endpoint with development mock wrapper)

### Mixed/Hybrid Implementations

#### 1. Chat Service (Frontend)
- **File**: `/src/services/chatService.ts`
- **Status**: ⚠️ **HYBRID** - Real backend endpoint with development mock wrapper
- **Implementation**:
  - **Real endpoint**: `/api/v1/chat/stream/{userId}` (SSE)
  - **Development mode**: Uses `createMockEventSource()` for testing
  - **Production**: Should use `new EventSource(url)` directly
- **Transition needed**: Remove mock wrapper for production builds

#### 2. Collaboration Frontend API
- **File**: `/src/features/collaboration/api.ts`
- **Status**: ⚠️ **MIXED** - Some mock, some real
- **Mock components**:
  - `mockAuthClient` - Mock Better Auth client (lines 36-46)
  - `mockListOrganizations` - Mock organization data
- **Real components**:
  - Backend endpoints are real: `/api/v1/collaboration/*`
- **Transition needed**: Replace mock auth client with real Better Auth client

#### 3. Matching System
- **File**: `/src/features/matching/api.ts`
- **Status**: ⚠️ **PARTIAL MOCK** - Mock search data with real structure
- **Mock components**:
  - `handleSearchEndpoint()` - Mock search logic (lines 6-50)
  - Mock filtering and pagination
- **Real components**:
  - Backend structure exists: `/api/v1/matching/*`
- **Transition needed**: Connect to real matching API endpoints

### Mock-Only Implementations (Need Real Backend)

#### 1. Multimodal Analysis Service
- **File**: `/src/services/multimodalAnalysisService.ts`
- **Status**: ❌ **MOCK LIKELY** - No clear real API integration visible
- **Expected Real Endpoint**: `/api/v1/functions/multimodal-analysis/*`
- **Transition needed**: Connect to real analysis service

#### 2. Device Services
- **Files**: 
  - `/src/services/deviceCapabilityService.ts`
  - `/src/services/persistenceService.ts`
  - `/src/services/notificationService.ts`
- **Status**: ❌ **LOCAL/MOCK** - Client-side only implementations
- **Note**: These are primarily client-side services, may not need backend APIs

## Transition Priority Matrix

### High Priority (Business Critical)
1. **Chat Service Mock Wrapper** - Remove development mock, use real SSE
2. **Collaboration Auth Client** - Replace mock Better Auth with real client
3. **Matching Search API** - Connect frontend to real search endpoints

### Medium Priority (Feature Complete)
1. **Multimodal Analysis** - Ensure real API integration
2. **Better Auth Client Integration** - Standardize across all features

### Low Priority (Optimization)
1. **Device Services** - Consider if backend integration needed
2. **Mock Data Cleanup** - Remove development mock data generators

## Technical Implementation Notes

### Authentication Pattern
- **Current**: Better Auth native `/api/auth/*` endpoints are fully real
- **Frontend**: Some features still use mock auth clients for development
- **Solution**: Import real Better Auth client in all features

### API Response Format
All real endpoints follow consistent response format:
```json
{
  "success": boolean,
  "data": object | array,
  "message": string,
  "timestamp": string
}
```

### Error Handling
Real endpoints use standardized HTTP status codes:
- 200: Success
- 400: Bad Request
- 401: Unauthorized  
- 403: Forbidden
- 404: Not Found
- 500: Internal Server Error

## Migration Action Items

### Immediate (Story 1.1)
1. ✅ Document all real vs mock endpoints (This document)
2. ✅ Identify specific mock components in frontend
3. ✅ Create transition plan for each mock component

### Next Steps (Future Stories)
1. Replace `mockAuthClient` with real Better Auth client
2. Remove chat service mock wrapper for production
3. Connect matching frontend to real backend endpoints
4. Validate multimodal analysis real API integration
5. Create comprehensive API testing strategy

## Conclusion

**Real API Coverage**: ~80% of backend functionality is real and implemented
**Mock Components**: Primarily in frontend development helpers and some feature-specific API clients
**Architecture**: Backend uses modern Hono + Zod OpenAPI patterns with Better Auth
**Next Focus**: Frontend-to-backend integration cleanup rather than new backend development