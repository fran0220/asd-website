/**
 * Contract feature type definitions
 */

export interface Contract {
  id: string;
  projectId: string;
  organizationId: string;
  contractTemplateId: string;
  contractContent?: string;
  status: ContractStatus;
  totalAmount?: number;
  paymentTerms?: string;
  signedAt?: string;
  createdAt: string;
  updatedAt: string;
  signingUrl?: string;
  signatureStatus: SignatureStatus;
}

export interface ContractTemplate {
  id: string;
  templateName: string;
  serviceType: ServiceType;
  templateContent: string;
  customizableFields?: Record<string, any>;
  organizationId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ContractSignature {
  id: string;
  contractId: string;
  signerId: string;
  signerRole: SignerRole;
  signatureData: SignatureData;
  signedAt: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface SignatureStatus {
  clientSigned: boolean;
  professionalSigned: boolean;
  allPartiesSigned: boolean;
  signingProgress: number;
}

export interface SignatureData {
  timestamp: string;
  signatureType: 'digital' | 'electronic';
  signature?: string; // Base64 encoded signature image
  metadata?: Record<string, any>;
}

export interface CreateContractRequest {
  projectId: string;
  contractTemplate: string;
  totalAmount: number;
  customTerms?: {
    paymentSchedule?: PaymentSchedule;
    cancellationPolicy?: CancellationPolicy;
    sessionRescheduling?: ReschedulingPolicy;
    specialClauses?: string[];
  };
  paymentTerms?: string;
}

export interface SignContractRequest {
  signatureData: SignatureData;
  signerRole: SignerRole;
}

export type ContractStatus = 'DRAFT' | 'PENDING_SIGNATURES' | 'EXECUTED' | 'CANCELLED';
export type ServiceType = 'CONSULTATION' | 'PROJECT' | 'ASSESSMENT';
export type SignerRole = 'CLIENT' | 'PROFESSIONAL';
export type PaymentSchedule = 'UPFRONT' | 'MONTHLY' | 'PER_SESSION' | 'MILESTONE_BASED';
export type CancellationPolicy = '24_HOURS' | '48_HOURS' | '72_HOURS' | '1_WEEK';
export type ReschedulingPolicy = '24_HOURS' | '48_HOURS' | 'SAME_DAY_ALLOWED';

export interface ContractFormData {
  projectId: string;
  contractTemplate: string;
  totalAmount: number;
  paymentSchedule: PaymentSchedule;
  cancellationPolicy: CancellationPolicy;
  sessionRescheduling?: ReschedulingPolicy;
  specialClauses: string[];
  paymentTerms?: string;
}

export interface ContractCreationState {
  step: 'template' | 'customization' | 'review' | 'signing';
  selectedTemplate?: ContractTemplate;
  formData?: Partial<ContractFormData>;
  contract?: Contract;
  isLoading: boolean;
  error?: string;
}