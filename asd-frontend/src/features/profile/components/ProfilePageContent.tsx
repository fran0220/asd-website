import { Alert, VStack, HStack } from "@chakra-ui/react";
import type { FC } from "react";
import type { UserProfile, ProfessionalInfo, ChildProfileInfo } from "../types";
import { ResponsiveStack } from "./ResponsiveProfileLayout";
import ProfileBasicInfo from "./ProfileBasicInfo";
import ProfessionalInfo from "./ProfessionalInfo";
import ChildProfileInfo from "./ChildProfileInfo";
import CertificationStatus from "./CertificationStatus";
import AppSettingsSection from "./AppSettingsSection";
import SignOutButton from "./SignOutButton";
import type { ProfilePageHandlers } from "./ProfilePageHandlers";
import AIMemoryManagement from "../../ai/components/AIMemoryManagement";

interface ProfilePageContentProps {
  displayProfile: UserProfile;
  professionalInfo: ProfessionalInfo | null;
  childProfiles: ChildProfileInfo[];
  certificationData: any;
  handlers: ProfilePageHandlers;
  isMobile: boolean;
  isLoading: {
    updateProfile: boolean;
    certification: boolean;
    resubmitCertification: boolean;
  };
  onCertificationUpload: () => void;
}

const ProfilePageContent: FC<ProfilePageContentProps> = ({
  displayProfile,
  professionalInfo,
  childProfiles,
  certificationData,
  handlers,
  isMobile,
  isLoading,
  onCertificationUpload
}) => {
  return (
    <ResponsiveStack direction="column" gap={isMobile ? "4" : "6"}>
      {/* Basic Information */}
      <ProfileBasicInfo
        profile={displayProfile}
        onEdit={handlers.handleEditBasicInfo}
        onChangePassword={handlers.handleChangePassword}
        onChangeEmail={handlers.handleChangeEmail}
        onAvatarClick={handlers.handleAvatarClick}
        isLoading={isLoading.updateProfile}
      />

      {/* Professional Information - Only show for professionals */}
      {displayProfile.role === "professional" && (
        <>
          <ProfessionalInfo
            professionalInfo={professionalInfo}
            onEdit={handlers.handleEditProfessional}
            onManageCertification={handlers.handleManageCertification}
            isLoading={false}
          />
          
          {/* Certification Status */}
          <CertificationStatus
            certification={certificationData || null}
            onUpload={onCertificationUpload}
            onResubmit={handlers.handleCertificationResubmit}
            isLoading={isLoading.certification || isLoading.resubmitCertification}
          />
        </>
      )}

      {/* Child Profiles - Only show for parents */}
      {displayProfile.role === "parent" && (
        <ChildProfileInfo
          childProfiles={childProfiles}
          onEdit={handlers.handleEditChild}
          onAdd={handlers.handleAddChild}
          isLoading={false}
        />
      )}

      {/* Role not determined - show placeholder */}
      {!displayProfile.role && (
        <Alert.Root status="info" rounded="md">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>完善资料</Alert.Title>
            <Alert.Description>
              请完成注册流程以查看完整的个人资料功能
            </Alert.Description>
          </Alert.Content>
        </Alert.Root>
      )}

      {/* AI Memory Management Section */}
      <AIMemoryManagement
        userId={displayProfile.id}
        onMemoryUpdate={(memory) => {
          console.log('Memory updated:', memory);
        }}
        onPrivacySettingsChange={(settings) => {
          console.log('Privacy settings changed:', settings);
        }}
      />

      {/* Application Settings Section */}
      <AppSettingsSection
        onNotificationSettings={handlers.handleOpenNotificationSettings}
        onSecuritySettings={handlers.handleOpenSecuritySettings}
      />

      {/* Sign Out Section */}
      <VStack gap="4" align="stretch" pt="4">
        <HStack justify="center">
          <SignOutButton
            variant="outline"
            size="md"
            onSignOutStart={() => console.log("Sign out started")}
            onSignOutComplete={() => console.log("Sign out completed")}
            onSignOutError={(error) => console.error("Sign out error:", error)}
          />
        </HStack>
      </VStack>
    </ResponsiveStack>
  );
};

export default ProfilePageContent;