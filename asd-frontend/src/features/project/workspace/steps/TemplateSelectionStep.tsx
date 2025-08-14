import React from 'react';
import {
  Box,
  Card,
  Select,
  Stack,
  Heading,
  Text,
  Badge,
  For,
  Alert,
  Spinner,
} from '@chakra-ui/react';
import { ProjectTemplate, ProjectTemplateCategory } from '../../types';

interface TemplateSelectionStepProps {
  selectedCategory: ProjectTemplateCategory;
  onCategoryChange: (category: ProjectTemplateCategory) => void;
  selectedTemplate?: string;
  onTemplateSelect: (templateId: string) => void;
  templates: ProjectTemplate[];
  templatesLoading: boolean;
}

const templateCategories = [
  {
    value: 'BEHAVIORAL_INTERVENTION' as ProjectTemplateCategory,
    label: 'Behavioral Intervention',
    description: 'Programs focused on addressing challenging behaviors and building positive behavior patterns'
  },
  {
    value: 'SOCIAL_SKILLS' as ProjectTemplateCategory,
    label: 'Social Skills Development',
    description: 'Interventions targeting social interaction abilities and peer relationships'
  },
  {
    value: 'COMMUNICATION' as ProjectTemplateCategory,
    label: 'Communication Enhancement',
    description: 'Speech and language therapy programs for expressive and receptive communication'
  },
  {
    value: 'ACADEMIC_SUPPORT' as ProjectTemplateCategory,
    label: 'Academic Support',
    description: 'Educational interventions for learning and academic skill development'
  },
];

export const TemplateSelectionStep: React.FC<TemplateSelectionStepProps> = ({
  selectedCategory,
  onCategoryChange,
  selectedTemplate,
  onTemplateSelect,
  templates,
  templatesLoading,
}) => {
  return (
    <Box>
      <Heading size="md" mb={4}>Choose Project Template</Heading>
      <Text color="gray.600" mb={6}>
        Select a template that best matches your intervention type.
      </Text>
      
      <Stack spacing={6}>
        <Box>
          <Text fontWeight="medium" mb={3}>Intervention Category</Text>
          <Select
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value as ProjectTemplateCategory)}
          >
            <For each={templateCategories}>
              {(category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              )}
            </For>
          </Select>
        </Box>

        <Box>
          <Text fontWeight="medium" mb={3}>Available Templates</Text>
          {templatesLoading ? (
            <Box textAlign="center" py={8}>
              <Spinner size="lg" />
              <Text mt={2}>Loading templates...</Text>
            </Box>
          ) : templates.length === 0 ? (
            <Alert status="info">
              No templates available for this category.
            </Alert>
          ) : (
            <Stack spacing={3}>
              <For each={templates}>
                {(template) => (
                  <Card
                    key={template.id}
                    p={4}
                    cursor="pointer"
                    borderWidth={selectedTemplate === template.id ? 2 : 1}
                    borderColor={selectedTemplate === template.id ? 'blue.500' : 'gray.200'}
                    onClick={() => onTemplateSelect(template.id)}
                    _hover={{ borderColor: 'blue.300' }}
                  >
                    <Stack spacing={2}>
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Text fontWeight="semibold">{template.templateName}</Text>
                        <Badge colorScheme="blue">{template.defaultSessions} sessions</Badge>
                      </Box>
                      <Text fontSize="sm" color="gray.600">
                        Duration: {template.defaultDuration} weeks
                      </Text>
                    </Stack>
                  </Card>
                )}
              </For>
            </Stack>
          )}
        </Box>
      </Stack>
    </Box>
  );
};