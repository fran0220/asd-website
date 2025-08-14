/**
 * Test Setup Configuration
 * Global test setup and mocks
 */

import { vi } from 'vitest';

// Mock environment variables
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = 'test://localhost:5432/test';

// Global test helpers
global.vi = vi;