import React, { useState } from 'react';
import {
  Box,
  Button,
  Card,
  Stack,
  HStack,
  Heading,
  Text,
  Progress,
  Alert,
  Spinner,
  For,
} from '@chakra-ui/react';
import { useMilestones, useUpdateMilestone, useUpdateMilestoneProgress } from '../api/milestone-hooks';
import { Milestone, UpdateMilestoneRequest, ProjectMilestoneStatus } from '../types';
import { MilestoneStatusSection } from './components/MilestoneStatusSection';
import { EditMilestoneModal } from './components/EditMilestoneModal';

interface ProjectMilestoneTrackerProps {
  projectId: string;
}

export const ProjectMilestoneTracker: React.FC<ProjectMilestoneTrackerProps> = ({ projectId }) => {
  const [editingMilestone, setEditingMilestone] = useState<Milestone | null>(null);
  const { data: milestones, isLoading, error } = useMilestones(projectId);
  const updateProgressMutation = useUpdateMilestoneProgress();
  const updateMilestoneMutation = useUpdateMilestone();

  const handleUpdateProgress = async (milestoneId: string, progress: number) => {
    try {
      await updateProgressMutation.mutateAsync({
        projectId,
        milestoneId,
        progressPercentage: progress,
      });
    } catch (error) {
      console.error('Error updating milestone progress:', error);
    }
  };

  const handleUpdateMilestone = async (milestoneId: string, data: UpdateMilestoneRequest) => {
    try {
      await updateMilestoneMutation.mutateAsync({
        projectId,
        milestoneId,
        data,
      });
    } catch (error) {
      console.error('Error updating milestone:', error);
    }
  };

  const handleEditMilestone = (milestone: Milestone) => {
    setEditingMilestone(milestone);
  };

  if (isLoading) {
    return (
      <Card p={6}>
        <Box textAlign="center">
          <Spinner size="lg" />
          <Text mt={2}>Loading milestones...</Text>
        </Box>
      </Card>
    );
  }

  if (error) {
    return (
      <Card p={6}>
        <Alert status="error">
          Error loading milestones: {error.message}
        </Alert>
      </Card>
    );
  }

  if (!milestones || milestones.length === 0) {
    return (
      <Card p={6}>
        <Box textAlign="center">
          <Heading size="md" mb={2}>No Milestones Yet</Heading>
          <Text color="gray.600" mb={4}>
            Create your first milestone to start tracking project progress.
          </Text>
          <Button>Create Milestone</Button>
        </Box>
      </Card>
    );
  }

  // Calculate overall progress
  const totalMilestones = milestones.length;
  const completedMilestones = milestones.filter(m => m.status === 'COMPLETED').length;
  const overallProgress = Math.round((completedMilestones / totalMilestones) * 100);

  // Group milestones by status
  const statusOrder: ProjectMilestoneStatus[] = ['IN_PROGRESS', 'PENDING', 'OVERDUE', 'COMPLETED'];
  const groupedMilestones = statusOrder.reduce((groups, status) => {
    groups[status] = milestones.filter(milestone => {
      if (status === 'OVERDUE') {
        return milestone.status !== 'COMPLETED' && 
               new Date(milestone.targetDate) < new Date();
      }
      return milestone.status === status;
    });
    return groups;
  }, {} as Record<ProjectMilestoneStatus, Milestone[]>);

  const statusSections = [
    {
      status: 'IN_PROGRESS' as ProjectMilestoneStatus,
      title: 'In Progress',
      emptyMessage: 'No milestones currently in progress'
    },
    {
      status: 'PENDING' as ProjectMilestoneStatus,
      title: 'Pending',
      emptyMessage: 'No pending milestones'
    },
    {
      status: 'OVERDUE' as ProjectMilestoneStatus,
      title: 'Overdue',
      emptyMessage: 'No overdue milestones'
    },
    {
      status: 'COMPLETED' as ProjectMilestoneStatus,
      title: 'Completed',
      emptyMessage: 'No completed milestones yet'
    }
  ];

  return (
    <>
      <Card p={6}>
        <Stack spacing={6}>
          {/* Project Progress Summary */}
          <Box>
            <HStack justify="space-between" mb={3}>
              <Heading size="lg">Project Milestones</Heading>
              <Text fontSize="lg" fontWeight="semibold">
                {completedMilestones} of {totalMilestones} completed
              </Text>
            </HStack>
            <Progress 
              value={overallProgress} 
              colorScheme={overallProgress === 100 ? 'green' : 'blue'}
              size="lg"
              borderRadius="md"
            />
            <Text mt={2} fontSize="sm" color="gray.600">
              Overall Progress: {overallProgress}%
            </Text>
          </Box>

          {/* Milestone Sections */}
          <Stack spacing={8}>
            <For each={statusSections}>
              {(section) => (
                <MilestoneStatusSection
                  key={section.status}
                  title={section.title}
                  milestones={groupedMilestones[section.status]}
                  onEdit={handleEditMilestone}
                  onUpdateProgress={handleUpdateProgress}
                  emptyMessage={section.emptyMessage}
                />
              )}
            </For>
          </Stack>
        </Stack>
      </Card>

      {/* Edit Milestone Modal */}
      {editingMilestone && (
        <EditMilestoneModal
          isOpen={!!editingMilestone}
          onClose={() => setEditingMilestone(null)}
          milestone={editingMilestone}
          onUpdate={handleUpdateMilestone}
          isLoading={updateMilestoneMutation.isPending}
          error={updateMilestoneMutation.error?.message}
        />
      )}
    </>
  );
};