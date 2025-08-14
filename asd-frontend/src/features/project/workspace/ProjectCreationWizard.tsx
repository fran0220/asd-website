import React, { useState } from 'react';
import {
  Box,
  Button,
  Card,
  Stack,
  HStack,
  Heading,
  Steps,
  Alert,
} from '@chakra-ui/react';
import { useCreateProject, useApplyTemplate, useProjectTemplates } from '../api/project-hooks';
import { CreateProjectRequest, ProjectTemplateCategory } from '../types';
import { BasicInfoStep } from './steps/BasicInfoStep';
import { TemplateSelectionStep } from './steps/TemplateSelectionStep';
import { ProjectConfigStep } from './steps/ProjectConfigStep';
import { ReviewStep } from './steps/ReviewStep';

interface ProjectCreationWizardProps {
  onClose: () => void;
  onSuccess: (projectId: string) => void;
}

export const ProjectCreationWizard: React.FC<ProjectCreationWizardProps> = ({
  onClose,
  onSuccess,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<CreateProjectRequest & { selectedTemplate?: string }>({
    title: '',
    description: '',
    totalSessions: 24,
    sessionRate: 0,
    startDate: undefined,
    expectedEndDate: undefined,
  });
  const [selectedCategory, setSelectedCategory] = useState<ProjectTemplateCategory>('BEHAVIORAL_INTERVENTION');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: templates = [], isLoading: templatesLoading } = useProjectTemplates(selectedCategory);
  const createProjectMutation = useCreateProject();
  const applyTemplateMutation = useApplyTemplate();

  const steps = [
    'Basic Information',
    'Template Selection',
    'Configuration',
    'Review & Confirm'
  ];

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};
    
    switch (step) {
      case 0: // Basic Info
        if (!formData.title?.trim()) {
          newErrors.title = 'Project title is required';
        }
        break;
      case 2: // Configuration
        if (!formData.totalSessions || formData.totalSessions <= 0) {
          newErrors.totalSessions = 'Total sessions must be greater than 0';
        }
        break;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));
    }
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(prev - 1, 0));
    setErrors({});
  };

  const handleFormDataChange = (data: Partial<CreateProjectRequest>) => {
    setFormData(prev => ({ ...prev, ...data }));
    // Clear related errors
    const newErrors = { ...errors };
    Object.keys(data).forEach(key => {
      delete newErrors[key];
    });
    setErrors(newErrors);
  };

  const handleTemplateSelect = (templateId: string) => {
    setFormData(prev => ({ ...prev, selectedTemplate: templateId }));
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return;

    try {
      // Create the project
      const project = await createProjectMutation.mutateAsync(formData);
      
      // Apply template if selected
      if (formData.selectedTemplate) {
        await applyTemplateMutation.mutateAsync({
          projectId: project.id,
          templateId: formData.selectedTemplate,
        });
      }

      onSuccess(project.id);
    } catch (error) {
      console.error('Error creating project:', error);
    }
  };

  const isLoading = createProjectMutation.isPending || applyTemplateMutation.isPending;
  const selectedTemplate = templates.find(t => t.id === formData.selectedTemplate);

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <BasicInfoStep
            formData={formData}
            onChange={handleFormDataChange}
            errors={errors}
          />
        );
      case 1:
        return (
          <TemplateSelectionStep
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            selectedTemplate={formData.selectedTemplate}
            onTemplateSelect={handleTemplateSelect}
            templates={templates}
            templatesLoading={templatesLoading}
          />
        );
      case 2:
        return (
          <ProjectConfigStep
            formData={formData}
            onChange={handleFormDataChange}
            errors={errors}
          />
        );
      case 3:
        return (
          <ReviewStep
            formData={formData}
            selectedTemplate={selectedTemplate}
          />
        );
      default:
        return null;
    }
  };

  return (
    <Card maxW="4xl" mx="auto" p={6}>
      <Stack spacing={6}>
        <Box>
          <Heading size="lg" mb={2}>Create New Project</Heading>
          <Steps.Root index={currentStep} size="sm">
            <Steps.List>
              {steps.map((step, index) => (
                <Steps.Item key={index} index={index}>
                  <Steps.Trigger>{step}</Steps.Trigger>
                </Steps.Item>
              ))}
            </Steps.List>
          </Steps.Root>
        </Box>

        {(createProjectMutation.isError || applyTemplateMutation.isError) && (
          <Alert status="error">
            {createProjectMutation.error?.message || applyTemplateMutation.error?.message}
          </Alert>
        )}

        <Box minH="400px">
          {renderStepContent()}
        </Box>

        <HStack justify="space-between">
          <Button
            variant="outline"
            onClick={currentStep === 0 ? onClose : handleBack}
            isDisabled={isLoading}
          >
            {currentStep === 0 ? 'Cancel' : 'Back'}
          </Button>

          <Button
            onClick={currentStep === steps.length - 1 ? handleSubmit : handleNext}
            isLoading={isLoading}
            loadingText={currentStep === steps.length - 1 ? 'Creating...' : undefined}
          >
            {currentStep === steps.length - 1 ? 'Create Project' : 'Next'}
          </Button>
        </HStack>
      </Stack>
    </Card>
  );
};