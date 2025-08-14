import React from 'react';
import {
  Box,
  Field,
  Input,
  Textarea,
  Stack,
  Heading,
  Text,
} from '@chakra-ui/react';
import { CreateProjectRequest } from '../../types';

interface BasicInfoStepProps {
  formData: CreateProjectRequest;
  onChange: (data: Partial<CreateProjectRequest>) => void;
  errors: Record<string, string>;
}

export const BasicInfoStep: React.FC<BasicInfoStepProps> = ({
  formData,
  onChange,
  errors,
}) => {
  return (
    <Box>
      <Heading size="md" mb={4}>Project Information</Heading>
      <Text color="gray.600" mb={6}>
        Provide basic information about your project workspace.
      </Text>
      
      <Stack spacing={4}>
        <Field label="Project Title" required invalid={!!errors.title}>
          <Input
            value={formData.title || ''}
            onChange={(e) => onChange({ title: e.target.value })}
            placeholder="Enter project title"
          />
          {errors.title && <Text color="red.500" fontSize="sm">{errors.title}</Text>}
        </Field>

        <Field label="Description">
          <Textarea
            value={formData.description || ''}
            onChange={(e) => onChange({ description: e.target.value })}
            placeholder="Describe the project goals and scope"
            rows={4}
          />
        </Field>
      </Stack>
    </Box>
  );
};