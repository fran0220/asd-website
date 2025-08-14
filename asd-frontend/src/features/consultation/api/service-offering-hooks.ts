import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type {
  ServiceOffering,
  CreateServiceOfferingRequest,
  UpdateServiceOfferingRequest,
  ListServiceOfferingsResponse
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

// =================== SERVICE OFFERING API HOOKS ===================

export const useListServiceOfferings = (professionalId: string) => {
  return useQuery({
    queryKey: ['serviceOfferings', professionalId],
    queryFn: async (): Promise<ServiceOffering[]> => {
      const response = await apiRequest(`${API_BASE}/${professionalId}/services`);
      return response.serviceOfferings;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    enabled: !!professionalId,
  });
};

export const useCreateServiceOffering = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateServiceOfferingRequest): Promise<ServiceOffering> => {
      const response = await apiRequest(`${API_BASE}/${data.professionalId}/services`, {
        method: 'POST',
        body: JSON.stringify(data),
      });
      return response.serviceOffering;
    },
    onSuccess: (data, variables) => {
      // Update service offerings cache
      queryClient.invalidateQueries({ 
        queryKey: ['serviceOfferings', variables.professionalId] 
      });
      
      // Update professional cache to include new service offering
      queryClient.invalidateQueries({ 
        queryKey: ['professional', variables.professionalId] 
      });
    },
    onError: (error) => {
      console.error('Failed to create service offering:', error);
    }
  });
};

export const useUpdateServiceOffering = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateServiceOfferingRequest): Promise<ServiceOffering> => {
      const response = await apiRequest(`${API_BASE}/services/${data.id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
      return response.serviceOffering;
    },
    onMutate: async (variables) => {
      // Cancel outgoing refetches for service offerings
      const professionalId = variables.professionalId || 'unknown';
      await queryClient.cancelQueries({ queryKey: ['serviceOfferings', professionalId] });

      // Get previous data for rollback
      const previousOfferings = queryClient.getQueryData<ServiceOffering[]>(['serviceOfferings', professionalId]);

      // Optimistically update the service offering
      if (previousOfferings) {
        const updatedOfferings = previousOfferings.map(offering =>
          offering.id === variables.id
            ? { ...offering, ...variables }
            : offering
        );
        queryClient.setQueryData(['serviceOfferings', professionalId], updatedOfferings);
      }

      return { previousOfferings, professionalId };
    },
    onError: (_error, _variables, context) => {
      // Rollback optimistic update
      if (context?.previousOfferings && context?.professionalId) {
        queryClient.setQueryData(['serviceOfferings', context.professionalId], context.previousOfferings);
      }
    },
    onSuccess: (data, variables) => {
      // Update caches with server response
      const professionalId = variables.professionalId || 'unknown';
      queryClient.invalidateQueries({ 
        queryKey: ['serviceOfferings', professionalId] 
      });
      queryClient.invalidateQueries({ 
        queryKey: ['professional', professionalId] 
      });
    }
  });
};

export const useDeleteServiceOffering = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { id: string; professionalId: string }): Promise<void> => {
      await apiRequest(`${API_BASE}/services/${data.id}`, {
        method: 'DELETE',
      });
    },
    onMutate: async (variables) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['serviceOfferings', variables.professionalId] });

      // Get previous data for rollback
      const previousOfferings = queryClient.getQueryData<ServiceOffering[]>(['serviceOfferings', variables.professionalId]);

      // Optimistically remove the service offering
      if (previousOfferings) {
        const updatedOfferings = previousOfferings.filter(offering => offering.id !== variables.id);
        queryClient.setQueryData(['serviceOfferings', variables.professionalId], updatedOfferings);
      }

      return { previousOfferings };
    },
    onError: (_error, variables, context) => {
      // Rollback optimistic update
      if (context?.previousOfferings) {
        queryClient.setQueryData(['serviceOfferings', variables.professionalId], context.previousOfferings);
      }
    },
    onSuccess: (_data, variables) => {
      // Invalidate related caches
      queryClient.invalidateQueries({ 
        queryKey: ['serviceOfferings', variables.professionalId] 
      });
      queryClient.invalidateQueries({ 
        queryKey: ['professional', variables.professionalId] 
      });
    }
  });
};