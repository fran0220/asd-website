/**
 * Textarea Input Component
 * Multi-line text input with character count
 */

import {
  Field,
  Textarea,
  Text,
} from "@chakra-ui/react";
import type { FC } from "react";

// Common form field props
interface BaseFieldProps {
  name: string;
  label?: string;
  placeholder?: string;
  helperText?: string;
  isRequired?: boolean;
  isDisabled?: boolean;
  error?: string;
  size?: 'sm' | 'md' | 'lg';
}

// Textarea Component
interface TextareaInputProps extends BaseFieldProps {
  value?: string;
  onChange?: (value: string) => void;
  rows?: number;
  maxLength?: number;
  resize?: 'none' | 'both' | 'horizontal' | 'vertical';
}

export const TextareaInput: FC<TextareaInputProps> = ({
  name,
  label,
  placeholder,
  helperText,
  isRequired = false,
  isDisabled = false,
  error,
  size = 'md',
  value,
  onChange,
  rows = 4,
  maxLength,
  resize = 'vertical',
}) => {
  return (
    <Field.Root required={isRequired} invalid={!!error} disabled={isDisabled}>
      {label && <Field.Label>{label}</Field.Label>}
      <Textarea
        name={name}
        placeholder={placeholder}
        size={size}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        rows={rows}
        maxLength={maxLength}
        resize={resize}
      />
      {maxLength && value && (
        <Text fontSize="xs" color="gray.500" textAlign="right">
          {value.length}/{maxLength}
        </Text>
      )}
      {helperText && !error && <Field.HelperText>{helperText}</Field.HelperText>}
      {error && <Field.ErrorText>{error}</Field.ErrorText>}
    </Field.Root>
  );
};