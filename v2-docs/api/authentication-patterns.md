# Authentication State Management Patterns

## Overview
This document describes the current authentication architecture using Better Auth for both backend and frontend implementations.

## Backend Authentication (Better Auth)

### Configuration
- **Location**: `/asd-backend/src/auth/auth.ts`
- **Framework**: Better Auth v1.3.4 with native PostgreSQL adapter
- **Database**: Prisma ORM with PostgreSQL

### Authentication Features Enabled

#### Core Authentication Methods
1. **Email/Password Authentication**
   - Minimum password length: 6 characters
   - Maximum password length: 128 characters
   - Email verification required
   - Auto sign-in enabled

2. **Email OTP (One-Time Password)**
   - Plugin: `emailOTP`
   - Integration with email service

3. **Magic Link Authentication**
   - Plugin: `magicLink`
   - Passwordless authentication option

4. **OpenAPI Documentation**
   - Plugin: `openAPI`
   - Auto-generated auth endpoint documentation

### Session Management

#### Session Configuration
```typescript
session: {
  expiresIn: 60 * 60 * 24 * 7,     // 7 days
  updateAge: 60 * 60 * 24,         // 1 day update
  freshAge: 60 * 60 * 1,           // 1 hour fresh
  cookieCache: {
    enabled: true,
    maxAge: 5 * 60 * 1000,         // 5 minutes
  },
  additionalFields: {
    activeOrganizationId: {
      type: 'string',
      required: false,
    },
  },
}
```

#### Session Features
- 7-day session expiration
- Automatic session refresh every 24 hours
- 1-hour fresh session window
- 5-minute cookie caching
- Organization context support

### Organization Support

#### Better Auth Organization Plugin
- **Plugin**: `organization`
- **Features**:
  - Multi-tenant organization management
  - Organization-based access control
  - Member roles and permissions
  - Organization invitations
- **Native Endpoints**: `/api/auth/organization/*`

#### Permission System
- **Location**: `/asd-backend/src/auth/permissions.ts`
- **Framework**: Custom access control with roles
- **Roles**: Parent, Teacher, Supervisor, Admin
- **Features**:
  - Role-based permissions
  - Permission checking functions
  - Organization-scoped permissions

### User Model Extensions

#### Professional Certification
```typescript
user: {
  additionalFields: {
    professionalCertificationStatus: {
      type: 'string',
      input: false,
      defaultValue: 'NONE', // NONE, PENDING, APPROVED, REJECTED
    },
  },
}
```

#### Standard Fields (Better Auth)
- `id`: Unique identifier
- `name`: User display name
- `email`: Email address
- `emailVerified`: Email verification status
- `image`: Profile image URL
- `role`: User role (Admin plugin)
- `banned`: Ban status (Admin plugin)
- `banReason`: Ban reason (Admin plugin)
- `banExpires`: Ban expiration (Admin plugin)

### Middleware Integration

#### Authentication Middleware
- **Location**: `/asd-backend/src/middleware/auth.middleware.ts`
- **Functions**:
  - `requireAuth`: Enforce authentication
  - `getCurrentUser`: Get current user context
  - `sessionMiddleware`: Session management

#### Route Protection
- All domain routes use `requireAuth` middleware
- Organization-based access control
- Role-based permissions checking

## Frontend Authentication (React)

### Auth Client Setup

#### Better Auth React Client
```typescript
// /asd-frontend/src/lib/auth-client.ts
import { createAuthClient } from "better-auth/react"

export const authClient = createAuthClient({
  baseURL: import.meta.env.VITE_AUTH_BASE_URL || "http://localhost:3000",
  fetchOptions: {
    onError: (ctx) => {
      console.error("Auth error:", ctx.error)
    }
  }
})
```

### State Management

#### Primary Auth Hook
```typescript
// /asd-frontend/src/hooks/useAuth.ts
export function useAuth(): AuthState & {
  signOut: () => Promise<void>
  refetch: () => void
}
```

**Features**:
- Session state management
- Loading states
- Error handling
- Sign out functionality
- Session refetching

#### Auth State Interface
```typescript
interface AuthState {
  user: User | null
  session: AuthSession | null
  isAuthenticated: boolean
  isLoading: boolean
  error: Error | null
}
```

#### Zustand Store (Supplementary)
- **Location**: `/asd-frontend/src/store/authStore.ts`
- **Purpose**: UI state management
- **Features**:
  - Sign out loading states
  - Modal states
  - Error handling
  - State cleanup

### Protected Routes

#### Route Protection Component
- **Location**: `/asd-frontend/src/components/system/ProtectedRoute.tsx`
- **Usage**: Wraps protected pages
- **Integration**: Works with `useAuth()` hook

#### Authentication Flow
1. User accesses protected route
2. `ProtectedRoute` checks authentication status
3. Redirects to login if not authenticated
4. Maintains route after successful login

### API Integration Patterns

#### Authenticated API Calls
All API services use the authentication context:

```typescript
// Example from fileManagementService.ts
const response = await fetch(`${this.baseUrl}/upload`, {
  method: 'POST',
  credentials: 'include', // Include auth cookies
  headers: {
    'Content-Type': 'application/json',
  },
});
```

#### Authentication Headers
- **Method**: HTTP-only cookies (Better Auth standard)
- **CORS**: `credentials: 'include'` in all API calls
- **Security**: Automatic CSRF protection

## Organization-Based Access Control

### Backend Implementation

#### Organization Context
- Active organization stored in session
- Organization-scoped database queries
- Permission checking per organization

#### API Route Protection
```typescript
// Example from domain routes
app.openapi(route, async (c) => {
  const user = getCurrentUser(c);
  if (!user) {
    return c.json({ error: 'Authentication Required' }, 401);
  }
  // Organization-based logic here
});
```

### Frontend Integration

#### Organization State
- Current organization in session context
- Organization switching via Better Auth
- Organization-scoped UI components

#### Permission Guards
- Component-level permission checking
- Route-level organization access
- Feature toggles based on roles

## Error Handling Patterns

### Authentication Errors

#### Backend Error Response
```typescript
// Standardized auth error format
{
  success: false,
  error: 'Authentication Required' | 'Forbidden' | 'Invalid Session',
  message: string,
  timestamp: string
}
```

#### Frontend Error Handling
- Automatic session refresh on 401
- Error state management in auth store
- User feedback for auth failures

### Session Expiration
- Automatic session renewal
- Graceful degradation on expiration
- Redirect to login when necessary

## Security Features

### CSRF Protection
- Built-in Better Auth CSRF protection
- SameSite cookie configuration
- Origin validation

### Rate Limiting
- Better Auth built-in rate limiting
- Custom middleware for additional protection
- IP-based and user-based limits

### Password Security
- Minimum length requirements
- Secure password hashing (Better Auth)
- Password reset with expiration

### Session Security
- HTTP-only cookies
- Secure flag in production
- Session rotation on login
- Automatic cleanup on logout

## Development vs Production

### Development Configuration
- Localhost origins allowed
- Extended session debugging
- Error logging enabled

### Production Configuration
- HTTPS-only origins
- Shortened session cache
- Enhanced security headers
- Error message sanitization

## Integration Points

### Better Auth Native Endpoints
All standard Better Auth endpoints available at `/api/auth/*`:
- `/api/auth/sign-in`
- `/api/auth/sign-up`
- `/api/auth/sign-out`
- `/api/auth/session`
- `/api/auth/organization/*`

### Custom Business Logic
- Profile management integration
- Professional certification workflow
- Organization-based collaboration
- Chat system authentication

## Migration Notes

### From Mock to Real Auth
Some frontend components still use mock auth clients:
- **File**: `/src/features/collaboration/api.ts`
- **Issue**: `mockAuthClient` used instead of real client
- **Solution**: Replace with imported `authClient`

### Auth Client Standardization
- Ensure all features use same auth client
- Remove development-only mock clients
- Standardize error handling across features

## Testing Considerations

### Authentication Testing
- Mock auth client for unit tests
- Session state testing
- Permission checking tests
- Organization switching tests

### Integration Testing
- End-to-end auth flows
- Session persistence testing
- Organization access testing
- API authentication testing