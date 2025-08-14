import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Project, 
  CreateProjectRequest, 
  UpdateProjectRequest,
  InviteProjectMemberRequest,
  ProjectMember,
  ProjectTemplate,
  ProjectTemplateCategory,
  ProjectProgress,
  ApiResponse,
  ProjectMemberStatus
} from '../types';

const API_BASE = '/api/v1/collaboration/projects';

// API functions
const projectApi = {
  // Projects
  getProjects: async (): Promise<ApiResponse<Project[]>> => {
    const response = await fetch(API_BASE);
    if (!response.ok) throw new Error('Failed to fetch projects');
    return response.json();
  },

  getProject: async (id: string): Promise<ApiResponse<Project>> => {
    const response = await fetch(`${API_BASE}/${id}`);
    if (!response.ok) throw new Error('Failed to fetch project');
    return response.json();
  },

  createProject: async (data: CreateProjectRequest): Promise<ApiResponse<Project>> => {
    const response = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to create project');
    return response.json();
  },

  updateProject: async ({ id, data }: { id: string; data: UpdateProjectRequest }): Promise<ApiResponse<Project>> => {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to update project');
    return response.json();
  },

  deleteProject: async (id: string): Promise<ApiResponse<void>> => {
    const response = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
    if (!response.ok) throw new Error('Failed to delete project');
    return response.json();
  },

  // Project Members
  getProjectMembers: async (projectId: string): Promise<ApiResponse<ProjectMember[]>> => {
    const response = await fetch(`${API_BASE}/${projectId}/members`);
    if (!response.ok) throw new Error('Failed to fetch project members');
    return response.json();
  },

  inviteProjectMember: async ({ projectId, data }: { projectId: string; data: InviteProjectMemberRequest }): Promise<ApiResponse<ProjectMember>> => {
    const response = await fetch(`${API_BASE}/${projectId}/members`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to invite project member');
    return response.json();
  },

  updateMemberStatus: async ({ projectId, userId, status }: { projectId: string; userId: string; status: ProjectMemberStatus }): Promise<ApiResponse<ProjectMember>> => {
    const response = await fetch(`${API_BASE}/${projectId}/members/${userId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (!response.ok) throw new Error('Failed to update member status');
    return response.json();
  },

  // Project Progress
  getProjectProgress: async (projectId: string): Promise<ApiResponse<ProjectProgress>> => {
    const response = await fetch(`${API_BASE}/${projectId}/progress`);
    if (!response.ok) throw new Error('Failed to fetch project progress');
    return response.json();
  },

  // Templates
  getProjectTemplates: async (category?: ProjectTemplateCategory): Promise<ApiResponse<ProjectTemplate[]>> => {
    const url = category ? `${API_BASE}/templates?category=${category}` : `${API_BASE}/templates`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch project templates');
    return response.json();
  },

  applyTemplate: async ({ projectId, templateId }: { projectId: string; templateId: string }): Promise<ApiResponse<any>> => {
    const response = await fetch(`${API_BASE}/${projectId}/apply-template`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ templateId }),
    });
    if (!response.ok) throw new Error('Failed to apply template');
    return response.json();
  },

  // User Projects
  getMyProjects: async (): Promise<ApiResponse<Project[]>> => {
    const response = await fetch(`${API_BASE}/my-projects`);
    if (!response.ok) throw new Error('Failed to fetch user projects');
    return response.json();
  },
};

// Query Keys
export const projectKeys = {
  all: ['projects'] as const,
  lists: () => [...projectKeys.all, 'list'] as const,
  list: (filters: Record<string, any>) => [...projectKeys.lists(), { filters }] as const,
  details: () => [...projectKeys.all, 'detail'] as const,
  detail: (id: string) => [...projectKeys.details(), id] as const,
  members: (projectId: string) => [...projectKeys.detail(projectId), 'members'] as const,
  progress: (projectId: string) => [...projectKeys.detail(projectId), 'progress'] as const,
  templates: () => ['project-templates'] as const,
  template: (category?: ProjectTemplateCategory) => [...projectKeys.templates(), { category }] as const,
  myProjects: () => [...projectKeys.all, 'my-projects'] as const,
};

// Query Hooks
export const useProjects = () => {
  return useQuery({
    queryKey: projectKeys.lists(),
    queryFn: projectApi.getProjects,
    select: (data) => data.data,
  });
};

export const useProject = (id: string) => {
  return useQuery({
    queryKey: projectKeys.detail(id),
    queryFn: () => projectApi.getProject(id),
    select: (data) => data.data,
    enabled: !!id,
  });
};

export const useProjectMembers = (projectId: string) => {
  return useQuery({
    queryKey: projectKeys.members(projectId),
    queryFn: () => projectApi.getProjectMembers(projectId),
    select: (data) => data.data,
    enabled: !!projectId,
  });
};

export const useProjectProgress = (projectId: string) => {
  return useQuery({
    queryKey: projectKeys.progress(projectId),
    queryFn: () => projectApi.getProjectProgress(projectId),
    select: (data) => data.data,
    enabled: !!projectId,
  });
};

export const useProjectTemplates = (category?: ProjectTemplateCategory) => {
  return useQuery({
    queryKey: projectKeys.template(category),
    queryFn: () => projectApi.getProjectTemplates(category),
    select: (data) => data.data,
  });
};

export const useMyProjects = () => {
  return useQuery({
    queryKey: projectKeys.myProjects(),
    queryFn: projectApi.getMyProjects,
    select: (data) => data.data,
  });
};

// Mutation Hooks
export const useCreateProject = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: projectApi.createProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
      queryClient.invalidateQueries({ queryKey: projectKeys.myProjects() });
    },
  });
};

export const useUpdateProject = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: projectApi.updateProject,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
      queryClient.invalidateQueries({ queryKey: projectKeys.myProjects() });
    },
  });
};

export const useDeleteProject = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: projectApi.deleteProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
      queryClient.invalidateQueries({ queryKey: projectKeys.myProjects() });
    },
  });
};

export const useInviteProjectMember = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: projectApi.inviteProjectMember,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.members(variables.projectId) });
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(variables.projectId) });
    },
  });
};

export const useUpdateMemberStatus = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: projectApi.updateMemberStatus,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.members(variables.projectId) });
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(variables.projectId) });
    },
  });
};

export const useApplyTemplate = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: projectApi.applyTemplate,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(variables.projectId) });
      queryClient.invalidateQueries({ queryKey: projectKeys.progress(variables.projectId) });
    },
  });
};