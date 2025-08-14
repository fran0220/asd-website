import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { UserProfile, ProfessionalInfo, ChildProfileInfo } from '../types';
import type { CertificationStatusData } from '../components/CertificationStatus';

interface ProfileState {
  // Profile Data
  userProfile: UserProfile | null;
  professionalInfo: ProfessionalInfo | null;
  childProfiles: ChildProfileInfo[];
  certificationData: CertificationStatusData | null;
  
  // Loading States
  isLoadingProfile: boolean;
  isLoadingProfessional: boolean;
  isLoadingChildren: boolean;
  isLoadingCertification: boolean;
  
  // Error States
  profileError: string | null;
  professionalError: string | null;
  childrenError: string | null;
  certificationError: string | null;
  
  // Sync Status
  lastSyncTime: number | null;
  isDirty: boolean; // Has unsaved changes
  
  // Actions
  setUserProfile: (profile: UserProfile | null) => void;
  setProfessionalInfo: (info: ProfessionalInfo | null) => void;
  setChildProfiles: (children: ChildProfileInfo[]) => void;
  setCertificationData: (data: CertificationStatusData | null) => void;
  
  setLoadingStates: (states: {
    profile?: boolean;
    professional?: boolean;
    children?: boolean;
    certification?: boolean;
  }) => void;
  
  setErrors: (errors: {
    profile?: string | null;
    professional?: string | null;
    children?: string | null;
    certification?: string | null;
  }) => void;
  
  markDirty: () => void;
  markClean: () => void;
  updateSyncTime: () => void;
  
  // Optimistic Updates
  optimisticUpdateProfile: (updates: Partial<UserProfile>) => void;
  optimisticUpdateProfessional: (updates: Partial<ProfessionalInfo>) => void;
  optimisticAddChild: (child: ChildProfileInfo) => void;
  optimisticUpdateChild: (childId: string, updates: Partial<ChildProfileInfo>) => void;
  optimisticRemoveChild: (childId: string) => void;
  
  // Rollback for failed operations
  rollbackProfile: (previousProfile: UserProfile) => void;
  rollbackProfessional: (previousInfo: ProfessionalInfo) => void;
  rollbackChildren: (previousChildren: ChildProfileInfo[]) => void;
  
  // Reset store
  reset: () => void;
}

const initialState = {
  userProfile: null,
  professionalInfo: null,
  childProfiles: [],
  certificationData: null,
  
  isLoadingProfile: false,
  isLoadingProfessional: false,
  isLoadingChildren: false,
  isLoadingCertification: false,
  
  profileError: null,
  professionalError: null,
  childrenError: null,
  certificationError: null,
  
  lastSyncTime: null,
  isDirty: false,
};

export const useProfileStore = create<ProfileState>()(
  devtools(
    (set, _get) => ({
      ...initialState,
      
      // Data Setters
      setUserProfile: (profile) => set(
        { userProfile: profile, profileError: null }, 
        false, 
        'setUserProfile'
      ),
      
      setProfessionalInfo: (info) => set(
        { professionalInfo: info, professionalError: null }, 
        false, 
        'setProfessionalInfo'
      ),
      
      setChildProfiles: (children) => set(
        { childProfiles: children, childrenError: null }, 
        false, 
        'setChildProfiles'
      ),
      
      setCertificationData: (data) => set(
        { certificationData: data, certificationError: null }, 
        false, 
        'setCertificationData'
      ),
      
      // Loading State Management
      setLoadingStates: (states) => set((state) => ({
        isLoadingProfile: states.profile !== undefined ? states.profile : state.isLoadingProfile,
        isLoadingProfessional: states.professional !== undefined ? states.professional : state.isLoadingProfessional,
        isLoadingChildren: states.children !== undefined ? states.children : state.isLoadingChildren,
        isLoadingCertification: states.certification !== undefined ? states.certification : state.isLoadingCertification,
      }), false, 'setLoadingStates'),
      
      // Error State Management
      setErrors: (errors) => set((state) => ({
        profileError: errors.profile !== undefined ? errors.profile : state.profileError,
        professionalError: errors.professional !== undefined ? errors.professional : state.professionalError,
        childrenError: errors.children !== undefined ? errors.children : state.childrenError,
        certificationError: errors.certification !== undefined ? errors.certification : state.certificationError,
      }), false, 'setErrors'),
      
      // Sync Status Management
      markDirty: () => set({ isDirty: true }, false, 'markDirty'),
      markClean: () => set({ isDirty: false }, false, 'markClean'),
      updateSyncTime: () => set({ lastSyncTime: Date.now() }, false, 'updateSyncTime'),
      
      // Optimistic Updates
      optimisticUpdateProfile: (updates) => set((state) => ({
        userProfile: state.userProfile ? { ...state.userProfile, ...updates } : null,
        isDirty: true,
      }), false, 'optimisticUpdateProfile'),
      
      optimisticUpdateProfessional: (updates) => set((state) => ({
        professionalInfo: state.professionalInfo ? { ...state.professionalInfo, ...updates } : null,
        isDirty: true,
      }), false, 'optimisticUpdateProfessional'),
      
      optimisticAddChild: (child) => set((state) => ({
        childProfiles: [...state.childProfiles, child],
        isDirty: true,
      }), false, 'optimisticAddChild'),
      
      optimisticUpdateChild: (childId, updates) => set((state) => ({
        childProfiles: state.childProfiles.map(child =>
          child.id === childId ? { ...child, ...updates } : child
        ),
        isDirty: true,
      }), false, 'optimisticUpdateChild'),
      
      optimisticRemoveChild: (childId) => set((state) => ({
        childProfiles: state.childProfiles.filter(child => child.id !== childId),
        isDirty: true,
      }), false, 'optimisticRemoveChild'),
      
      // Rollback Operations
      rollbackProfile: (previousProfile) => set(
        { userProfile: previousProfile }, 
        false, 
        'rollbackProfile'
      ),
      
      rollbackProfessional: (previousInfo) => set(
        { professionalInfo: previousInfo }, 
        false, 
        'rollbackProfessional'
      ),
      
      rollbackChildren: (previousChildren) => set(
        { childProfiles: previousChildren }, 
        false, 
        'rollbackChildren'
      ),
      
      // Reset Store
      reset: () => set(initialState, false, 'reset'),
    }),
    {
      name: 'profile-store',
      // Only enable devtools in development
      enabled: import.meta.env.DEV,
    }
  )
);

// Selectors for commonly used derived state
export const useProfileSelectors = () => {
  const store = useProfileStore();
  
  return {
    // Combined loading state
    isAnyLoading: store.isLoadingProfile || store.isLoadingProfessional || 
                 store.isLoadingChildren || store.isLoadingCertification,
    
    // Combined error state
    hasAnyError: !!(store.profileError || store.professionalError || 
                   store.childrenError || store.certificationError),
    
    // Get all errors as array
    allErrors: [store.profileError, store.professionalError, store.childrenError, store.certificationError]
      .filter(Boolean) as string[],
    
    // Profile completion status
    isProfileComplete: !!(store.userProfile?.name && store.userProfile?.email),
    
    // User role information
    userRole: store.userProfile?.role || null,
    
    // Professional status for certified professionals
    isProfessionalCertified: store.professionalInfo && 
                            store.certificationData?.overallStatus === 'approved',
    
    // Child count for parents
    childCount: store.childProfiles.length,
    
    // Sync status
    syncStatus: {
      isDirty: store.isDirty,
      lastSyncTime: store.lastSyncTime,
      timeSinceLastSync: store.lastSyncTime ? Date.now() - store.lastSyncTime : null,
    }
  };
};

// Action creators for complex operations
export const profileActions = {
  // Sync profile data from React Query to Zustand store
  syncFromReactQuery: (data: {
    userProfile?: UserProfile | null;
    professionalInfo?: ProfessionalInfo | null;
    childProfiles?: ChildProfileInfo[];
    certificationData?: CertificationStatusData | null;
  }) => {
    const { setUserProfile, setProfessionalInfo, setChildProfiles, setCertificationData, updateSyncTime } = useProfileStore.getState();
    
    if (data.userProfile !== undefined) setUserProfile(data.userProfile);
    if (data.professionalInfo !== undefined) setProfessionalInfo(data.professionalInfo);
    if (data.childProfiles !== undefined) setChildProfiles(data.childProfiles);
    if (data.certificationData !== undefined) setCertificationData(data.certificationData);
    
    updateSyncTime();
  },
  
  // Clear all profile data (on logout)
  clearAll: () => {
    useProfileStore.getState().reset();
  },
  
  // Handle authentication state changes
  handleAuthChange: (user: any) => {
    if (!user) {
      // User logged out, clear profile data
      profileActions.clearAll();
    }
    // If user logged in, data will be fetched by React Query hooks
  }
};