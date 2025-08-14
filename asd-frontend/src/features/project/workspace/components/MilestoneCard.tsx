import React from 'react';
import {
  Box,
  Button,
  Card,
  Stack,
  HStack,
  Text,
  Badge,
  Progress,
  IconButton,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
} from '@chakra-ui/react';
import { Milestone, ProjectMilestoneStatus } from '../../types';

interface MilestoneCardProps {
  milestone: Milestone;
  onEdit: (milestone: Milestone) => void;
  onUpdateProgress: (milestoneId: string, progress: number) => void;
}

const statusColors: Record<ProjectMilestoneStatus, string> = {
  PENDING: 'gray',
  IN_PROGRESS: 'blue',
  COMPLETED: 'green',
  OVERDUE: 'red',
};

const statusLabels: Record<ProjectMilestoneStatus, string> = {
  PENDING: 'Pending',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
  OVERDUE: 'Overdue',
};

export const MilestoneCard: React.FC<MilestoneCardProps> = ({ 
  milestone, 
  onEdit, 
  onUpdateProgress 
}) => {
  const isOverdue = milestone.status !== 'COMPLETED' && 
                   new Date(milestone.targetDate) < new Date();
  const actualStatus = isOverdue ? 'OVERDUE' : milestone.status;

  const handleProgressUpdate = (increment: number) => {
    const newProgress = Math.max(0, Math.min(100, milestone.progressPercentage + increment));
    onUpdateProgress(milestone.id, newProgress);
  };

  const getProgressColor = () => {
    if (milestone.progressPercentage === 100) return 'green';
    if (isOverdue) return 'red';
    if (milestone.progressPercentage > 0) return 'blue';
    return 'gray';
  };

  return (
    <Card p={4} borderLeft="4px solid" borderColor={`${statusColors[actualStatus]}.300`}>
      <Stack spacing={3}>
        <HStack justify="space-between" align="flex-start">
          <Box flex={1}>
            <HStack mb={2}>
              <Text fontWeight="semibold" fontSize="lg">
                {milestone.title}
              </Text>
              <Badge colorScheme={statusColors[actualStatus]}>
                {statusLabels[actualStatus]}
              </Badge>
            </HStack>
            
            {milestone.description && (
              <Text color="gray.600" fontSize="sm" mb={3}>
                {milestone.description}
              </Text>
            )}
            
            <HStack spacing={4} fontSize="sm" color="gray.600">
              <Text>
                Target: {new Date(milestone.targetDate).toLocaleDateString()}
              </Text>
              {milestone.actualDate && (
                <Text>
                  Completed: {new Date(milestone.actualDate).toLocaleDateString()}
                </Text>
              )}
            </HStack>
          </Box>
          
          <Menu>
            <MenuButton as={IconButton} icon="⋮" variant="ghost" size="sm" />
            <MenuList>
              <MenuItem onClick={() => onEdit(milestone)}>
                Edit Milestone
              </MenuItem>
              <MenuItem onClick={() => handleProgressUpdate(25)}>
                Add 25% Progress
              </MenuItem>
              <MenuItem onClick={() => handleProgressUpdate(-25)}>
                Remove 25% Progress
              </MenuItem>
              <MenuItem onClick={() => onUpdateProgress(milestone.id, 100)}>
                Mark Complete
              </MenuItem>
            </MenuList>
          </Menu>
        </HStack>

        <Box>
          <HStack justify="space-between" mb={2}>
            <Text fontSize="sm" fontWeight="medium">
              Progress: {milestone.progressPercentage}%
            </Text>
            <HStack spacing={2}>
              <Button
                size="xs"
                onClick={() => handleProgressUpdate(-10)}
                isDisabled={milestone.progressPercentage <= 0}
              >
                -10%
              </Button>
              <Button
                size="xs"
                onClick={() => handleProgressUpdate(10)}
                isDisabled={milestone.progressPercentage >= 100}
              >
                +10%
              </Button>
            </HStack>
          </HStack>
          
          <Progress
            value={milestone.progressPercentage}
            colorScheme={getProgressColor()}
            size="sm"
            borderRadius="md"
          />
        </Box>

        {milestone.dependencies && milestone.dependencies.length > 0 && (
          <Box>
            <Text fontSize="xs" color="gray.500" mb={1}>
              Dependencies:
            </Text>
            <HStack wrap="wrap" spacing={1}>
              {milestone.dependencies.map((dep, index) => (
                <Badge key={index} size="sm" variant="outline">
                  {dep}
                </Badge>
              ))}
            </HStack>
          </Box>
        )}
      </Stack>
    </Card>
  );
};