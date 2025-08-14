/**
 * Form Validation Hooks
 * Main form validation utilities and patterns
 */

import { useState, useCallback, useMemo } from 'react';
import { z } from 'zod';

// Common validation patterns
export const CommonValidationPatterns = {
  email: z.string().email('Invalid email address'),
  phone: z.string().regex(/^\+?[\d\s\-\(\)]+$/, 'Invalid phone number').optional(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  strongPassword: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/(?=.*[a-z])/, 'Password must contain at least one lowercase letter')
    .regex(/(?=.*[A-Z])/, 'Password must contain at least one uppercase letter')
    .regex(/(?=.*\d)/, 'Password must contain at least one number')
    .regex(/(?=.*[@$!%*?&])/, 'Password must contain at least one special character'),
  url: z.string().url('Invalid URL'),
  postalCode: z.string().regex(/^\d{5}(-\d{4})?$/, 'Invalid postal code'),
  positiveNumber: z.number().positive('Must be a positive number'),
  nonNegativeNumber: z.number().min(0, 'Must be non-negative'),
  shortText: z.string().min(1, 'Required').max(200, 'Too long (max 200 characters)'),
  mediumText: z.string().max(1000, 'Too long (max 1000 characters)'),
  longText: z.string().max(5000, 'Too long (max 5000 characters)'),
};

// Form validation state
export interface ValidationState {
  errors: Record<string, string>;
  touched: Record<string, boolean>;
  isValid: boolean;
  isValidating: boolean;
}

// Form validation options
export interface ValidationOptions {
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
  debounceMs?: number;
  revalidateOnSubmit?: boolean;
}

/**
 * Main form validation hook
 */
export const useFormValidation = <T extends Record<string, any>>(
  schema: z.ZodSchema<T>,
  initialValues: T,
  options: ValidationOptions = {}
) => {
  const {
    validateOnChange = true,
    validateOnBlur = true,
    debounceMs = 300,
    revalidateOnSubmit = true,
  } = options;

  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isValidating, setIsValidating] = useState(false);

  // Debounce validation
  const [validationTimeout, setValidationTimeout] = useState<NodeJS.Timeout | null>(null);

  const validateField = useCallback(
    async (fieldName: string, value: any): Promise<string | null> => {
      try {
        // Create a schema for just this field
        const fieldSchema = schema.shape?.[fieldName];
        if (fieldSchema) {
          await fieldSchema.parseAsync(value);
        }
        return null;
      } catch (error) {
        if (error instanceof z.ZodError) {
          return error.errors[0]?.message || 'Invalid value';
        }
        return 'Validation error';
      }
    },
    [schema]
  );

  const validateForm = useCallback(async (): Promise<boolean> => {
    setIsValidating(true);
    try {
      await schema.parseAsync(values);
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          const path = err.path.join('.');
          newErrors[path] = err.message;
        });
        setErrors(newErrors);
      }
      return false;
    } finally {
      setIsValidating(false);
    }
  }, [schema, values]);

  const setValue = useCallback(
    (field: keyof T, value: any) => {
      setValues((prev) => ({ ...prev, [field]: value }));

      if (validateOnChange) {
        // Clear existing timeout
        if (validationTimeout) {
          clearTimeout(validationTimeout);
        }

        // Set new timeout for debounced validation
        const timeout = setTimeout(async () => {
          const error = await validateField(field as string, value);
          setErrors((prev) => ({
            ...prev,
            [field]: error || '',
          }));
        }, debounceMs);

        setValidationTimeout(timeout);
      }
    },
    [validateOnChange, validateField, debounceMs, validationTimeout]
  );

  const setFieldTouched = useCallback(
    async (field: keyof T, touched = true) => {
      setTouched((prev) => ({ ...prev, [field]: touched }));

      if (validateOnBlur && touched) {
        const error = await validateField(field as string, values[field]);
        setErrors((prev) => ({
          ...prev,
          [field]: error || '',
        }));
      }
    },
    [validateOnBlur, validateField, values]
  );

  const resetForm = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
    setIsSubmitted(false);
    if (validationTimeout) {
      clearTimeout(validationTimeout);
    }
  }, [initialValues, validationTimeout]);

  const handleSubmit = useCallback(
    async (onSubmit: (values: T) => void | Promise<void>) => {
      setIsSubmitted(true);
      
      const isValid = revalidateOnSubmit ? await validateForm() : Object.keys(errors).length === 0;
      
      if (isValid) {
        await onSubmit(values);
      }
      
      return isValid;
    },
    [validateForm, revalidateOnSubmit, errors, values]
  );

  // Computed properties
  const isValid = useMemo(() => {
    return Object.keys(errors).length === 0 && Object.values(errors).every(error => !error);
  }, [errors]);

  const hasErrors = useMemo(() => {
    return Object.keys(errors).length > 0;
  }, [errors]);

  const getFieldProps = useCallback(
    (field: keyof T) => ({
      value: values[field] || '',
      onChange: (value: any) => setValue(field, value),
      onBlur: () => setFieldTouched(field),
      error: (touched[field as string] || isSubmitted) ? errors[field as string] || null : null,
      isInvalid: Boolean((touched[field as string] || isSubmitted) && errors[field as string]),
    }),
    [values, setValue, setFieldTouched, touched, isSubmitted, errors]
  );

  return {
    values,
    errors,
    touched,
    isValid,
    hasErrors,
    isValidating,
    isSubmitted,
    setValue,
    setFieldTouched,
    validateForm,
    resetForm,
    handleSubmit,
    getFieldProps,
  };
};