import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type {
  Professional,
  ProfessionalWithDetails,
  CreateProfessionalRequest,
  UpdateProfessionalRequest,
  GetProfessionalResponse
} from '../types';

// Base API URL - matches backend route structure
const API_BASE = '/api/v1/collaboration/professionals';

// Custom fetch wrapper for API calls
const apiRequest = async (url: string, options?: RequestInit) => {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ 
      message: 'Network error occurred' 
    }));
    throw new Error(error.message || `API error: ${response.status}`);
  }

  return response.json();
};

// =================== PROFESSIONAL PROFILE API HOOKS ===================

export const useGetProfessional = (professionalId: string) => {
  return useQuery({
    queryKey: ['professional', professionalId],
    queryFn: async (): Promise<ProfessionalWithDetails> => {
      const response = await apiRequest(`${API_BASE}/${professionalId}`);
      return response.professional;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: (failureCount, error) => {
      if (failureCount < 2) {
        console.warn(`Professional fetch retry attempt ${failureCount + 1}:`, error);
        return true;
      }
      return false;
    },
    enabled: !!professionalId,
  });
};

export const useCreateProfessional = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateProfessionalRequest): Promise<Professional> => {
      const response = await apiRequest(API_BASE, {
        method: 'POST',
        body: JSON.stringify(data),
      });
      return response.professional;
    },
    onSuccess: (data) => {
      // Update query cache
      queryClient.setQueryData(['professional', data.id], data);
      queryClient.invalidateQueries({ queryKey: ['professionals'] });
    },
    onError: (error) => {
      console.error('Failed to create professional profile:', error);
    }
  });
};

export const useUpdateProfessional = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateProfessionalRequest): Promise<Professional> => {
      const response = await apiRequest(`${API_BASE}/${data.id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
      return response.professional;
    },
    onMutate: async (variables) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['professional', variables.id] });

      // Get previous data for rollback
      const previousProfessional = queryClient.getQueryData<ProfessionalWithDetails>(['professional', variables.id]);

      // Optimistically update
      if (previousProfessional) {
        const updatedProfessional = {
          ...previousProfessional,
          ...variables,
          updatedAt: new Date(),
        };
        queryClient.setQueryData(['professional', variables.id], updatedProfessional);
      }

      return { previousProfessional };
    },
    onError: (_error, variables, context) => {
      // Rollback optimistic update
      if (context?.previousProfessional) {
        queryClient.setQueryData(['professional', variables.id], context.previousProfessional);
      }
    },
    onSuccess: (data) => {
      // Update cache with server response
      queryClient.setQueryData(['professional', data.id], data);
      queryClient.invalidateQueries({ queryKey: ['professionals'] });
    }
  });
};

export const useGetCurrentUserProfessional = (organizationId?: string) => {
  return useQuery({
    queryKey: ['currentUserProfessional', organizationId],
    queryFn: async (): Promise<ProfessionalWithDetails | null> => {
      try {
        const response = await apiRequest(`${API_BASE}/current?organizationId=${organizationId}`);
        return response.professional;
      } catch (error: any) {
        // Return null if no professional profile exists for current user
        if (error.message?.includes('not found') || error.message?.includes('404')) {
          return null;
        }
        throw error;
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    enabled: !!organizationId,
  });
};

export const useListProfessionals = (organizationId?: string) => {
  return useQuery({
    queryKey: ['professionals', organizationId],
    queryFn: async (): Promise<Professional[]> => {
      const response = await apiRequest(`${API_BASE}?organizationId=${organizationId}`);
      return response.professionals;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    enabled: !!organizationId,
  });
};