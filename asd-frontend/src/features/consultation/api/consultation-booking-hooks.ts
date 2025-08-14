/**
 * Consultation Booking API Hooks
 * React Query hooks for consultation booking operations
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  AvailabilityResponse,
  AvailabilityQuery,
  CreateConsultationRequest,
  ConfirmBookingRequest,
  CancelBookingRequest,
  ConsultationWithDetails,
  ConsultationQuery
} from '../types';

const API_BASE = '/api/v1/collaboration';

/**
 * Get professional availability
 */
export const useGetProfessionalAvailability = (
  professionalId: string,
  query: AvailabilityQuery,
  enabled = true
) => {
  return useQuery({
    queryKey: ['professional-availability', professionalId, query],
    queryFn: async (): Promise<AvailabilityResponse> => {
      const searchParams = new URLSearchParams({
        date: query.date,
        duration: query.duration.toString(),
        ...(query.consultationType && { consultationType: query.consultationType })
      });

      const response = await fetch(
        `${API_BASE}/professionals/${professionalId}/availability?${searchParams}`,
        {
          credentials: 'include'
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to fetch availability');
      }

      const data = await response.json();
      return data.data;
    },
    enabled: enabled && !!professionalId && !!query.date,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 2
  });
};

/**
 * Create consultation booking
 */
export const useCreateConsultation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateConsultationRequest): Promise<ConsultationWithDetails> => {
      const response = await fetch(`${API_BASE}/consultations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to create consultation');
      }

      const result = await response.json();
      return result.data;
    },
    onSuccess: () => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ['consultations'] });
      queryClient.invalidateQueries({ queryKey: ['professional-availability'] });
    }
  });
};

/**
 * Confirm consultation booking
 */
export const useConfirmConsultation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      consultationId, 
      data 
    }: { 
      consultationId: string; 
      data: ConfirmBookingRequest 
    }) => {
      const response = await fetch(`${API_BASE}/consultations/${consultationId}/confirm`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to confirm consultation');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['consultations'] });
    }
  });
};

/**
 * Cancel consultation booking
 */
export const useCancelConsultation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      consultationId, 
      data 
    }: { 
      consultationId: string; 
      data: CancelBookingRequest 
    }) => {
      const response = await fetch(`${API_BASE}/consultations/${consultationId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to cancel consultation');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['consultations'] });
      queryClient.invalidateQueries({ queryKey: ['professional-availability'] });
    }
  });
};

/**
 * Get consultations list
 */
export const useGetConsultations = (query: ConsultationQuery = {}, enabled = true) => {
  return useQuery({
    queryKey: ['consultations', query],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      
      if (query.status) searchParams.set('status', query.status);
      if (query.consultationType) searchParams.set('consultationType', query.consultationType);
      if (query.startDate) searchParams.set('startDate', query.startDate);
      if (query.endDate) searchParams.set('endDate', query.endDate);
      if (query.page) searchParams.set('page', query.page.toString());
      if (query.limit) searchParams.set('limit', query.limit.toString());

      const response = await fetch(
        `${API_BASE}/consultations${searchParams.toString() ? '?' + searchParams.toString() : ''}`,
        {
          credentials: 'include'
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to fetch consultations');
      }

      const data = await response.json();
      return data.data;
    },
    enabled,
    staleTime: 1000 * 60 * 2, // 2 minutes
    retry: 2
  });
};

/**
 * Get single consultation details
 */
export const useGetConsultation = (consultationId: string, enabled = true) => {
  return useQuery({
    queryKey: ['consultation', consultationId],
    queryFn: async (): Promise<ConsultationWithDetails> => {
      const response = await fetch(`${API_BASE}/consultations/${consultationId}`, {
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to fetch consultation');
      }

      const data = await response.json();
      return data.data;
    },
    enabled: enabled && !!consultationId,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 2
  });
};