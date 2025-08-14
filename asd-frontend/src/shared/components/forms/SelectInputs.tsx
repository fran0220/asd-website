/**
 * Select and Choice Input Components
 * Select, radio, and checkbox input components
 */

import {
  Field,
  Select,
  RadioGroup,
  Checkbox,
  HStack,
} from "@chakra-ui/react";
import type { FC, ReactNode } from "react";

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

// Select Component
interface SelectInputProps extends BaseFieldProps {
  value?: string;
  onChange?: (value: string) => void;
  options: { label: string; value: string }[];
  emptyOption?: string;
}

export const SelectInput: FC<SelectInputProps> = ({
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
  options,
  emptyOption,
}) => {
  return (
    <Field.Root required={isRequired} invalid={!!error} disabled={isDisabled}>
      {label && <Field.Label>{label}</Field.Label>}
      <Select.Root
        name={name}
        size={size}
        value={value ? [value] : []}
        onValueChange={(details) => onChange?.(details.value[0] || '')}
        disabled={isDisabled}
      >
        <Select.Trigger placeholder={placeholder}>
          <Select.ValueText />
        </Select.Trigger>
        <Select.Content>
          {emptyOption && (
            <Select.Item value="">
              <Select.ItemText>{emptyOption}</Select.ItemText>
            </Select.Item>
          )}
          {options.map((option) => (
            <Select.Item key={option.value} value={option.value}>
              <Select.ItemText>{option.label}</Select.ItemText>
            </Select.Item>
          ))}
        </Select.Content>
      </Select.Root>
      {helperText && !error && <Field.HelperText>{helperText}</Field.HelperText>}
      {error && <Field.ErrorText>{error}</Field.ErrorText>}
    </Field.Root>
  );
};

// Checkbox Component
interface CheckboxInputProps extends BaseFieldProps {
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  children?: ReactNode;
}

export const CheckboxInput: FC<CheckboxInputProps> = ({
  name,
  label,
  helperText,
  isRequired = false,
  isDisabled = false,
  error,
  checked,
  onChange,
  children,
}) => {
  return (
    <Field.Root required={isRequired} invalid={!!error} disabled={isDisabled}>
      <Checkbox
        name={name}
        checked={checked}
        onCheckedChange={(details) => onChange?.(details.checked === true)}
        disabled={isDisabled}
      >
        {label || children}
      </Checkbox>
      {helperText && !error && <Field.HelperText>{helperText}</Field.HelperText>}
      {error && <Field.ErrorText>{error}</Field.ErrorText>}
    </Field.Root>
  );
};

// Radio Group Component
interface RadioGroupInputProps extends BaseFieldProps {
  value?: string;
  onChange?: (value: string) => void;
  options: { label: string; value: string }[];
  orientation?: 'horizontal' | 'vertical';
}

export const RadioGroupInput: FC<RadioGroupInputProps> = ({
  name,
  label,
  helperText,
  isRequired = false,
  isDisabled = false,
  error,
  value,
  onChange,
  options,
  orientation = 'vertical',
}) => {
  return (
    <Field.Root required={isRequired} invalid={!!error} disabled={isDisabled}>
      {label && <Field.Label>{label}</Field.Label>}
      <RadioGroup.Root
        name={name}
        value={value}
        onValueChange={(details) => onChange?.(details.value)}
        disabled={isDisabled}
      >
        <HStack wrap={orientation === 'horizontal' ? 'wrap' : 'nowrap'}>
          {options.map((option) => (
            <RadioGroup.Item key={option.value} value={option.value}>
              <RadioGroup.ItemControl />
              <RadioGroup.ItemText>{option.label}</RadioGroup.ItemText>
            </RadioGroup.Item>
          ))}
        </HStack>
      </RadioGroup.Root>
      {helperText && !error && <Field.HelperText>{helperText}</Field.HelperText>}
      {error && <Field.ErrorText>{error}</Field.ErrorText>}
    </Field.Root>
  );
};