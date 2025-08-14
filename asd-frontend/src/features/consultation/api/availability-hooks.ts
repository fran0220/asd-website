import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type {
  Availability,
  CreateAvailabilityRequest,
  UpdateAvailabilityRequest,
  ListAvailabilityResponse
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

// =================== AVAILABILITY API HOOKS ===================

export const useListAvailability = (professionalId: string) => {
  return useQuery({
    queryKey: ['availability', professionalId],
    queryFn: async (): Promise<Availability[]> => {
      const response = await apiRequest(`${API_BASE}/${professionalId}/availability`);
      return response.availability;
    },
    staleTime: 2 * 60 * 1000, // 2 minutes (shorter for calendar data)
    gcTime: 5 * 60 * 1000, // 5 minutes
    enabled: !!professionalId,
  });
};

export const useCreateAvailability = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateAvailabilityRequest): Promise<Availability> => {
      const response = await apiRequest(`${API_BASE}/${data.professionalId}/availability`, {
        method: 'POST',
        body: JSON.stringify(data),
      });
      return response.availability;
    },
    onSuccess: (data, variables) => {
      // Update availability cache
      queryClient.invalidateQueries({ 
        queryKey: ['availability', variables.professionalId] 
      });
      
      // Update professional cache to include new availability
      queryClient.invalidateQueries({ 
        queryKey: ['professional', variables.professionalId] 
      });
    },
    onError: (error) => {
      console.error('Failed to create availability:', error);
    }
  });
};

export const useUpdateAvailability = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateAvailabilityRequest): Promise<Availability> => {
      const response = await apiRequest(`${API_BASE}/availability/${data.id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
      return response.availability;
    },
    onMutate: async (variables) => {
      // Cancel outgoing refetches for availability
      const professionalId = variables.professionalId || 'unknown';
      await queryClient.cancelQueries({ queryKey: ['availability', professionalId] });

      // Get previous data for rollback
      const previousAvailability = queryClient.getQueryData<Availability[]>(['availability', professionalId]);

      // Optimistically update the availability
      if (previousAvailability) {
        const updatedAvailability = previousAvailability.map(availability =>
          availability.id === variables.id
            ? { ...availability, ...variables }
            : availability
        );
        queryClient.setQueryData(['availability', professionalId], updatedAvailability);
      }

      return { previousAvailability, professionalId };
    },
    onError: (_error, _variables, context) => {
      // Rollback optimistic update
      if (context?.previousAvailability && context?.professionalId) {
        queryClient.setQueryData(['availability', context.professionalId], context.previousAvailability);
      }
    },
    onSuccess: (data, variables) => {
      // Update caches with server response
      const professionalId = variables.professionalId || 'unknown';
      queryClient.invalidateQueries({ 
        queryKey: ['availability', professionalId] 
      });
      queryClient.invalidateQueries({ 
        queryKey: ['professional', professionalId] 
      });
    }
  });
};

export const useDeleteAvailability = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { id: string; professionalId: string }): Promise<void> => {
      await apiRequest(`${API_BASE}/availability/${data.id}`, {
        method: 'DELETE',
      });
    },
    onMutate: async (variables) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['availability', variables.professionalId] });

      // Get previous data for rollback
      const previousAvailability = queryClient.getQueryData<Availability[]>(['availability', variables.professionalId]);

      // Optimistically remove the availability
      if (previousAvailability) {
        const updatedAvailability = previousAvailability.filter(availability => availability.id !== variables.id);
        queryClient.setQueryData(['availability', variables.professionalId], updatedAvailability);
      }

      return { previousAvailability };
    },
    onError: (_error, variables, context) => {
      // Rollback optimistic update
      if (context?.previousAvailability) {
        queryClient.setQueryData(['availability', variables.professionalId], context.previousAvailability);
      }
    },
    onSuccess: (_data, variables) => {
      // Invalidate related caches
      queryClient.invalidateQueries({ 
        queryKey: ['availability', variables.professionalId] 
      });
      queryClient.invalidateQueries({ 
        queryKey: ['professional', variables.professionalId] 
      });
    }
  });
};

// Helper hook for availability by day of week
export const useAvailabilityByDay = (professionalId: string) => {
  const { data: availability = [], ...rest } = useListAvailability(professionalId);
  
  const availabilityByDay = availability.reduce((acc, slot) => {
    if (!acc[slot.dayOfWeek]) {
      acc[slot.dayOfWeek] = [];
    }
    acc[slot.dayOfWeek].push(slot);
    return acc;
  }, {} as Record<number, Availability[]>);

  return {
    data: availabilityByDay,
    availability,
    ...rest
  };
};