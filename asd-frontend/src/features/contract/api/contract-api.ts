/**
 * Contract API service for frontend
 */

import type { 
  Contract, 
  ContractTemplate, 
  CreateContractRequest, 
  SignContractRequest 
} from '../types';

const API_BASE = '/api/v1/collaboration';

class ContractApiService {
  /**
   * Create a new contract
   */
  async createContract(data: CreateContractRequest): Promise<Contract> {
    const response = await fetch(`${API_BASE}/contracts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create contract');
    }

    const result = await response.json();
    return result.data;
  }

  /**
   * Get contracts by project
   */
  async getContractsByProject(projectId: string): Promise<Contract[]> {
    const response = await fetch(`${API_BASE}/contracts?projectId=${projectId}`, {
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to fetch contracts');
    }

    const result = await response.json();
    return result.data;
  }

  /**
   * Get contract by ID
   */
  async getContract(contractId: string): Promise<Contract> {
    const response = await fetch(`${API_BASE}/contracts/${contractId}`, {
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to fetch contract');
    }

    const result = await response.json();
    return result.data;
  }

  /**
   * Get contract status
   */
  async getContractStatus(contractId: string): Promise<{
    id: string;
    status: string;
    signatureStatus: {
      clientSigned: boolean;
      professionalSigned: boolean;
      allPartiesSigned: boolean;
      signingProgress: number;
    };
    signedAt?: string;
    signingUrl?: string;
  }> {
    const response = await fetch(`${API_BASE}/contracts/${contractId}/status`, {
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to fetch contract status');
    }

    const result = await response.json();
    return result.data;
  }

  /**
   * Sign a contract
   */
  async signContract(contractId: string, data: SignContractRequest): Promise<Contract> {
    const response = await fetch(`${API_BASE}/contracts/${contractId}/sign`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to sign contract');
    }

    const result = await response.json();
    return result.data;
  }

  /**
   * Update contract status
   */
  async updateContractStatus(contractId: string, status: string): Promise<Contract> {
    const response = await fetch(`${API_BASE}/contracts/${contractId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({ status }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update contract status');
    }

    const result = await response.json();
    return result.data;
  }

  /**
   * Get contract templates
   */
  async getContractTemplates(serviceType?: string): Promise<ContractTemplate[]> {
    const url = serviceType 
      ? `${API_BASE}/contract-templates?serviceType=${serviceType}`
      : `${API_BASE}/contract-templates`;

    const response = await fetch(url, {
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to fetch contract templates');
    }

    const result = await response.json();
    return result.data;
  }
}

export const contractApi = new ContractApiService();