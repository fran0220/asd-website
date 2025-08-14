// Re-export all mutations from modular files
export { 
  useUpdateProfile, 
  useCreateChildProfile 
} from './api/profile-mutations';

export { 
  useChangePassword, 
  useChangeEmail, 
  useUploadAvatar 
} from './api/auth-mutations';

export { 
  useCertificationStatus, 
  useUploadCertification, 
  useResubmitCertification 
} from './api/certification-mutations';

// Update child profile mutation
export { useUpdateChildProfile } from './api/child-mutations';