/**
 * React Query hooks for contract management API
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { contractApi } from './contract-api';
import type { 
  Contract, 
  ContractTemplate, 
  CreateContractRequest, 
  SignContractRequest 
} from '../types';

// Query Keys
export const contractKeys = {
  all: ['contracts'] as const,
  lists: () => [...contractKeys.all, 'list'] as const,
  list: (filters: Record<string, any>) => [...contractKeys.lists(), { filters }] as const,
  details: () => [...contractKeys.all, 'detail'] as const,
  detail: (id: string) => [...contractKeys.details(), id] as const,
  status: (id: string) => [...contractKeys.detail(id), 'status'] as const,
  templates: () => [...contractKeys.all, 'templates'] as const,
  templatesByType: (serviceType?: string) => [...contractKeys.templates(), { serviceType }] as const,
};

/**
 * Hook to fetch contracts by project
 */
export function useContractsByProject(projectId?: string) {
  return useQuery({
    queryKey: contractKeys.list({ projectId }),
    queryFn: () => projectId ? contractApi.getContractsByProject(projectId) : Promise.resolve([]),
    enabled: !!projectId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Hook to fetch contract by ID
 */
export function useContract(contractId?: string) {
  return useQuery({
    queryKey: contractKeys.detail(contractId || ''),
    queryFn: () => contractId ? contractApi.getContract(contractId) : Promise.resolve(null),
    enabled: !!contractId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

/**
 * Hook to fetch contract status
 */
export function useContractStatus(contractId?: string) {
  return useQuery({
    queryKey: contractKeys.status(contractId || ''),
    queryFn: () => contractId ? contractApi.getContractStatus(contractId) : Promise.resolve(null),
    enabled: !!contractId,
    refetchInterval: (data) => {
      // Poll if contract is pending signatures
      if (data?.status === 'PENDING_SIGNATURES') {
        return 30 * 1000; // 30 seconds
      }
      return false;
    },
  });
}

/**
 * Hook to fetch contract templates
 */
export function useContractTemplates(serviceType?: string) {
  return useQuery({
    queryKey: contractKeys.templatesByType(serviceType),
    queryFn: () => contractApi.getContractTemplates(serviceType),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

/**
 * Hook to create a contract
 */
export function useCreateContract() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateContractRequest) => contractApi.createContract(data),
    onSuccess: (newContract, variables) => {
      // Invalidate and refetch contracts list for the project
      queryClient.invalidateQueries({
        queryKey: contractKeys.list({ projectId: variables.projectId }),
      });

      // Set the new contract in cache
      queryClient.setQueryData(
        contractKeys.detail(newContract.id),
        newContract
      );
    },
    onError: (error) => {
      console.error('Failed to create contract:', error);
    },
  });
}

/**
 * Hook to sign a contract
 */
export function useSignContract() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ contractId, data }: { contractId: string; data: SignContractRequest }) =>
      contractApi.signContract(contractId, data),
    onSuccess: (updatedContract) => {
      // Update contract in cache
      queryClient.setQueryData(
        contractKeys.detail(updatedContract.id),
        updatedContract
      );

      // Update contract status
      queryClient.setQueryData(
        contractKeys.status(updatedContract.id),
        {
          id: updatedContract.id,
          status: updatedContract.status,
          signatureStatus: updatedContract.signatureStatus,
          signedAt: updatedContract.signedAt,
          signingUrl: updatedContract.status === 'PENDING_SIGNATURES' 
            ? `/api/v1/collaboration/contracts/${updatedContract.id}/sign`
            : undefined,
        }
      );

      // Invalidate contracts list to refresh signature status
      queryClient.invalidateQueries({
        queryKey: contractKeys.lists(),
      });
    },
    onError: (error) => {
      console.error('Failed to sign contract:', error);
    },
  });
}

/**
 * Hook to update contract status
 */
export function useUpdateContractStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ contractId, status }: { contractId: string; status: string }) =>
      contractApi.updateContractStatus(contractId, status),
    onSuccess: (updatedContract) => {
      // Update contract in cache
      queryClient.setQueryData(
        contractKeys.detail(updatedContract.id),
        updatedContract
      );

      // Invalidate related queries
      queryClient.invalidateQueries({
        queryKey: contractKeys.status(updatedContract.id),
      });
      queryClient.invalidateQueries({
        queryKey: contractKeys.lists(),
      });
    },
    onError: (error) => {
      console.error('Failed to update contract status:', error);
    },
  });
}