import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useAuth } from "../../hooks/useAuth";
import { useUserProfile, useProfessionalInfo, useChildProfiles } from "../../features/profile/hooks/useProfile";
import { useProfileSelectors } from "../../features/profile/store/profileStore";
import { 
  useSuccessToasts, 
  useConfirmDialog, 
  useUnsavedChangesWarning,
  useResponsiveBreakpoints 
} from "../../features/profile/hooks/useUXEnhancements";
import ResponsiveProfileLayout from "../../features/profile/components/ResponsiveProfileLayout";
import { SuccessFeedback, ErrorFeedback, AutoSaveIndicator } from "../../features/profile/components/LoadingFeedback";
import { 
  useUpdateProfile, 
  useCreateChildProfile, 
  useUpdateChildProfile,
  useCertificationStatus,
  useUploadCertification,
  useResubmitCertification
} from "../../features/profile/api";
import type { UserProfile } from "../../features/profile/types";
import { useProfilePageState, useProfilePageHandlers } from "../../features/profile/components/ProfilePageHandlers";
import ProfilePageModals from "../../features/profile/components/ProfilePageModals";
import ProfilePageContent from "../../features/profile/components/ProfilePageContent";

type ProfilePageProps = HTMLChakraProps<"div">

const ProfilePage: FC<ProfilePageProps> = (props) => {
  const { ...rest } = props;
  const { user, isLoading: authLoading, error: authError } = useAuth();
  
  // React Query data fetching hooks
  const userProfileQuery = useUserProfile();
  const professionalInfoQuery = useProfessionalInfo();
  const childProfilesQuery = useChildProfiles();
  const { data: certificationData, isLoading: certificationLoading } = useCertificationStatus();
  
  // API mutation hooks
  const updateProfileMutation = useUpdateProfile();
  const createChildMutation = useCreateChildProfile();
  const updateChildMutation = useUpdateChildProfile();
  const uploadCertificationMutation = useUploadCertification();
  const resubmitCertificationMutation = useResubmitCertification();
  
  // Global state from Zustand store
  const profileSelectors = useProfileSelectors();
  
  // UX enhancement hooks
  const { showSuccess, showError } = useSuccessToasts();
  const confirmDialog = useConfirmDialog();
  const { isMobile } = useResponsiveBreakpoints();
  
  // Page state and handlers
  const state = useProfilePageState();
  
  // Extract data from queries with fallbacks
  const userProfile = userProfileQuery.data || null;
  const professionalInfo = professionalInfoQuery.data || null;
  const childProfiles = childProfilesQuery.data || [];
  
  // Combined loading state
  const isDataLoading = userProfileQuery.isLoading || 
                       professionalInfoQuery.isLoading || 
                       childProfilesQuery.isLoading ||
                       profileSelectors.isAnyLoading;
  
  // Event handlers
  const handlers = useProfilePageHandlers(
    state,
    childProfiles,
    {
      updateProfile: updateProfileMutation,
      createChild: createChildMutation,
      updateChild: updateChildMutation,
      uploadCertification: uploadCertificationMutation,
      resubmitCertification: resubmitCertificationMutation,
    },
    { showSuccess, showError }
  );
  
  // Warn user about unsaved changes
  useUnsavedChangesWarning(state.hasUnsavedChanges);

  // Error state - prioritize auth errors, then data errors
  const primaryError = authError || 
                      userProfileQuery.error ||
                      (profileSelectors.hasAnyError ? profileSelectors.allErrors[0] : null);
  
  // Early return if no user (handled by ResponsiveProfileLayout)
  if (!user) return null;

  // Fallback if userProfile is not loaded yet but user exists
  const displayProfile: UserProfile = userProfile || {
    ...user,
    role: undefined,
    phone: undefined, 
    address: undefined,
    bio: undefined,
  };


  return (
    <ResponsiveProfileLayout
      isLoading={authLoading || (isDataLoading && !userProfile)}
      error={primaryError?.toString() || null}
      title="个人资料"
      subtitle="管理您的个人信息、专业资质和儿童档案"
      showNetworkStatus={true}
      actions={
        <AutoSaveIndicator
          isSaving={updateProfileMutation.isPending}
          lastSaved={state.lastSaveTime}
          hasUnsavedChanges={state.hasUnsavedChanges}
        />
      }
      {...rest}
    >

        {/* Success/Error Feedback */}
        <SuccessFeedback 
          show={state.showSuccessMessage}
          message={state.feedbackMessage}
          onClose={() => state.setShowSuccessMessage(false)}
        />
        
        <ErrorFeedback
          show={state.showErrorMessage}
          message={state.feedbackMessage}
          onClose={() => state.setShowErrorMessage(false)}
          onRetry={() => {
            // Retry logic based on context
            state.setShowErrorMessage(false);
          }}
        />

        {/* Profile Content */}
        <ProfilePageContent
          displayProfile={displayProfile}
          professionalInfo={professionalInfo}
          childProfiles={childProfiles}
          certificationData={certificationData}
          handlers={handlers}
          isMobile={isMobile}
          isLoading={{
            updateProfile: updateProfileMutation.isPending,
            certification: certificationLoading,
            resubmitCertification: resubmitCertificationMutation.isPending,
          }}
          onCertificationUpload={() => state.setIsCertificationUploadOpen(true)}
        />

        {/* All Modals */}
        <ProfilePageModals
          state={state}
          handlers={handlers}
          displayProfile={displayProfile}
          certificationData={certificationData}
          confirmDialog={confirmDialog}
          mutations={{
            updateProfile: updateProfileMutation,
            createChild: createChildMutation,
            updateChild: updateChildMutation,
            uploadCertification: uploadCertificationMutation,
          }}
        />
      </ResponsiveProfileLayout>
  );
};

export default ProfilePage;