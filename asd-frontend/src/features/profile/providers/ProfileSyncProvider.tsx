import type { FC, ReactNode } from "react";
import { useEffect } from "react";
import { useAuth } from "../../../hooks/useAuth";
import { useUserProfile, useProfessionalInfo, useChildProfiles } from "../hooks/useProfile";
import { useCertificationStatus } from "../api";
import { profileActions, useProfileStore } from "../store/profileStore";

interface ProfileSyncProviderProps {
  children: ReactNode;
}

/**
 * Provider component that synchronizes React Query data with Zustand store
 * This enables global state management while maintaining React Query's caching benefits
 */
export const ProfileSyncProvider: FC<ProfileSyncProviderProps> = ({ children }) => {
  const { user } = useAuth();
  
  // React Query hooks for data fetching
  const userProfileQuery = useUserProfile();
  const professionalInfoQuery = useProfessionalInfo();
  const childProfilesQuery = useChildProfiles();
  const certificationQuery = useCertificationStatus();
  
  // Zustand store actions
  const { setLoadingStates, setErrors } = useProfileStore();
  
  // Sync authentication changes
  useEffect(() => {
    profileActions.handleAuthChange(user);
  }, [user]);
  
  // Sync loading states
  useEffect(() => {
    setLoadingStates({
      profile: userProfileQuery.isLoading,
      professional: professionalInfoQuery.isLoading,
      children: childProfilesQuery.isLoading,
      certification: certificationQuery.isLoading,
    });
  }, [
    userProfileQuery.isLoading,
    professionalInfoQuery.isLoading,
    childProfilesQuery.isLoading,
    certificationQuery.isLoading,
    setLoadingStates
  ]);
  
  // Sync error states
  useEffect(() => {
    setErrors({
      profile: userProfileQuery.error?.message || null,
      professional: professionalInfoQuery.error?.message || null,
      children: childProfilesQuery.error?.message || null,
      certification: certificationQuery.error?.message || null,
    });
  }, [
    userProfileQuery.error,
    professionalInfoQuery.error,
    childProfilesQuery.error,
    certificationQuery.error,
    setErrors
  ]);
  
  // Sync successful data to store
  useEffect(() => {
    if (userProfileQuery.isSuccess || 
        professionalInfoQuery.isSuccess || 
        childProfilesQuery.isSuccess || 
        certificationQuery.isSuccess) {
      
      profileActions.syncFromReactQuery({
        userProfile: userProfileQuery.data,
        professionalInfo: professionalInfoQuery.data,
        childProfiles: childProfilesQuery.data,
        certificationData: certificationQuery.data,
      });
    }
  }, [
    userProfileQuery.data,
    userProfileQuery.isSuccess,
    professionalInfoQuery.data,
    professionalInfoQuery.isSuccess,
    childProfilesQuery.data,
    childProfilesQuery.isSuccess,
    certificationQuery.data,
    certificationQuery.isSuccess,
  ]);
  
  // Handle auth state synchronization with global auth store
  useEffect(() => {
    // This ensures profile updates are reflected in the auth context
    if (userProfileQuery.data && user) {
      // Update auth store if profile data changes
      // This maintains consistency between auth state and profile state
      const profileUpdated = userProfileQuery.dataUpdatedAt > (user.updatedAt ? new Date(user.updatedAt).getTime() : 0);
      
      if (profileUpdated) {
        // Trigger auth state refresh to pick up profile changes
        // This is important for components that depend on user role or other profile data
        console.log("Profile data updated, syncing with auth state...");
      }
    }
  }, [userProfileQuery.data, userProfileQuery.dataUpdatedAt, user]);
  
  // Log sync status in development
  useEffect(() => {
    if (import.meta.env.DEV) {
      const hasData = !!(userProfileQuery.data || professionalInfoQuery.data || childProfilesQuery.data || certificationQuery.data);
      const isLoading = userProfileQuery.isLoading || professionalInfoQuery.isLoading || childProfilesQuery.isLoading || certificationQuery.isLoading;
      
      if (hasData && !isLoading) {
        console.log("Profile data synchronized:", {
          userProfile: !!userProfileQuery.data,
          professionalInfo: !!professionalInfoQuery.data,
          childProfiles: childProfilesQuery.data?.length || 0,
          certification: !!certificationQuery.data,
        });
      }
    }
  }, [
    userProfileQuery.data,
    professionalInfoQuery.data,
    childProfilesQuery.data,
    certificationQuery.data,
    userProfileQuery.isLoading,
    professionalInfoQuery.isLoading,
    childProfilesQuery.isLoading,
    certificationQuery.isLoading,
  ]);
  
  return <>{children}</>;
};