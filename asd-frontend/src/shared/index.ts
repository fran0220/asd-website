/**
 * Shared Frontend Components Index
 * Centralized exports for all shared utilities and components
 */

// Component exports
export { default as StatusDisplay, type StatusType } from './components/StatusDisplay';
export { default as DataTable, type ColumnDefinition, type SortConfig, type FilterConfig, type PaginationConfig } from './components/DataTable';

// Form component exports
export {
  TextInput,
  PasswordInput,
  TextareaInput,
  SelectInput,
  CheckboxInput,
  RadioGroupInput,
  DateInput,
  FileUpload,
  validateField,
  type ValidationRule,
} from './components/FormComponents';

// Hook exports
export {
  createCrudHooks,
  useSearch,
  useInfiniteList,
  useFormSubmission,
  useOptimisticUpdate,
  useRealTimeUpdates,
  type ApiResponse,
  type PaginatedResponse,
  type PaginationParams,
  type FilterParams,
  type BaseQueryOptions,
  type BaseMutationOptions,
} from './hooks/apiHooks';

// Validation hook exports
export {
  CommonValidationPatterns,
  useFormValidation,
  useFieldValidation,
  usePasswordValidation,
  useMultiStepFormValidation,
  type ValidationState,
  type ValidationOptions,
} from './validation/validationHooks';