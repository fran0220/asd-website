import React from 'react';
import {
  Box,
  Card,
  Stack,
  Heading,
  Text,
  Badge,
  HStack,
} from '@chakra-ui/react';
import { CreateProjectRequest, ProjectTemplate } from '../../types';

interface ReviewStepProps {
  formData: CreateProjectRequest & { selectedTemplate?: string };
  selectedTemplate?: ProjectTemplate;
}

export const ReviewStep: React.FC<ReviewStepProps> = ({
  formData,
  selectedTemplate,
}) => {
  return (
    <Box>
      <Heading size="md" mb={4}>Review & Confirm</Heading>
      <Text color="gray.600" mb={6}>
        Please review your project details before creating.
      </Text>
      
      <Stack spacing={4}>
        <Card p={4}>
          <Text fontWeight="semibold" mb={2}>Project Information</Text>
          <Stack spacing={2}>
            <HStack justify="space-between">
              <Text color="gray.600">Title:</Text>
              <Text fontWeight="medium">{formData.title}</Text>
            </HStack>
            {formData.description && (
              <HStack justify="space-between" align="flex-start">
                <Text color="gray.600">Description:</Text>
                <Text fontWeight="medium" textAlign="right" maxW="60%">
                  {formData.description}
                </Text>
              </HStack>
            )}
          </Stack>
        </Card>

        {selectedTemplate && (
          <Card p={4}>
            <Text fontWeight="semibold" mb={2}>Template</Text>
            <Stack spacing={2}>
              <HStack justify="space-between">
                <Text color="gray.600">Template:</Text>
                <Text fontWeight="medium">{selectedTemplate.templateName}</Text>
              </HStack>
              <HStack justify="space-between">
                <Text color="gray.600">Category:</Text>
                <Badge colorScheme="blue">{selectedTemplate.templateCategory}</Badge>
              </HStack>
            </Stack>
          </Card>
        )}

        <Card p={4}>
          <Text fontWeight="semibold" mb={2}>Project Configuration</Text>
          <Stack spacing={2}>
            <HStack justify="space-between">
              <Text color="gray.600">Total Sessions:</Text>
              <Text fontWeight="medium">{formData.totalSessions}</Text>
            </HStack>
            {formData.sessionRate && (
              <HStack justify="space-between">
                <Text color="gray.600">Session Rate:</Text>
                <Text fontWeight="medium">${formData.sessionRate}</Text>
              </HStack>
            )}
            {formData.startDate && (
              <HStack justify="space-between">
                <Text color="gray.600">Start Date:</Text>
                <Text fontWeight="medium">
                  {new Date(formData.startDate).toLocaleDateString()}
                </Text>
              </HStack>
            )}
            {formData.expectedEndDate && (
              <HStack justify="space-between">
                <Text color="gray.600">Expected End Date:</Text>
                <Text fontWeight="medium">
                  {new Date(formData.expectedEndDate).toLocaleDateString()}
                </Text>
              </HStack>
            )}
            {formData.totalSessions && formData.sessionRate && (
              <HStack justify="space-between">
                <Text color="gray.600" fontWeight="semibold">Total Budget:</Text>
                <Text fontWeight="bold" color="green.600">
                  ${(formData.totalSessions * formData.sessionRate).toFixed(2)}
                </Text>
              </HStack>
            )}
          </Stack>
        </Card>
      </Stack>
    </Box>
  );
};