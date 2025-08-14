/**
 * Multi-Step Form Validation Hooks
 * Step-based form validation and navigation
 */

import { useState, useCallback, useMemo } from 'react';
import { z } from 'zod';

/**
 * Multi-step form validation hook
 */
export const useMultiStepFormValidation = <T extends Record<string, any>>(
  stepSchemas: z.ZodSchema<Partial<T>>[],
  initialValues: T
) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [values, setValues] = useState<T>(initialValues);
  const [stepErrors, setStepErrors] = useState<Record<number, Record<string, string>>>({});

  const validateStep = useCallback(async (stepIndex: number): Promise<boolean> => {
    const schema = stepSchemas[stepIndex];
    if (!schema) return true;

    try {
      await schema.parseAsync(values);
      setStepErrors(prev => ({ ...prev, [stepIndex]: {} }));
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errors: Record<string, string> = {};
        error.errors.forEach((err) => {
          const path = err.path.join('.');
          errors[path] = err.message;
        });
        setStepErrors(prev => ({ ...prev, [stepIndex]: errors }));
      }
      return false;
    }
  }, [stepSchemas, values]);

  const goToNextStep = useCallback(async (): Promise<boolean> => {
    const isValid = await validateStep(currentStep);
    if (isValid && currentStep < stepSchemas.length - 1) {
      setCurrentStep(currentStep + 1);
      return true;
    }
    return false;
  }, [currentStep, stepSchemas.length, validateStep]);

  const goToPrevStep = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  }, [currentStep]);

  const goToStep = useCallback(async (stepIndex: number): Promise<boolean> => {
    // Validate all previous steps
    for (let i = 0; i < stepIndex; i++) {
      const isValid = await validateStep(i);
      if (!isValid) return false;
    }
    
    setCurrentStep(stepIndex);
    return true;
  }, [validateStep]);

  const isStepValid = useCallback((stepIndex: number): boolean => {
    const errors = stepErrors[stepIndex] || {};
    return Object.keys(errors).length === 0;
  }, [stepErrors]);

  const canProceed = useMemo(() => {
    return isStepValid(currentStep);
  }, [currentStep, isStepValid]);

  const isLastStep = useMemo(() => {
    return currentStep === stepSchemas.length - 1;
  }, [currentStep, stepSchemas.length]);

  const isFirstStep = useMemo(() => {
    return currentStep === 0;
  }, [currentStep]);

  const updateStepValues = useCallback((stepValues: Partial<T>) => {
    setValues(prev => ({ ...prev, ...stepValues }));
  }, []);

  const resetForm = useCallback(() => {
    setCurrentStep(0);
    setValues(initialValues);
    setStepErrors({});
  }, [initialValues]);

  return {
    currentStep,
    values,
    setValues,
    updateStepValues,
    errors: stepErrors[currentStep] || {},
    validateStep,
    goToNextStep,
    goToPrevStep,
    goToStep,
    isStepValid,
    canProceed,
    isLastStep,
    isFirstStep,
    totalSteps: stepSchemas.length,
    resetForm,
  };
};