import React from 'react';
import {
  Box,
  Button,
  Card,
  Grid,
  Heading,
  HStack,
  Stack,
  Text,
  Badge,
  Progress,
  Spinner,
  Alert,
  For,
  SimpleGrid,
} from '@chakra-ui/react';
import { useMyProjects, useProjectProgress } from '../api/project-hooks';
import { Project, ProjectStatus } from '../types';

const statusColors: Record<ProjectStatus, string> = {
  PLANNING: 'blue',
  ACTIVE: 'green',
  COMPLETED: 'teal',
  PAUSED: 'orange',
};

const statusLabels: Record<ProjectStatus, string> = {
  PLANNING: 'Planning',
  ACTIVE: 'Active',
  COMPLETED: 'Completed',
  PAUSED: 'Paused',
};

interface ProjectCardProps {
  project: Project;
  onSelect: (project: Project) => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, onSelect }) => {
  const { data: progress, isLoading: progressLoading } = useProjectProgress(project.id);

  return (
    <Card.Root
      cursor="pointer"
      onClick={() => onSelect(project)}
      _hover={{ transform: 'translateY(-2px)', boxShadow: 'lg' }}
      transition="all 0.2s"
    >
      <Card.Header>
        <HStack justify="space-between">
          <Heading size="md" isTruncated>
            {project.title}
          </Heading>
          <Badge colorScheme={statusColors[project.status]}>
            {statusLabels[project.status]}
          </Badge>
        </HStack>
      </Card.Header>
      
      <Card.Body>
        <Stack gap="3">
          {project.description && (
            <Text color="gray.600" fontSize="sm" noOfLines={2}>
              {project.description}
            </Text>
          )}
          
          <Stack gap="2">
            <HStack justify="space-between" fontSize="sm">
              <Text color="gray.500">Sessions</Text>
              <Text fontWeight="medium">
                {project.completedSessions} / {project.totalSessions}
              </Text>
            </HStack>
            
            <Progress.Root value={(project.completedSessions / project.totalSessions) * 100}>
              <Progress.Track>
                <Progress.Range />
              </Progress.Track>
            </Progress.Root>
          </Stack>
          
          {progressLoading ? (
            <Spinner size="sm" />
          ) : progress && (
            <Stack gap="2">
              <HStack justify="space-between" fontSize="sm">
                <Text color="gray.500">Milestones</Text>
                <Text fontWeight="medium">
                  {progress.completedMilestones} / {progress.totalMilestones}
                </Text>
              </HStack>
              
              <Progress.Root value={progress.overallProgress} colorScheme="teal">
                <Progress.Track>
                  <Progress.Range />
                </Progress.Track>
              </Progress.Root>
            </Stack>
          )}
          
          <HStack justify="space-between" fontSize="sm" color="gray.500">
            <Text>Team: {project.members.length} members</Text>
            {project.startDate && (
              <Text>Started: {new Date(project.startDate).toLocaleDateString()}</Text>
            )}
          </HStack>
        </Stack>
      </Card.Body>
    </Card.Root>
  );
};

interface ProjectWorkspaceDashboardProps {
  onCreateProject: () => void;
  onSelectProject: (project: Project) => void;
}

export const ProjectWorkspaceDashboard: React.FC<ProjectWorkspaceDashboardProps> = ({
  onCreateProject,
  onSelectProject,
}) => {
  const { data: projects, isLoading, error } = useMyProjects();

  if (isLoading) {
    return (
      <Box textAlign="center" py="10">
        <Spinner size="lg" />
        <Text mt="4" color="gray.500">Loading projects...</Text>
      </Box>
    );
  }

  if (error) {
    return (
      <Alert.Root status="error">
        <Alert.Indicator />
        <Alert.Title>Error loading projects</Alert.Title>
        <Alert.Description>
          {error instanceof Error ? error.message : 'An unexpected error occurred'}
        </Alert.Description>
      </Alert.Root>
    );
  }

  if (!projects || projects.length === 0) {
    return (
      <Box textAlign="center" py="20">
        <Heading size="lg" mb="4" color="gray.600">
          No Projects Yet
        </Heading>
        <Text mb="6" color="gray.500" maxW="md" mx="auto">
          Start creating ASD intervention projects to collaborate with your team and track progress.
        </Text>
        <Button onClick={onCreateProject} colorScheme="blue" size="lg">
          Create Your First Project
        </Button>
      </Box>
    );
  }

  // Group projects by status
  const projectsByStatus = projects.reduce((acc, project) => {
    acc[project.status] = acc[project.status] || [];
    acc[project.status].push(project);
    return acc;
  }, {} as Record<ProjectStatus, Project[]>);

  const statusOrder: ProjectStatus[] = ['ACTIVE', 'PLANNING', 'PAUSED', 'COMPLETED'];

  return (
    <Box>
      <HStack justify="space-between" mb="8">
        <Box>
          <Heading size="xl">Project Workspace</Heading>
          <Text color="gray.600" mt="2">
            Manage your ASD intervention projects and track progress
          </Text>
        </Box>
        <Button onClick={onCreateProject} colorScheme="blue">
          New Project
        </Button>
      </HStack>

      {/* Project Statistics */}
      <SimpleGrid columns={{ base: 1, md: 4 }} gap="4" mb="8">
        <For each={statusOrder}>
          {(status) => {
            const count = projectsByStatus[status]?.length || 0;
            return (
              <Card.Root key={status}>
                <Card.Body textAlign="center">
                  <Text fontSize="2xl" fontWeight="bold" color={`${statusColors[status]}.500`}>
                    {count}
                  </Text>
                  <Text color="gray.600" fontSize="sm">
                    {statusLabels[status]} Projects
                  </Text>
                </Card.Body>
              </Card.Root>
            );
          }}
        </For>
      </SimpleGrid>

      {/* Projects by Status */}
      <For each={statusOrder}>
        {(status) => {
          const statusProjects = projectsByStatus[status];
          if (!statusProjects || statusProjects.length === 0) return null;

          return (
            <Box key={status} mb="8">
              <HStack mb="4">
                <Badge colorScheme={statusColors[status]} size="lg">
                  {statusLabels[status]}
                </Badge>
                <Text color="gray.500">({statusProjects.length})</Text>
              </HStack>
              
              <Grid
                templateColumns={{
                  base: '1fr',
                  md: 'repeat(2, 1fr)',
                  lg: 'repeat(3, 1fr)',
                }}
                gap="4"
              >
                <For each={statusProjects}>
                  {(project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      onSelect={onSelectProject}
                    />
                  )}
                </For>
              </Grid>
            </Box>
          );
        }}
      </For>
    </Box>
  );
};