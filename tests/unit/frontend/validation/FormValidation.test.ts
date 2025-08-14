/**
 * FormValidation Hook Tests
 */

import { renderHook, act, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { z } from 'zod';
import { useFormValidation, CommonValidationPatterns } from '../../../../asd-frontend/src/shared/validation/hooks/FormValidation';

// Mock schema for testing
const testSchema = z.object({
  email: CommonValidationPatterns.email,
  password: CommonValidationPatterns.password,
  name: CommonValidationPatterns.shortText,
  age: CommonValidationPatterns.positiveNumber,
});

type TestFormData = z.infer<typeof testSchema>;

const initialValues: TestFormData = {
  email: '',
  password: '',
  name: '',
  age: 0,
};

describe('useFormValidation', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('initializes with provided values', () => {
    const { result } = renderHook(() =>
      useFormValidation(testSchema, initialValues)
    );

    expect(result.current.values).toEqual(initialValues);
    expect(result.current.errors).toEqual({});
    expect(result.current.touched).toEqual({});
    expect(result.current.isValid).toBe(true);
    expect(result.current.isValidating).toBe(false);
    expect(result.current.isSubmitted).toBe(false);
  });

  it('updates values when setValue is called', () => {
    const { result } = renderHook(() =>
      useFormValidation(testSchema, initialValues)
    );

    act(() => {
      result.current.setValue('email', 'test@example.com');
    });

    expect(result.current.values.email).toBe('test@example.com');
  });

  it('validates on change when enabled', async () => {
    const { result } = renderHook(() =>
      useFormValidation(testSchema, initialValues, { validateOnChange: true, debounceMs: 100 })
    );

    act(() => {
      result.current.setValue('email', 'invalid-email');
    });

    // Advance timers for debounce
    act(() => {
      vi.advanceTimersByTime(150);
    });

    await waitFor(() => {
      expect(result.current.errors.email).toBe('Invalid email address');
    });
  });

  it('validates on blur when enabled', async () => {
    const { result } = renderHook(() =>
      useFormValidation(testSchema, initialValues, { validateOnBlur: true })
    );

    act(() => {
      result.current.setValue('email', 'invalid-email');
    });

    await act(async () => {
      await result.current.setFieldTouched('email');
    });

    expect(result.current.errors.email).toBe('Invalid email address');
    expect(result.current.touched.email).toBe(true);
  });

  it('validates entire form correctly', async () => {
    const { result } = renderHook(() =>
      useFormValidation(testSchema, initialValues)
    );

    // Set some invalid values
    act(() => {
      result.current.setValue('email', 'invalid-email');
      result.current.setValue('password', '123'); // Too short
      result.current.setValue('name', ''); // Required
      result.current.setValue('age', -5); // Must be positive
    });

    await act(async () => {
      await result.current.validateForm();
    });

    expect(result.current.errors).toEqual({
      email: 'Invalid email address',
      password: 'Password must be at least 8 characters',
      name: 'Required',
      age: 'Must be a positive number',
    });
    expect(result.current.isValid).toBe(false);
  });

  it('returns true for valid form validation', async () => {
    const { result } = renderHook(() =>
      useFormValidation(testSchema, initialValues)
    );

    // Set valid values
    act(() => {
      result.current.setValue('email', 'test@example.com');
      result.current.setValue('password', 'password123');
      result.current.setValue('name', 'John Doe');
      result.current.setValue('age', 25);
    });

    let isValid: boolean;
    await act(async () => {
      isValid = await result.current.validateForm();
    });

    expect(isValid!).toBe(true);
    expect(result.current.errors).toEqual({});
    expect(result.current.isValid).toBe(true);
  });

  it('handles form submission correctly', async () => {
    const onSubmit = vi.fn();
    const { result } = renderHook(() =>
      useFormValidation(testSchema, initialValues)
    );

    // Set valid values
    act(() => {
      result.current.setValue('email', 'test@example.com');
      result.current.setValue('password', 'password123');
      result.current.setValue('name', 'John Doe');
      result.current.setValue('age', 25);
    });

    let submitResult: boolean;
    await act(async () => {
      submitResult = await result.current.handleSubmit(onSubmit);
    });

    expect(submitResult!).toBe(true);
    expect(onSubmit).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password123',
      name: 'John Doe',
      age: 25,
    });
    expect(result.current.isSubmitted).toBe(true);
  });

  it('prevents submission for invalid form', async () => {
    const onSubmit = vi.fn();
    const { result } = renderHook(() =>
      useFormValidation(testSchema, initialValues)
    );

    // Set invalid values
    act(() => {
      result.current.setValue('email', 'invalid-email');
    });

    let submitResult: boolean;
    await act(async () => {
      submitResult = await result.current.handleSubmit(onSubmit);
    });

    expect(submitResult!).toBe(false);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(result.current.isSubmitted).toBe(true);
  });

  it('resets form correctly', () => {
    const { result } = renderHook(() =>
      useFormValidation(testSchema, initialValues)
    );

    // Modify form state
    act(() => {
      result.current.setValue('email', 'test@example.com');
      result.current.setFieldTouched('email');
    });

    // Reset form
    act(() => {
      result.current.resetForm();
    });

    expect(result.current.values).toEqual(initialValues);
    expect(result.current.errors).toEqual({});
    expect(result.current.touched).toEqual({});
    expect(result.current.isSubmitted).toBe(false);
  });

  it('provides correct field props', () => {
    const { result } = renderHook(() =>
      useFormValidation(testSchema, initialValues)
    );

    act(() => {
      result.current.setValue('email', 'test@example.com');
      result.current.setFieldTouched('email');
    });

    const fieldProps = result.current.getFieldProps('email');

    expect(fieldProps.value).toBe('test@example.com');
    expect(typeof fieldProps.onChange).toBe('function');
    expect(typeof fieldProps.onBlur).toBe('function');
    expect(fieldProps.error).toBe(null); // Valid email
    expect(fieldProps.isInvalid).toBe(false);
  });

  it('shows errors in field props when field is invalid and touched', async () => {
    const { result } = renderHook(() =>
      useFormValidation(testSchema, initialValues)
    );

    act(() => {
      result.current.setValue('email', 'invalid-email');
    });

    await act(async () => {
      await result.current.setFieldTouched('email');
    });

    const fieldProps = result.current.getFieldProps('email');

    expect(fieldProps.error).toBe('Invalid email address');
    expect(fieldProps.isInvalid).toBe(true);
  });

  it('disables validation on change when option is false', () => {
    const { result } = renderHook(() =>
      useFormValidation(testSchema, initialValues, { validateOnChange: false })
    );

    act(() => {
      result.current.setValue('email', 'invalid-email');
    });

    // Advance timers
    act(() => {
      vi.advanceTimersByTime(500);
    });

    // Should not have validation errors yet
    expect(result.current.errors.email).toBeUndefined();
  });

  it('disables validation on blur when option is false', async () => {
    const { result } = renderHook(() =>
      useFormValidation(testSchema, initialValues, { validateOnBlur: false })
    );

    act(() => {
      result.current.setValue('email', 'invalid-email');
    });

    await act(async () => {
      await result.current.setFieldTouched('email');
    });

    // Should not have validation errors
    expect(result.current.errors.email).toBeUndefined();
  });

  it('handles async validation correctly', async () => {
    const { result } = renderHook(() =>
      useFormValidation(testSchema, initialValues)
    );

    act(() => {
      result.current.setValue('email', 'invalid-email');
      result.current.setValue('password', 'short');
    });

    expect(result.current.isValidating).toBe(false);

    await act(async () => {
      const promise = result.current.validateForm();
      expect(result.current.isValidating).toBe(true);
      await promise;
    });

    expect(result.current.isValidating).toBe(false);
    expect(Object.keys(result.current.errors).length).toBeGreaterThan(0);
  });

  it('debounces validation properly', async () => {
    const { result } = renderHook(() =>
      useFormValidation(testSchema, initialValues, { validateOnChange: true, debounceMs: 200 })
    );

    act(() => {
      result.current.setValue('email', 'invalid1');
    });

    // Advance time partially
    act(() => {
      vi.advanceTimersByTime(100);
    });

    // Change value again before debounce completes
    act(() => {
      result.current.setValue('email', 'invalid2');
    });

    // Complete the debounce
    act(() => {
      vi.advanceTimersByTime(300);
    });

    await waitFor(() => {
      expect(result.current.errors.email).toBe('Invalid email address');
    });
  });
});

describe('CommonValidationPatterns', () => {
  it('validates email correctly', async () => {
    const validEmails = ['test@example.com', 'user.name+tag@domain.co.uk'];
    const invalidEmails = ['invalid', 'test@', '@domain.com', 'test.domain.com'];

    for (const email of validEmails) {
      expect(await CommonValidationPatterns.email.safeParseAsync(email)).toMatchObject({ success: true });
    }

    for (const email of invalidEmails) {
      expect(await CommonValidationPatterns.email.safeParseAsync(email)).toMatchObject({ success: false });
    }
  });

  it('validates password correctly', async () => {
    const validPasswords = ['password123', 'verylongpassword'];
    const invalidPasswords = ['short', '1234567'];

    for (const password of validPasswords) {
      expect(await CommonValidationPatterns.password.safeParseAsync(password)).toMatchObject({ success: true });
    }

    for (const password of invalidPasswords) {
      expect(await CommonValidationPatterns.password.safeParseAsync(password)).toMatchObject({ success: false });
    }
  });

  it('validates strong password correctly', async () => {
    const validPasswords = ['Password123!', 'StrongP@ssw0rd'];
    const invalidPasswords = ['password', 'PASSWORD', '12345678', 'Password123'];

    for (const password of validPasswords) {
      expect(await CommonValidationPatterns.strongPassword.safeParseAsync(password)).toMatchObject({ success: true });
    }

    for (const password of invalidPasswords) {
      expect(await CommonValidationPatterns.strongPassword.safeParseAsync(password)).toMatchObject({ success: false });
    }
  });

  it('validates URL correctly', async () => {
    const validUrls = ['https://example.com', 'http://test.org', 'https://subdomain.domain.com/path'];
    const invalidUrls = ['invalid-url', 'ftp://example.com', 'example.com'];

    for (const url of validUrls) {
      expect(await CommonValidationPatterns.url.safeParseAsync(url)).toMatchObject({ success: true });
    }

    for (const url of invalidUrls) {
      expect(await CommonValidationPatterns.url.safeParseAsync(url)).toMatchObject({ success: false });
    }
  });

  it('validates postal code correctly', async () => {
    const validCodes = ['12345', '12345-6789'];
    const invalidCodes = ['1234', 'abcde', '123456789'];

    for (const code of validCodes) {
      expect(await CommonValidationPatterns.postalCode.safeParseAsync(code)).toMatchObject({ success: true });
    }

    for (const code of invalidCodes) {
      expect(await CommonValidationPatterns.postalCode.safeParseAsync(code)).toMatchObject({ success: false });
    }
  });

  it('validates numbers correctly', async () => {
    expect(await CommonValidationPatterns.positiveNumber.safeParseAsync(10)).toMatchObject({ success: true });
    expect(await CommonValidationPatterns.positiveNumber.safeParseAsync(-5)).toMatchObject({ success: false });
    expect(await CommonValidationPatterns.positiveNumber.safeParseAsync(0)).toMatchObject({ success: false });

    expect(await CommonValidationPatterns.nonNegativeNumber.safeParseAsync(0)).toMatchObject({ success: true });
    expect(await CommonValidationPatterns.nonNegativeNumber.safeParseAsync(10)).toMatchObject({ success: true });
    expect(await CommonValidationPatterns.nonNegativeNumber.safeParseAsync(-1)).toMatchObject({ success: false });
  });

  it('validates text length correctly', async () => {
    const shortText = 'a'.repeat(50);
    const mediumText = 'a'.repeat(500);
    const longText = 'a'.repeat(2000);
    const tooLongText = 'a'.repeat(6000);

    expect(await CommonValidationPatterns.shortText.safeParseAsync(shortText)).toMatchObject({ success: true });
    expect(await CommonValidationPatterns.shortText.safeParseAsync('a'.repeat(300))).toMatchObject({ success: false });

    expect(await CommonValidationPatterns.mediumText.safeParseAsync(mediumText)).toMatchObject({ success: true });
    expect(await CommonValidationPatterns.mediumText.safeParseAsync('a'.repeat(1500))).toMatchObject({ success: false });

    expect(await CommonValidationPatterns.longText.safeParseAsync(longText)).toMatchObject({ success: true });
    expect(await CommonValidationPatterns.longText.safeParseAsync(tooLongText)).toMatchObject({ success: false });
  });
});