# API Development Setup Instructions

## Overview
This guide provides comprehensive instructions for setting up and testing the ASD Platform API in a development environment.

## Prerequisites

### System Requirements
- **Node.js**: ≥18.0.0 (LTS recommended)
- **PostgreSQL**: ≥14.0
- **Redis**: ≥6.0 (optional, for caching)
- **Git**: Latest version

### Development Tools
- **Code Editor**: VS Code recommended with TypeScript extension
- **API Testing**: Postman, Thunder Client, or curl
- **Database GUI**: pgAdmin, TablePlus, or similar

## Environment Setup

### 1. Clone Repository
```bash
git clone <repository-url>
cd asd-website
```

### 2. Backend Setup

#### Install Dependencies
```bash
cd asd-backend
npm install
```

#### Environment Configuration
Create `.env` file in `asd-backend/` directory:

```env
# Database Configuration
DATABASE_URL="postgresql://username:password@localhost:5432/asd_dev"

# Better Auth Configuration
BETTER_AUTH_SECRET="your-secret-key-here-minimum-32-characters"
BETTER_AUTH_URL="http://localhost:8082"

# Server Configuration
PORT=8082
NODE_ENV=development

# CORS Origins (comma-separated)
CORS_ORIGINS="http://localhost:5173,http://localhost:3000,http://localhost:8083"

# Redis Configuration (optional)
REDIS_URL="redis://localhost:6379"

# Alibaba Cloud OSS (for file uploads)
OSS_REGION="your-region"
OSS_ACCESS_KEY_ID="your-access-key"
OSS_ACCESS_KEY_SECRET="your-secret-key"
OSS_BUCKET="your-bucket-name"

# Email Configuration (for notifications)
EMAIL_SERVICE_PROVIDER="alibaba"
EMAIL_ACCESS_KEY_ID="your-email-access-key"
EMAIL_ACCESS_KEY_SECRET="your-email-secret-key"

# AI Services (optional)
OPENAI_API_KEY="your-openai-key"
MEM0_API_KEY="your-mem0-key"
```

#### Database Setup
```bash
# Start PostgreSQL service
# On macOS with Homebrew:
brew services start postgresql

# Create database
createdb asd_dev

# Run database migrations
npx prisma migrate dev

# Generate Prisma client
npx prisma generate

# Seed database (optional)
npx prisma db seed
```

#### Start Development Server
```bash
npm run dev
```

The API will be available at `http://localhost:8082`

### 3. Frontend Setup (for testing)

#### Install Dependencies
```bash
cd ../asd-frontend
npm install
```

#### Environment Configuration
Create `.env` file in `asd-frontend/` directory:

```env
# API Configuration
VITE_API_BASE_URL="http://localhost:8082"
VITE_AUTH_BASE_URL="http://localhost:8082"

# Development flags
VITE_NODE_ENV=development
```

#### Start Frontend Development Server
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

## API Testing Setup

### 1. Interactive API Documentation

#### Access Swagger UI
Navigate to `http://localhost:8082/api/docs` to access the interactive API documentation.

**Features:**
- Browse all available endpoints
- Test API calls directly from the browser
- View request/response schemas
- Authentication flow testing

#### OpenAPI Specification
- **JSON format**: `http://localhost:8082/api/openapi.json`
- **YAML format**: Available in `/docs/api/openapi.yaml`

### 2. Postman Collection

#### Import Collection
1. Open Postman
2. Click "Import"
3. Use the OpenAPI URL: `http://localhost:8082/api/openapi.json`
4. Postman will auto-generate the collection

#### Environment Variables
Create a Postman environment with:
```json
{
  "baseUrl": "http://localhost:8082",
  "authCookie": "",
  "userId": "",
  "chatId": ""
}
```

### 3. cURL Testing Examples

#### Basic Health Check
```bash
curl -X GET http://localhost:8082/health
```

#### Authentication Flow
```bash
# Sign up
curl -X POST http://localhost:8082/api/auth/sign-up \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "role": "parent"
  }' \
  -c cookies.txt

# Sign in
curl -X POST http://localhost:8082/api/auth/sign-in \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }' \
  -c cookies.txt

# Get session (with cookies)
curl -X GET http://localhost:8082/api/auth/session \
  -H "Content-Type: application/json" \
  -b cookies.txt

# Access protected endpoint
curl -X GET http://localhost:8082/api/v1/profile/basic \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

#### File Upload Testing
```bash
# Upload file
curl -X POST http://localhost:8082/api/v1/files/upload \
  -H "Content-Type: multipart/form-data" \
  -F "file=@/path/to/test-image.jpg" \
  -F "category=multimodal-image" \
  -F "description=Test image upload" \
  -b cookies.txt
```

#### Chat System Testing
```bash
# Create chat
curl -X POST http://localhost:8082/api/v1/chat/ \
  -H "Content-Type: application/json" \
  -d '{
    "type": "direct",
    "title": "Test Chat",
    "description": "Testing chat creation"
  }' \
  -b cookies.txt

# Get user chats
curl -X GET "http://localhost:8082/api/v1/chat/?page=1&limit=10" \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

## Database Management

### 1. Prisma Studio
Launch Prisma Studio for database GUI:
```bash
cd asd-backend
npx prisma studio
```

Access at `http://localhost:5555`

### 2. Database Migrations

#### Create New Migration
```bash
npx prisma migrate dev --name add-new-feature
```

#### Reset Database
```bash
npx prisma migrate reset
```

#### Check Migration Status
```bash
npx prisma migrate status
```

### 3. Database Seeding
```bash
# Run seed script
npx prisma db seed

# Custom seed data
node scripts/seed-development-data.js
```

## Testing Framework

### 1. Unit Tests
```bash
# Run all tests
npm test

# Run specific test file
npm test -- src/domains/chat/services/chat.service.test.ts

# Run tests with coverage
npm run test:coverage
```

### 2. Integration Tests
```bash
# Run integration tests
npm run test:integration

# Run E2E tests
npm run test:e2e
```

### 3. API Testing
```bash
# Run API-specific tests
npm run test:api

# Test specific endpoints
npm test -- tests/api/auth.test.ts
```

## Development Workflows

### 1. API Development Process

#### Adding New Endpoint
1. Create route definition with Zod schemas
2. Implement service layer logic
3. Add authentication/authorization middleware
4. Write unit tests
5. Test with Swagger UI or Postman
6. Update API documentation

#### Example: Adding New Chat Feature
```typescript
// 1. Define route schema
const newFeatureSchema = z.object({
  name: z.string().min(1).max(100),
  value: z.string(),
});

// 2. Create route
const newFeatureRoute = createRoute({
  method: 'post',
  path: '/api/v1/chat/{chatId}/feature',
  tags: ['Chat'],
  middleware: [requireAuth],
  request: {
    params: z.object({ chatId: z.string().uuid() }),
    body: {
      content: {
        'application/json': { schema: newFeatureSchema }
      }
    }
  },
  responses: {
    201: HttpResponseSchemas[201],
    400: HttpResponseSchemas[400],
    401: HttpResponseSchemas[401],
  }
});

// 3. Implement handler
app.openapi(newFeatureRoute, async (c) => {
  const user = getCurrentUser(c);
  const { chatId } = c.req.param();
  const data = c.req.valid('json');
  
  const result = await ChatService.addFeature(chatId, user.id, data);
  
  return c.json({
    success: true,
    data: result,
    timestamp: new Date().toISOString(),
  }, 201);
});
```

### 2. Error Handling Testing

#### Test Error Scenarios
```bash
# Test authentication errors
curl -X GET http://localhost:8082/api/v1/profile/basic
# Expected: 401 Unauthorized

# Test validation errors
curl -X POST http://localhost:8082/api/v1/chat/ \
  -H "Content-Type: application/json" \
  -d '{"type": "invalid"}' \
  -b cookies.txt
# Expected: 400 Bad Request with validation details

# Test not found errors
curl -X GET http://localhost:8082/api/v1/chat/00000000-0000-0000-0000-000000000000 \
  -H "Content-Type: application/json" \
  -b cookies.txt
# Expected: 404 Not Found
```

### 3. Performance Testing

#### Load Testing with Artillery
```bash
# Install artillery
npm install -g artillery

# Create test script (artillery-test.yml)
# Run load test
artillery run artillery-test.yml
```

#### Memory Usage Monitoring
```bash
# Monitor memory usage
node --inspect src/server.ts

# Use Chrome DevTools for profiling
```

## Debugging

### 1. Application Debugging

#### Debug Mode
```bash
# Start with debug logging
DEBUG=* npm run dev

# Debug specific modules
DEBUG=hono:* npm run dev
```

#### VS Code Debugging
Create `.vscode/launch.json`:
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug API Server",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/asd-backend/src/server.ts",
      "env": {
        "NODE_ENV": "development"
      },
      "runtimeArgs": ["--loader", "ts-node/esm"],
      "console": "integratedTerminal"
    }
  ]
}
```

### 2. Database Debugging

#### Query Logging
Add to `.env`:
```env
# Enable Prisma query logging
DATABASE_URL="postgresql://username:password@localhost:5432/asd_dev?schema=public&connection_limit=5&pool_timeout=10&log=query"
```

#### SQL Query Analysis
```bash
# Enable query logging in PostgreSQL
# Edit postgresql.conf:
log_statement = 'all'
log_min_duration_statement = 0
```

### 3. Network Debugging

#### Request/Response Logging
```bash
# Use HTTPie for detailed debugging
pip install httpie

# Make request with verbose output
http --verbose POST localhost:8082/api/auth/sign-in email=test@example.com password=password123
```

## Production Readiness

### 1. Environment Validation
```bash
# Check configuration
npm run config:validate

# Test production build
npm run build
npm run start
```

### 2. Security Checklist
- [ ] Environment variables properly set
- [ ] Database credentials secured
- [ ] HTTPS configured for production
- [ ] Rate limiting enabled
- [ ] Input validation comprehensive
- [ ] Error messages don't leak sensitive data
- [ ] Authentication properly configured
- [ ] CORS origins restricted

### 3. Performance Optimization
```bash
# Build for production
npm run build

# Analyze bundle size
npm run analyze

# Run performance tests
npm run test:performance
```

## Troubleshooting

### Common Issues

#### 1. Database Connection Issues
```bash
# Check PostgreSQL status
brew services list | grep postgresql

# Test connection
psql -h localhost -p 5432 -U username -d asd_dev
```

#### 2. Port Conflicts
```bash
# Check what's using port 8082
lsof -i :8082

# Kill process if needed
kill -9 <PID>
```

#### 3. Authentication Issues
- Check `BETTER_AUTH_SECRET` is set and ≥32 characters
- Verify `BETTER_AUTH_URL` matches your development server
- Ensure cookies are being set (check browser dev tools)

#### 4. File Upload Issues
- Verify OSS credentials are correct
- Check file size limits
- Ensure proper CORS configuration for multipart uploads

### Logging and Monitoring

#### View Application Logs
```bash
# Real-time logs
tail -f logs/app.log

# Error logs only
tail -f logs/error.log

# Search logs
grep "ERROR" logs/app.log
```

#### Health Check Monitoring
```bash
# Continuous health monitoring
watch -n 5 curl -s http://localhost:8082/health | jq .

# Performance metrics
curl http://localhost:8082/api/metrics
```

## Additional Resources

### Documentation
- [Better Auth Documentation](https://www.better-auth.com/docs)
- [Hono Documentation](https://hono.dev/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Zod Documentation](https://zod.dev/)

### Development Tools
- [OpenAPI Generator](https://openapi-generator.tech/) - Generate client SDKs
- [Prisma Studio](https://www.prisma.io/studio) - Database GUI
- [Thunder Client](https://www.thunderclient.com/) - VS Code REST client
- [REST Client](https://marketplace.visualstudio.com/items?itemName=humao.rest-client) - VS Code extension

### Community
- [Better Auth GitHub](https://github.com/better-auth/better-auth)
- [Hono GitHub](https://github.com/honojs/hono)
- [Prisma Community](https://www.prisma.io/community)

## Support

For development issues:
1. Check this documentation
2. Review error logs
3. Test with provided examples
4. Create issue with reproduction steps