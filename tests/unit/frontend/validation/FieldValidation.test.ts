/**
 * FieldValidation Hook Tests
 */

import { renderHook, act, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { z } from 'zod';
import { useFieldValidation } from '../../../../asd-frontend/src/shared/validation/hooks/FieldValidation';

describe('useFieldValidation', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('initializes with provided value', () => {
    const schema = z.string().min(3);
    const { result } = renderHook(() =>
      useFieldValidation(schema, 'initial')
    );

    expect(result.current.value).toBe('initial');
    expect(result.current.error).toBe(null);
    expect(result.current.isValidating).toBe(false);
    expect(result.current.isValid).toBe(true);
  });

  it('updates value when setValue is called', () => {
    const schema = z.string().min(3);
    const { result } = renderHook(() =>
      useFieldValidation(schema, '')
    );

    act(() => {
      result.current.setValue('new value');
    });

    expect(result.current.value).toBe('new value');
  });

  it('validates on change when enabled', async () => {
    const schema = z.string().min(5, 'Must be at least 5 characters');
    const { result } = renderHook(() =>
      useFieldValidation(schema, '', { validateOnChange: true, debounceMs: 100 })
    );

    act(() => {
      result.current.setValue('abc'); // Too short
    });

    // Advance timers for debounce
    act(() => {
      vi.advanceTimersByTime(150);
    });

    await waitFor(() => {
      expect(result.current.error).toBe('Must be at least 5 characters');
      expect(result.current.isValid).toBe(false);
    });
  });

  it('does not validate on change when disabled', () => {
    const schema = z.string().min(5);
    const { result } = renderHook(() =>
      useFieldValidation(schema, '', { validateOnChange: false })
    );

    act(() => {
      result.current.setValue('abc'); // Too short
    });

    // Advance timers
    act(() => {
      vi.advanceTimersByTime(500);
    });

    // Should not have validation error
    expect(result.current.error).toBe(null);
    expect(result.current.isValid).toBe(true);
  });

  it('validates manually when validate function is called', async () => {
    const schema = z.string().email('Invalid email');
    const { result } = renderHook(() =>
      useFieldValidation(schema, 'invalid-email', { validateOnChange: false })
    );

    let isValid: boolean;
    await act(async () => {
      isValid = await result.current.validate();
    });

    expect(isValid!).toBe(false);
    expect(result.current.error).toBe('Invalid email');
    expect(result.current.isValid).toBe(false);
  });

  it('returns true for valid manual validation', async () => {
    const schema = z.string().email();
    const { result } = renderHook(() =>
      useFieldValidation(schema, 'test@example.com', { validateOnChange: false })
    );

    let isValid: boolean;
    await act(async () => {
      isValid = await result.current.validate();
    });

    expect(isValid!).toBe(true);
    expect(result.current.error).toBe(null);
    expect(result.current.isValid).toBe(true);
  });

  it('shows validation loading state', async () => {
    const schema = z.string().min(3);
    const { result } = renderHook(() =>
      useFieldValidation(schema, 'test')
    );

    expect(result.current.isValidating).toBe(false);

    await act(async () => {
      const promise = result.current.validate();
      expect(result.current.isValidating).toBe(true);
      await promise;
    });

    expect(result.current.isValidating).toBe(false);
  });

  it('resets field correctly', () => {
    const schema = z.string().min(3);
    const initialValue = 'initial';
    const { result } = renderHook(() =>
      useFieldValidation(schema, initialValue)
    );

    // Modify field
    act(() => {
      result.current.setValue('modified');
    });

    // Manually set an error for testing
    act(() => {
      result.current.validate();
    });

    // Reset field
    act(() => {
      result.current.reset();
    });

    expect(result.current.value).toBe(initialValue);
    expect(result.current.error).toBe(null);
  });

  it('debounces validation correctly', async () => {
    const schema = z.string().min(5);
    const { result } = renderHook(() =>
      useFieldValidation(schema, '', { validateOnChange: true, debounceMs: 200 })
    );

    act(() => {
      result.current.setValue('a');
    });

    // Advance time partially
    act(() => {
      vi.advanceTimersByTime(100);
    });

    // Change value again before debounce completes
    act(() => {
      result.current.setValue('ab');
    });

    // Only the second validation should occur
    act(() => {
      vi.advanceTimersByTime(300);
    });

    await waitFor(() => {
      expect(result.current.error).toBeTruthy();
    });
  });

  it('clears previous validation timeout on new change', () => {
    const clearTimeoutSpy = vi.spyOn(global, 'clearTimeout');
    const schema = z.string().min(3);
    const { result } = renderHook(() =>
      useFieldValidation(schema, '', { validateOnChange: true, debounceMs: 200 })
    );

    act(() => {
      result.current.setValue('first');
    });

    act(() => {
      result.current.setValue('second');
    });

    expect(clearTimeoutSpy).toHaveBeenCalled();
    clearTimeoutSpy.mockRestore();
  });

  it('handles validation errors correctly', async () => {
    const schema = z.number().positive('Must be positive');
    const { result } = renderHook(() =>
      useFieldValidation(schema, -5 as any) // Invalid number
    );

    await act(async () => {
      await result.current.validate();
    });

    expect(result.current.error).toBe('Must be positive');
    expect(result.current.isValid).toBe(false);
  });

  it('clears error when value becomes valid', async () => {
    const schema = z.string().min(3, 'Too short');
    const { result } = renderHook(() =>
      useFieldValidation(schema, '', { validateOnChange: true, debounceMs: 100 })
    );

    // Set invalid value
    act(() => {
      result.current.setValue('ab'); // Too short
    });

    act(() => {
      vi.advanceTimersByTime(150);
    });

    await waitFor(() => {
      expect(result.current.error).toBe('Too short');
    });

    // Set valid value
    act(() => {
      result.current.setValue('abc'); // Valid length
    });

    act(() => {
      vi.advanceTimersByTime(150);
    });

    await waitFor(() => {
      expect(result.current.error).toBe(null);
      expect(result.current.isValid).toBe(true);
    });
  });

  it('works with different schema types', async () => {
    // Test with number schema
    const numberSchema = z.number().min(0).max(100);
    const { result: numberResult } = renderHook(() =>
      useFieldValidation(numberSchema, 50)
    );

    expect(numberResult.current.value).toBe(50);

    // Test with object schema
    const objectSchema = z.object({
      name: z.string().min(1),
      age: z.number().min(0),
    });
    const { result: objectResult } = renderHook(() =>
      useFieldValidation(objectSchema, { name: 'John', age: 25 })
    );

    expect(objectResult.current.value).toEqual({ name: 'John', age: 25 });
  });

  it('handles custom debounce time', async () => {
    const schema = z.string().min(3);
    const { result } = renderHook(() =>
      useFieldValidation(schema, '', { validateOnChange: true, debounceMs: 500 })
    );

    act(() => {
      result.current.setValue('ab'); // Too short
    });

    // Should not validate before debounce time
    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(result.current.error).toBe(null);

    // Should validate after debounce time
    act(() => {
      vi.advanceTimersByTime(300);
    });

    await waitFor(() => {
      expect(result.current.error).toBeTruthy();
    });
  });

  it('handles non-ZodError exceptions', async () => {
    // Create a schema that throws a non-ZodError
    const schema = z.any().refine(() => {
      throw new Error('Custom error');
    });

    const { result } = renderHook(() =>
      useFieldValidation(schema, 'test')
    );

    await act(async () => {
      await result.current.validate();
    });

    expect(result.current.error).toBe('Validation error');
    expect(result.current.isValid).toBe(false);
  });

  it('maintains correct isValid state throughout lifecycle', async () => {
    const schema = z.string().min(3);
    const { result } = renderHook(() =>
      useFieldValidation(schema, 'valid')
    );

    // Initially valid
    expect(result.current.isValid).toBe(true);

    // Make invalid
    act(() => {
      result.current.setValue('ab');
    });

    act(() => {
      vi.advanceTimersByTime(400);
    });

    await waitFor(() => {
      expect(result.current.isValid).toBe(false);
    });

    // Make valid again
    act(() => {
      result.current.setValue('abc');
    });

    act(() => {
      vi.advanceTimersByTime(400);
    });

    await waitFor(() => {
      expect(result.current.isValid).toBe(true);
    });
  });
});