import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Field,
  Input,
  Textarea,
  Select,
  Stack,
  HStack,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Alert,
  NumberInput,
} from '@chakra-ui/react';
import { Milestone, UpdateMilestoneRequest, ProjectMilestoneStatus } from '../../types';

interface EditMilestoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  milestone: Milestone;
  onUpdate: (milestoneId: string, data: UpdateMilestoneRequest) => Promise<void>;
  isLoading: boolean;
  error?: string;
}

export const EditMilestoneModal: React.FC<EditMilestoneModalProps> = ({
  isOpen,
  onClose,
  milestone,
  onUpdate,
  isLoading,
  error,
}) => {
  const [formData, setFormData] = useState<UpdateMilestoneRequest>({
    title: '',
    description: '',
    targetDate: '',
    status: 'PENDING',
    progressPercentage: 0,
    dependencies: [],
  });

  useEffect(() => {
    if (milestone) {
      setFormData({
        title: milestone.title,
        description: milestone.description || '',
        targetDate: milestone.targetDate.split('T')[0],
        status: milestone.status,
        progressPercentage: milestone.progressPercentage,
        dependencies: milestone.dependencies || [],
      });
    }
  }, [milestone]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await onUpdate(milestone.id, {
        ...formData,
        targetDate: new Date(formData.targetDate).toISOString(),
      });
      onClose();
    } catch (error) {
      console.error('Error updating milestone:', error);
    }
  };

  const handleInputChange = (field: keyof UpdateMilestoneRequest, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg">
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>Edit Milestone</ModalHeader>
        <ModalBody>
          <form onSubmit={handleSubmit}>
            <Stack spacing={4}>
              {error && (
                <Alert status="error">
                  {error}
                </Alert>
              )}

              <Field label="Title" required>
                <Input
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="Milestone title"
                />
              </Field>

              <Field label="Description">
                <Textarea
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Milestone description"
                  rows={3}
                />
              </Field>

              <HStack spacing={4}>
                <Field label="Target Date" required>
                  <Input
                    type="date"
                    value={formData.targetDate}
                    onChange={(e) => handleInputChange('targetDate', e.target.value)}
                  />
                </Field>

                <Field label="Status">
                  <Select
                    value={formData.status}
                    onChange={(e) => handleInputChange('status', e.target.value as ProjectMilestoneStatus)}
                  >
                    <option value="PENDING">Pending</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="COMPLETED">Completed</option>
                  </Select>
                </Field>
              </HStack>

              <Field label="Progress Percentage">
                <NumberInput
                  value={formData.progressPercentage}
                  onChange={(value) => handleInputChange('progressPercentage', parseInt(value) || 0)}
                  min={0}
                  max={100}
                />
              </Field>

              <Field label="Dependencies (comma-separated)">
                <Input
                  value={formData.dependencies?.join(', ') || ''}
                  onChange={(e) => {
                    const deps = e.target.value.split(',').map(d => d.trim()).filter(d => d);
                    handleInputChange('dependencies', deps);
                  }}
                  placeholder="Enter dependencies separated by commas"
                />
              </Field>
            </Stack>
          </form>
        </ModalBody>
        <ModalFooter>
          <HStack spacing={3}>
            <Button variant="outline" onClick={onClose} isDisabled={isLoading}>
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              isLoading={isLoading}
              loadingText="Updating..."
            >
              Update Milestone
            </Button>
          </HStack>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};