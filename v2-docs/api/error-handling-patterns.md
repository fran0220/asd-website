# Error Handling Patterns and Validation Rules

## Overview
This document describes the comprehensive error handling architecture for the ASD platform, including error types, response formats, validation patterns, and debugging strategies.

## Error Architecture

### Error Class Hierarchy

#### Base AppError Class
```typescript
// /asd-backend/src/utils/errors.ts
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  constructor(
    message: string,
    statusCode: number = 500,
    code: string = 'APPLICATION_ERROR',
  ) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    Error.captureStackTrace?.(this, this.constructor);
  }
}
```

**Features**:
- Standard HTTP status code mapping
- Unique error codes for classification
- Stack trace preservation
- Inheritance-based specialization

#### Specialized Error Types

```typescript
// Specific error classes for different scenarios
export class DatabaseError extends AppError {
  constructor(message: string = 'Database operation failed') {
    super(message, 500, 'DATABASE_ERROR');
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(message, 404, 'NOT_FOUND');
  }
}

export class BusinessError extends AppError {
  constructor(message: string = 'Business logic error') {
    super(message, 400, 'BUSINESS_ERROR');
  }
}

export class ConfigError extends AppError {
  constructor(message: string = 'Configuration error') {
    super(message, 500, 'CONFIG_ERROR');
  }
}
```

### Error Factory Functions

#### Convenient Error Creation
```typescript
export const createError = {
  auth: (message: string = 'Authentication required') =>
    new AppError(message, 401, 'AUTH_ERROR'),

  forbidden: (message: string = 'Access forbidden') =>
    new AppError(message, 403, 'FORBIDDEN'),

  notFound: (resource: string = 'Resource') =>
    new NotFoundError(`${resource} not found`),

  validation: (message: string = 'Validation failed') =>
    new AppError(message, 400, 'VALIDATION_ERROR'),

  conflict: (message: string = 'Resource conflict') =>
    new AppError(message, 409, 'CONFLICT'),

  internal: (message: string = 'Internal server error') =>
    new AppError(message, 500, 'INTERNAL_ERROR'),

  database: (message: string = 'Database operation failed') =>
    new DatabaseError(message),

  business: (message: string = 'Business logic error') =>
    new BusinessError(message),

  config: (message: string = 'Configuration error') =>
    new ConfigError(message),
};
```

## Response Format Standards

### Success Response Format
```typescript
interface SuccessResponse<T = any> {
  success: true;
  data: T;
  message?: string;
  timestamp: string;
}
```

### Error Response Format
```typescript
interface ErrorResponse {
  success: false;
  error: string;          // Error code
  message: string;        // Human-readable message
  timestamp?: string;
  details?: any;          // Additional error details
}
```

### Validation Error Format
```typescript
interface ValidationErrorResponse {
  success: false;
  error: 'VALIDATION_ERROR';
  message: string;
  details: ZodIssue[];    // Zod validation issues
  timestamp: string;
}
```

## HTTP Status Code Mapping

### Standard Status Codes

#### Success Codes
- **200 OK**: Successful retrieval or update
- **201 Created**: Successful resource creation
- **204 No Content**: Successful deletion

#### Client Error Codes
- **400 Bad Request**: Invalid request data or business logic error
- **401 Unauthorized**: Authentication required
- **403 Forbidden**: Access denied for authenticated user
- **404 Not Found**: Resource does not exist
- **409 Conflict**: Resource conflict (e.g., duplicate email)
- **422 Unprocessable Entity**: Validation errors

#### Server Error Codes
- **500 Internal Server Error**: Unexpected server error
- **502 Bad Gateway**: External service error
- **503 Service Unavailable**: Temporary service outage

### OpenAPI Response Schema Mapping

```typescript
// /asd-backend/src/config/openapi.ts
export const HttpResponseSchemas = {
  200: {
    description: 'Success',
    content: {
      'application/json': {
        schema: ResponseSchemas.Success,
      },
    },
  },
  400: {
    description: 'Bad Request',
    content: {
      'application/json': {
        schema: ResponseSchemas.Error,
      },
    },
  },
  401: {
    description: 'Unauthorized',
    content: {
      'application/json': {
        schema: ResponseSchemas.Error,
      },
    },
  },
  // ... other status codes
};
```

## Global Error Handling

### Hono Error Handler

#### Application-Level Error Handling
```typescript
// /asd-backend/src/app.ts
app.onError((error, c) => {
  appLogger.error('Unhandled error', {
    error: error.message,
    stack: error.stack,
    path: c.req.path,
    method: c.req.method,
  });

  // Handle custom application errors
  if (error instanceof AppError) {
    return c.json({
      success: false,
      error: error.code,
      message: error.message,
    }, error.statusCode as any);
  }

  // Handle Zod validation errors
  if (error.name === 'ZodError') {
    return c.json({
      success: false,
      error: 'VALIDATION_ERROR',
      message: 'Invalid request data',
      details: (error as any).issues || error.message,
    }, 400);
  }

  // Handle other errors
  return c.json({
    success: false,
    error: 'INTERNAL_ERROR',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
  }, 500);
});
```

### 404 Not Found Handler
```typescript
app.notFound((c) => {
  appLogger.warn('Route not found', {
    path: c.req.path,
    method: c.req.method,
    userAgent: c.req.header('user-agent'),
  });

  return c.json({
    success: false,
    error: 'NOT_FOUND',
    message: `Route ${c.req.method} ${c.req.path} not found`,
  }, 404);
});
```

## Validation Patterns

### Zod Schema Validation

#### Input Validation Flow
1. **Route-level validation**: Hono + Zod OpenAPI middleware
2. **Service-level validation**: Business logic validation
3. **Database-level validation**: Prisma schema constraints

#### Example Validation Schema
```typescript
// Chat route validation example
const createChatRequestSchema = z.object({
  type: z.enum(['direct', 'group', 'system_notification']),
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional(),
  participants: z.array(z.string().uuid()).optional(),
  metadata: z.record(z.string(), z.any()).optional(),
});
```

#### Validation Error Handling
```typescript
// Automatic validation in route handlers
app.openapi(createChatRoute, async (c) => {
  try {
    const data = c.req.valid('json'); // Automatically validated
    // Process validated data
  } catch (error) {
    // Zod validation errors are automatically handled by global error handler
  }
});
```

### Custom Validation Rules

#### Business Logic Validation
```typescript
// Example: Professional certification validation
const validateCertificationStatus = (status: string, currentStatus: string) => {
  const validTransitions = {
    'NONE': ['PENDING'],
    'PENDING': ['APPROVED', 'REJECTED'],
    'APPROVED': [],
    'REJECTED': ['PENDING'],
  };

  if (!validTransitions[currentStatus]?.includes(status)) {
    throw createError.business(
      `Invalid status transition from ${currentStatus} to ${status}`
    );
  }
};
```

#### Organization Access Validation
```typescript
// Example: Organization-scoped access validation
const validateOrganizationAccess = async (userId: string, organizationId: string) => {
  const membership = await prisma.member.findFirst({
    where: {
      userId,
      organizationId,
    },
  });

  if (!membership) {
    throw createError.forbidden('Access denied to this organization');
  }

  return membership;
};
```

## Domain-Specific Error Patterns

### Authentication Errors

#### Better Auth Integration
```typescript
// Authentication middleware error handling
export const requireAuth = async (c: Context, next: Next) => {
  const user = getCurrentUser(c);
  if (!user) {
    return c.json({
      success: false,
      error: 'Authentication Required',
      message: '用户未认证',
    }, 401);
  }
  await next();
};
```

#### Session Validation
```typescript
// Session-specific error handling
const validateSession = (session: Session | null) => {
  if (!session) {
    throw createError.auth('No active session');
  }

  if (session.expiresAt < new Date()) {
    throw createError.auth('Session expired');
  }

  return session;
};
```

### Database Error Patterns

#### Prisma Error Handling
```typescript
// Database operation error handling
const handleDatabaseOperation = async <T>(operation: () => Promise<T>): Promise<T> => {
  try {
    return await operation();
  } catch (error) {
    if (error.code === 'P2002') {
      // Unique constraint violation
      throw createError.conflict('Resource already exists');
    } else if (error.code === 'P2025') {
      // Record not found
      throw createError.notFound('Resource not found');
    } else if (error.code === 'P2003') {
      // Foreign key constraint violation
      throw createError.business('Related resource not found');
    } else {
      // Generic database error
      throw createError.database(`Database operation failed: ${error.message}`);
    }
  }
};
```

#### Connection and Pool Errors
```typescript
// Database connection error handling
const handleConnectionError = (error: any) => {
  logger.error('Database connection error', { error });
  
  if (error.message.includes('timeout')) {
    throw createError.internal('Database timeout - please try again');
  } else if (error.message.includes('connection')) {
    throw createError.internal('Database connection failed');
  } else {
    throw createError.database('Database error occurred');
  }
};
```

### File Upload Error Patterns

#### File Validation Errors
```typescript
// File upload validation
const validateFileUpload = (file: File) => {
  const maxSize = 100 * 1024 * 1024; // 100MB
  const allowedTypes = ['image/jpeg', 'image/png', 'video/mp4'];

  if (file.size > maxSize) {
    throw createError.validation(`File size exceeds ${maxSize / (1024 * 1024)}MB limit`);
  }

  if (!allowedTypes.includes(file.type)) {
    throw createError.validation('Unsupported file type');
  }
};
```

#### OSS Integration Errors
```typescript
// Alibaba Cloud OSS error handling
const handleOSSError = (error: any) => {
  if (error.code === 'AccessDenied') {
    throw createError.config('File storage access denied');
  } else if (error.code === 'InvalidBucketName') {
    throw createError.config('File storage configuration error');
  } else {
    throw createError.internal(`File upload failed: ${error.message}`);
  }
};
```

## Logging and Monitoring

### Error Logging Strategy

#### Structured Logging
```typescript
// Winston structured error logging
logger.error('Error occurred', {
  error: error.message,
  stack: error.stack,
  code: error.code,
  statusCode: error.statusCode,
  path: request.path,
  method: request.method,
  userId: user?.id,
  timestamp: new Date().toISOString(),
});
```

#### Log Levels
- **ERROR**: Application errors requiring attention
- **WARN**: Potential issues (e.g., route not found)
- **INFO**: Normal operation events
- **DEBUG**: Detailed debugging information

### Error Tracking

#### Correlation IDs
```typescript
// Request correlation tracking
app.use('*', async (c, next) => {
  const correlationId = c.req.header('x-correlation-id') || generateId();
  c.set('correlationId', correlationId);
  c.res.headers.set('x-correlation-id', correlationId);
  await next();
});
```

#### Performance Monitoring
```typescript
// Error rate monitoring
const trackErrorRate = (error: AppError) => {
  metrics.increment('api.errors.total', {
    code: error.code,
    statusCode: error.statusCode.toString(),
  });
};
```

## Frontend Error Handling

### API Client Error Handling

#### Fetch Error Patterns
```typescript
// Frontend service error handling
const handleApiResponse = async (response: Response) => {
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'API request failed');
  }
  return response.json();
};
```

#### Authentication Error Handling
```typescript
// Automatic session refresh on 401
const apiClient = {
  async request(url: string, options: RequestInit) {
    try {
      const response = await fetch(url, options);
      if (response.status === 401) {
        // Trigger auth refresh
        await authClient.refreshSession();
        // Retry request
        return fetch(url, options);
      }
      return handleApiResponse(response);
    } catch (error) {
      // Handle network errors
      throw new Error('Network error occurred');
    }
  }
};
```

### User Experience Patterns

#### Error State Management
```typescript
// React error state handling
const useApiCall = (apiFunction: Function) => {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const execute = async (...args: any[]) => {
    try {
      setLoading(true);
      setError(null);
      return await apiFunction(...args);
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return { execute, error, loading };
};
```

#### Error Message Localization
```typescript
// Error message translation
const getErrorMessage = (errorCode: string): string => {
  const messages = {
    'AUTH_ERROR': '请先登录',
    'VALIDATION_ERROR': '输入数据有误',
    'NOT_FOUND': '资源不存在',
    'FORBIDDEN': '权限不足',
    'INTERNAL_ERROR': '服务器错误，请稍后重试',
  };
  
  return messages[errorCode] || '未知错误';
};
```

## Error Recovery Strategies

### Automatic Retry Logic

#### Network Error Retry
```typescript
const retryableOperation = async (operation: Function, maxRetries = 3) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      if (attempt === maxRetries || !isRetryableError(error)) {
        throw error;
      }
      
      const delay = Math.min(1000 * Math.pow(2, attempt - 1), 10000);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
};

const isRetryableError = (error: any): boolean => {
  return error.statusCode >= 500 || error.message.includes('network');
};
```

### Graceful Degradation

#### Feature Fallbacks
```typescript
// Graceful service degradation
const getRecommendations = async (userId: string) => {
  try {
    return await aiService.getRecommendations(userId);
  } catch (error) {
    logger.warn('AI recommendations failed, using fallback', { error, userId });
    return await fallbackRecommendationService.getBasicRecommendations(userId);
  }
};
```

#### Circuit Breaker Pattern
```typescript
class CircuitBreaker {
  private failures = 0;
  private lastFailureTime: number = 0;
  private readonly threshold = 5;
  private readonly timeout = 60000; // 1 minute

  async execute<T>(operation: () => Promise<T>): Promise<T> {
    if (this.isOpen()) {
      throw createError.internal('Service temporarily unavailable');
    }

    try {
      const result = await operation();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  private isOpen(): boolean {
    return this.failures >= this.threshold && 
           (Date.now() - this.lastFailureTime) < this.timeout;
  }

  private onSuccess(): void {
    this.failures = 0;
  }

  private onFailure(): void {
    this.failures++;
    this.lastFailureTime = Date.now();
  }
}
```

## Testing Error Scenarios

### Unit Testing Error Handling

#### Error Case Testing
```typescript
// Jest error handling tests
describe('User Service Error Handling', () => {
  it('should throw NotFoundError for non-existent user', async () => {
    await expect(userService.getUser('invalid-id'))
      .rejects
      .toThrow(NotFoundError);
  });

  it('should handle database connection errors', async () => {
    jest.spyOn(prisma.user, 'findFirst').mockRejectedValue(new Error('Connection failed'));
    
    await expect(userService.getUser('valid-id'))
      .rejects
      .toThrow(DatabaseError);
  });
});
```

#### Integration Testing
```typescript
// API error response testing
describe('API Error Responses', () => {
  it('should return 401 for unauthenticated requests', async () => {
    const response = await request(app)
      .get('/api/v1/profile')
      .expect(401);

    expect(response.body).toMatchObject({
      success: false,
      error: 'AUTH_ERROR',
      message: 'Authentication required',
    });
  });
});
```

## Best Practices

### Error Prevention
1. **Input validation**: Validate at API boundaries
2. **Type safety**: Use TypeScript and Zod for type safety
3. **Database constraints**: Leverage Prisma schema constraints
4. **Authentication checks**: Consistent auth middleware usage

### Error Communication
1. **User-friendly messages**: Provide clear, actionable error messages
2. **Error codes**: Use consistent error codes for client handling
3. **Logging context**: Include relevant context in error logs
4. **Documentation**: Document error scenarios in API docs

### Error Monitoring
1. **Health checks**: Implement comprehensive health monitoring
2. **Alerting**: Set up alerts for critical error patterns
3. **Metrics**: Track error rates and response times
4. **Debugging**: Provide sufficient logging for troubleshooting