/**
 * Validation Hooks Index
 * Unified exports for all validation hooks
 */

// Form validation hooks
export {
  CommonValidationPatterns,
  useFormValidation,
  type ValidationState,
  type ValidationOptions,
} from './hooks/FormValidation';

// Field validation hooks
export { useFieldValidation } from './hooks/FieldValidation';

// Password validation hooks
export { usePasswordValidation } from './hooks/PasswordValidation';

// Multi-step validation hooks
export { useMultiStepFormValidation } from './hooks/MultiStepValidation';