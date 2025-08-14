import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  ProjectMilestone, 
  CreateMilestoneRequest, 
  UpdateMilestoneRequest,
  ApiResponse
} from '../types';
import { projectKeys } from './project-hooks';

const API_BASE = '/api/v1/collaboration/projects';

// API functions
const milestoneApi = {
  getMilestones: async (projectId: string): Promise<ApiResponse<ProjectMilestone[]>> => {
    const response = await fetch(`${API_BASE}/${projectId}/milestones`);
    if (!response.ok) throw new Error('Failed to fetch milestones');
    return response.json();
  },

  createMilestone: async ({ projectId, data }: { projectId: string; data: CreateMilestoneRequest }): Promise<ApiResponse<ProjectMilestone>> => {
    const response = await fetch(`${API_BASE}/${projectId}/milestones`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to create milestone');
    return response.json();
  },

  updateMilestone: async ({ projectId, milestoneId, data }: { projectId: string; milestoneId: string; data: UpdateMilestoneRequest }): Promise<ApiResponse<ProjectMilestone>> => {
    const response = await fetch(`${API_BASE}/${projectId}/milestones/${milestoneId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to update milestone');
    return response.json();
  },

  deleteMilestone: async ({ projectId, milestoneId }: { projectId: string; milestoneId: string }): Promise<ApiResponse<void>> => {
    const response = await fetch(`${API_BASE}/${projectId}/milestones/${milestoneId}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete milestone');
    return response.json();
  },

  updateProgress: async ({ projectId, milestoneId, progressPercentage }: { projectId: string; milestoneId: string; progressPercentage: number }): Promise<ApiResponse<ProjectMilestone>> => {
    const response = await fetch(`${API_BASE}/${projectId}/milestones/${milestoneId}/progress`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ progressPercentage }),
    });
    if (!response.ok) throw new Error('Failed to update milestone progress');
    return response.json();
  },
};

// Query Keys
export const milestoneKeys = {
  all: ['milestones'] as const,
  project: (projectId: string) => [...milestoneKeys.all, 'project', projectId] as const,
};

// Query Hooks
export const useMilestones = (projectId: string) => {
  return useQuery({
    queryKey: milestoneKeys.project(projectId),
    queryFn: () => milestoneApi.getMilestones(projectId),
    select: (data) => data.data,
    enabled: !!projectId,
  });
};

// Mutation Hooks
export const useCreateMilestone = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: milestoneApi.createMilestone,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: milestoneKeys.project(variables.projectId) });
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(variables.projectId) });
      queryClient.invalidateQueries({ queryKey: projectKeys.progress(variables.projectId) });
    },
  });
};

export const useUpdateMilestone = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: milestoneApi.updateMilestone,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: milestoneKeys.project(variables.projectId) });
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(variables.projectId) });
      queryClient.invalidateQueries({ queryKey: projectKeys.progress(variables.projectId) });
    },
  });
};

export const useDeleteMilestone = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: milestoneApi.deleteMilestone,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: milestoneKeys.project(variables.projectId) });
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(variables.projectId) });
      queryClient.invalidateQueries({ queryKey: projectKeys.progress(variables.projectId) });
    },
  });
};

export const useUpdateMilestoneProgress = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: milestoneApi.updateProgress,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: milestoneKeys.project(variables.projectId) });
      queryClient.invalidateQueries({ queryKey: projectKeys.progress(variables.projectId) });
    },
  });
};