/**
 * Special Input Components
 * Date, file upload, and other specialized inputs
 */

import {
  Field,
  Input,
  Button,
  VStack,
  Text,
  Box,
  Icon,
} from "@chakra-ui/react";
import type { FC } from "react";
import { FiCalendar, FiUpload } from "react-icons/fi";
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

// Date Input Component
interface DateInputProps extends BaseFieldProps {
  value?: string;
  onChange?: (value: string) => void;
  min?: string;
  max?: string;
}

export const DateInput: FC<DateInputProps> = ({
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
  min,
  max,
}) => {
  return (
    <Field.Root required={isRequired} invalid={!!error} disabled={isDisabled}>
      {label && <Field.Label>{label}</Field.Label>}
      <Field.Group>
        <Input
          name={name}
          type="date"
          placeholder={placeholder}
          size={size}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          min={min}
          max={max}
        />
        <Field.Addon placement="end">
          <Icon><FiCalendar /></Icon>
        </Field.Addon>
      </Field.Group>
      {helperText && !error && <Field.HelperText>{helperText}</Field.HelperText>}
      {error && <Field.ErrorText>{error}</Field.ErrorText>}
    </Field.Root>
  );
};

// File Upload Component
interface FileUploadProps extends BaseFieldProps {
  accept?: string;
  multiple?: boolean;
  maxSize?: number; // in MB
  onFileSelect?: (files: FileList | null) => void;
}

export const FileUpload: FC<FileUploadProps> = ({
  name,
  label,
  helperText,
  isRequired = false,
  isDisabled = false,
  error,
  accept,
  multiple = false,
  maxSize,
  onFileSelect,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    onFileSelect?.(e.dataTransfer.files);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFileSelect?.(e.target.files);
  };

  return (
    <Field.Root required={isRequired} invalid={!!error} disabled={isDisabled}>
      {label && <Field.Label>{label}</Field.Label>}
      <Box
        borderWidth="2px"
        borderStyle="dashed"
        borderColor={isDragOver ? "blue.300" : "gray.300"}
        borderRadius="md"
        p={6}
        textAlign="center"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        cursor={isDisabled ? 'not-allowed' : 'pointer'}
        opacity={isDisabled ? 0.5 : 1}
      >
        <VStack gap={3}>
          <Icon size="2xl" color="gray.400">
            <FiUpload />
          </Icon>
          <Text>Drop files here or click to select</Text>
          <input
            type="file"
            name={name}
            accept={accept}
            multiple={multiple}
            onChange={handleFileChange}
            disabled={isDisabled}
            style={{ display: 'none' }}
          />
          <Button variant="outline" size="sm" disabled={isDisabled}>
            Select Files
          </Button>
        </VStack>
      </Box>
      {helperText && !error && (
        <Field.HelperText>
          {helperText}
          {maxSize && ` Maximum size: ${maxSize}MB`}
        </Field.HelperText>
      )}
      {error && <Field.ErrorText>{error}</Field.ErrorText>}
    </Field.Root>
  );
};