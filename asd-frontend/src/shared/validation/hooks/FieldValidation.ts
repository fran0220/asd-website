/**
 * Field Validation Hooks
 * Individual field validation utilities
 */

import { useState, useCallback } from 'react';
import { z } from 'zod';

/**
 * Simple field validation hook
 */
export const useFieldValidation = <T>(
  schema: z.ZodSchema<T>,
  initialValue: T,
  options: { validateOnChange?: boolean; debounceMs?: number } = {}
) => {
  const { validateOnChange = true, debounceMs = 300 } = options;
  
  const [value, setValue] = useState<T>(initialValue);
  const [error, setError] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [validationTimeout, setValidationTimeout] = useState<NodeJS.Timeout | null>(null);

  const validate = useCallback(async (val: T): Promise<boolean> => {
    setIsValidating(true);
    try {
      await schema.parseAsync(val);
      setError(null);
      return true;
    } catch (err) {
      if (err instanceof z.ZodError) {
        setError(err.errors[0]?.message || 'Invalid value');
      } else {
        setError('Validation error');
      }
      return false;
    } finally {
      setIsValidating(false);
    }
  }, [schema]);

  const updateValue = useCallback((newValue: T) => {
    setValue(newValue);
    
    if (validateOnChange) {
      if (validationTimeout) {
        clearTimeout(validationTimeout);
      }
      
      const timeout = setTimeout(() => {
        validate(newValue);
      }, debounceMs);
      
      setValidationTimeout(timeout);
    }
  }, [validateOnChange, validate, debounceMs, validationTimeout]);

  const reset = useCallback(() => {
    setValue(initialValue);
    setError(null);
    if (validationTimeout) {
      clearTimeout(validationTimeout);
    }
  }, [initialValue, validationTimeout]);

  return {
    value,
    error,
    isValidating,
    isValid: !error,
    setValue: updateValue,
    validate: () => validate(value),
    reset,
  };
};