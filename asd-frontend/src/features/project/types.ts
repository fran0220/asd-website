// Project workspace types for frontend

export type ProjectStatus = 'PLANNING' | 'ACTIVE' | 'COMPLETED' | 'PAUSED';
export type ProjectMemberRole = 'LEAD' | 'SUPERVISOR' | 'THERAPIST' | 'OBSERVER' | 'CLIENT_FAMILY';
export type ProjectMemberStatus = 'INVITED' | 'ACTIVE' | 'INACTIVE' | 'REMOVED';
export type ProjectMilestoneStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'OVERDUE';
export type ProjectTemplateCategory = 'BEHAVIORAL_INTERVENTION' | 'SOCIAL_SKILLS' | 'COMMUNICATION' | 'ACADEMIC_SUPPORT';

export interface Project {
  id: string;
  organizationId: string;
  assessmentId?: string;
  title: string;
  description?: string;
  totalSessions: number;
  completedSessions: number;
  status: ProjectStatus;
  startDate?: string;
  expectedEndDate?: string;
  actualEndDate?: string;
  budget?: number;
  sessionRate?: number;
  createdAt: string;
  updatedAt: string;
  members: ProjectMember[];
  milestones: ProjectMilestone[];
  assessment?: {
    id: string;
    assessmentType: string;
    recommendations?: string;
  };
}

export interface ProjectMember {
  id: string;
  projectId: string;
  userId: string;
  role: ProjectMemberRole;
  invitedAt: string;
  joinedAt?: string;
  permissions?: Record<string, any>;
  status: ProjectMemberStatus;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

export interface ProjectMilestone {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  targetDate: string;
  actualDate?: string;
  status: ProjectMilestoneStatus;
  progressPercentage: number;
  dependencies?: string[];
}

export interface ProjectTemplate {
  id: string;
  templateName: string;
  templateCategory: ProjectTemplateCategory;
  defaultSessions: number;
  defaultDuration: number;
  milestoneTemplate: MilestoneTemplate[];
  sessionPlanTemplate: SessionPlanTemplate;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MilestoneTemplate {
  title: string;
  description?: string;
  targetWeek: number;
  dependencies?: string[];
}

export interface SessionPlanTemplate {
  sessionStructure: string[];
  assessmentPoints: string[];
  interventionStrategies: string[];
}

export interface CreateProjectRequest {
  organizationId: string;
  assessmentId?: string;
  title: string;
  description?: string;
  totalSessions?: number;
  sessionRate?: number;
  startDate?: string;
  expectedEndDate?: string;
}

export interface UpdateProjectRequest {
  title?: string;
  description?: string;
  totalSessions?: number;
  completedSessions?: number;
  status?: ProjectStatus;
  startDate?: string;
  expectedEndDate?: string;
  actualEndDate?: string;
  budget?: number;
  sessionRate?: number;
}

export interface InviteProjectMemberRequest {
  userId: string;
  role: ProjectMemberRole;
  permissions?: Record<string, any>;
}

export interface CreateMilestoneRequest {
  title: string;
  description?: string;
  targetDate: string;
  dependencies?: string[];
}

export interface UpdateMilestoneRequest {
  title?: string;
  description?: string;
  targetDate?: string;
  actualDate?: string;
  status?: ProjectMilestoneStatus;
  progressPercentage?: number;
  dependencies?: string[];
}

export interface ProjectProgress {
  overallProgress: number;
  completedMilestones: number;
  totalMilestones: number;
  milestones: ProjectMilestone[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}

export interface ApiError {
  success: false;
  message: string;
}