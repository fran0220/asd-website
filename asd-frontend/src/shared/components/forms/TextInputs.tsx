/**
 * Text Input Components
 * Basic text and password input components
 */

import {
  Field,
  Input,
  Button,
  Icon,
  Text,
  Box,
} from "@chakra-ui/react";
import type { FC, ReactNode } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { useState } from "react";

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

// Text Input Component
interface TextInputProps extends BaseFieldProps {
  type?: 'text' | 'email' | 'tel' | 'url';
  value?: string;
  onChange?: (value: string) => void;
  maxLength?: number;
  leftAddon?: ReactNode;
  rightAddon?: ReactNode;
}

export const TextInput: FC<TextInputProps> = ({
  name,
  label,
  placeholder,
  helperText,
  isRequired = false,
  isDisabled = false,
  error,
  size = 'md',
  type = 'text',
  value,
  onChange,
  maxLength,
  leftAddon,
  rightAddon,
}) => {
  return (
    <Field.Root required={isRequired} invalid={!!error} disabled={isDisabled}>
      {label && <Field.Label>{label}</Field.Label>}
      <Field.Group>
        {leftAddon && <Field.Addon placement="start">{leftAddon}</Field.Addon>}
        <Input
          name={name}
          type={type}
          placeholder={placeholder}
          size={size}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          maxLength={maxLength}
        />
        {rightAddon && <Field.Addon placement="end">{rightAddon}</Field.Addon>}
      </Field.Group>
      {helperText && !error && <Field.HelperText>{helperText}</Field.HelperText>}
      {error && <Field.ErrorText>{error}</Field.ErrorText>}
    </Field.Root>
  );
};

// Password Input Component
interface PasswordInputProps extends BaseFieldProps {
  value?: string;
  onChange?: (value: string) => void;
  showStrengthIndicator?: boolean;
}

export const PasswordInput: FC<PasswordInputProps> = ({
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
  showStrengthIndicator = false,
}) => {
  const [isVisible, setIsVisible] = useState(false);

  const toggleVisibility = () => setIsVisible(!isVisible);

  const calculatePasswordStrength = (password: string): number => {
    if (!password) return 0;
    
    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (/[a-z]/.test(password)) strength += 25;
    if (/[A-Z]/.test(password)) strength += 25;
    if (/\d/.test(password)) strength += 15;
    if (/[^a-zA-Z\d]/.test(password)) strength += 10;
    
    return Math.min(100, strength);
  };

  const strength = value ? calculatePasswordStrength(value) : 0;
  const strengthColor = strength >= 75 ? 'green' : strength >= 50 ? 'yellow' : 'red';

  return (
    <Field.Root required={isRequired} invalid={!!error} disabled={isDisabled}>
      {label && <Field.Label>{label}</Field.Label>}
      <Field.Group>
        <Input
          name={name}
          type={isVisible ? 'text' : 'password'}
          placeholder={placeholder}
          size={size}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
        />
        <Field.Addon placement="end">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleVisibility}
            aria-label={isVisible ? 'Hide password' : 'Show password'}
          >
            <Icon>{isVisible ? <FiEyeOff /> : <FiEye />}</Icon>
          </Button>
        </Field.Addon>
      </Field.Group>
      {helperText && !error && <Field.HelperText>{helperText}</Field.HelperText>}
      {error && <Field.ErrorText>{error}</Field.ErrorText>}
      {showStrengthIndicator && value && (
        <Box mt={2}>
          <Box bg="gray.200" borderRadius="md" height="4px" overflow="hidden">
            <Box
              bg={strengthColor}
              height="100%"
              width={`${strength}%`}
              transition="all 0.2s"
            />
          </Box>
          <Text fontSize="sm" color="gray.600" mt={1}>
            Password strength: {strength >= 75 ? 'Strong' : strength >= 50 ? 'Medium' : 'Weak'}
          </Text>
        </Box>
      )}
    </Field.Root>
  );
};

// Form validation helper
export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: any) => string | null;
}

export const validateField = (value: any, rules: ValidationRule): string | null => {
  if (rules.required && (!value || value.toString().trim() === '')) {
    return 'This field is required';
  }

  if (value && rules.minLength && value.toString().length < rules.minLength) {
    return `Minimum length is ${rules.minLength} characters`;
  }

  if (value && rules.maxLength && value.toString().length > rules.maxLength) {
    return `Maximum length is ${rules.maxLength} characters`;
  }

  if (value && rules.pattern && !rules.pattern.test(value.toString())) {
    return 'Invalid format';
  }

  if (rules.custom) {
    return rules.custom(value);
  }

  return null;
};