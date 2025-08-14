import React from 'react';
import {
  Box,
  Heading,
  Text,
  Stack,
  For,
} from '@chakra-ui/react';
import { Milestone, ProjectMilestoneStatus } from '../../types';
import { MilestoneCard } from './MilestoneCard';

interface MilestoneStatusSectionProps {
  title: string;
  milestones: Milestone[];
  onEdit: (milestone: Milestone) => void;
  onUpdateProgress: (milestoneId: string, progress: number) => void;
  emptyMessage: string;
}

export const MilestoneStatusSection: React.FC<MilestoneStatusSectionProps> = ({
  title,
  milestones,
  onEdit,
  onUpdateProgress,
  emptyMessage,
}) => {
  if (milestones.length === 0) {
    return (
      <Box>
        <Heading size="md" mb={4} color="gray.600">
          {title}
        </Heading>
        <Text color="gray.500" fontStyle="italic">
          {emptyMessage}
        </Text>
      </Box>
    );
  }

  return (
    <Box>
      <Heading size="md" mb={4} color="gray.700">
        {title} ({milestones.length})
      </Heading>
      <Stack spacing={3}>
        <For each={milestones}>
          {(milestone) => (
            <MilestoneCard
              key={milestone.id}
              milestone={milestone}
              onEdit={onEdit}
              onUpdateProgress={onUpdateProgress}
            />
          )}
        </For>
      </Stack>
    </Box>
  );
};