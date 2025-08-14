// Main API entry point - re-exports all hooks from modular files
// This maintains backward compatibility while providing better organization

export * from './api/index';

// Legacy export for backward compatibility
export { default as api } from './api/index';