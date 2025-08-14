import React from 'react';
import {
  Box,
  Field,
  Input,
  Stack,
  Heading,
  Text,
  NumberInput,
  HStack,
} from '@chakra-ui/react';
import { CreateProjectRequest } from '../../types';

interface ProjectConfigStepProps {
  formData: CreateProjectRequest;
  onChange: (data: Partial<CreateProjectRequest>) => void;
  errors: Record<string, string>;
}

export const ProjectConfigStep: React.FC<ProjectConfigStepProps> = ({
  formData,
  onChange,
  errors,
}) => {
  return (
    <Box>
      <Heading size="md" mb={4}>Project Configuration</Heading>
      <Text color="gray.600" mb={6}>
        Configure session details and project timeline.
      </Text>
      
      <Stack spacing={4}>
        <HStack spacing={4}>
          <Field label="Total Sessions" required invalid={!!errors.totalSessions}>
            <NumberInput
              value={formData.totalSessions || 0}
              onChange={(value) => onChange({ totalSessions: parseInt(value) || 0 })}
              min={1}
              max={100}
            />
            {errors.totalSessions && (
              <Text color="red.500" fontSize="sm">{errors.totalSessions}</Text>
            )}
          </Field>

          <Field label="Session Rate ($)" invalid={!!errors.sessionRate}>
            <NumberInput
              value={formData.sessionRate || 0}
              onChange={(value) => onChange({ sessionRate: parseFloat(value) || 0 })}
              min={0}
              precision={2}
            />
            {errors.sessionRate && (
              <Text color="red.500" fontSize="sm">{errors.sessionRate}</Text>
            )}
          </Field>
        </HStack>

        <HStack spacing={4}>
          <Field label="Start Date">
            <Input
              type="date"
              value={formData.startDate?.split('T')[0] || ''}
              onChange={(e) => onChange({ 
                startDate: e.target.value ? new Date(e.target.value).toISOString() : undefined 
              })}
            />
          </Field>

          <Field label="Expected End Date">
            <Input
              type="date"
              value={formData.expectedEndDate?.split('T')[0] || ''}
              onChange={(e) => onChange({ 
                expectedEndDate: e.target.value ? new Date(e.target.value).toISOString() : undefined 
              })}
            />
          </Field>
        </HStack>

        {formData.totalSessions && formData.sessionRate && (
          <Box p={4} bg="blue.50" borderRadius="md">
            <Text fontWeight="medium" color="blue.800">
              Total Project Budget: ${(formData.totalSessions * formData.sessionRate).toFixed(2)}
            </Text>
          </Box>
        )}
      </Stack>
    </Box>
  );
};