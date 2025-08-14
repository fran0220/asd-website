import { Dialog, Portal, HStack, Button, CloseButton } from "@chakra-ui/react";
import type { FC } from "react";
import type { UserProfile, ChildProfileInfo } from "../types";
import type { ProfilePageState, ProfilePageHandlers } from "./ProfilePageHandlers";
import EditProfileModal from "./EditProfileModal";
import EditChildModal from "./EditChildModal";
import ChangePasswordModal from "./ChangePasswordModal";
import ChangeEmailModal from "./ChangeEmailModal";
import AvatarUpload from "./AvatarUpload";
import CertificationUpload from "./CertificationUpload";
import ConfirmDialog from "./ConfirmDialog";
import SettingsModal from "./SettingsModal";

interface ProfilePageModalsProps {
  state: ProfilePageState;
  handlers: ProfilePageHandlers;
  displayProfile: UserProfile;
  certificationData: any;
  confirmDialog: any;
  mutations: {
    updateProfile: any;
    createChild: any;
    updateChild: any;
    uploadCertification: any;
  };
}

const ProfilePageModals: FC<ProfilePageModalsProps> = ({ 
  state, 
  handlers, 
  displayProfile, 
  certificationData, 
  confirmDialog,
  mutations 
}) => {
  return (
    <>
      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={state.isEditModalOpen}
        onClose={() => state.setIsEditModalOpen(false)}
        profile={displayProfile}
        onSubmit={handlers.handleProfileUpdate}
        isLoading={mutations.updateProfile.isPending}
      />

      {/* Edit Child Modal */}
      <EditChildModal
        isOpen={state.isChildModalOpen}
        onClose={() => {
          state.setIsChildModalOpen(false);
          state.setEditingChild(null);
        }}
        childProfile={state.editingChild}
        onSubmit={handlers.handleChildUpdate}
        isLoading={mutations.createChild.isPending || mutations.updateChild.isPending}
      />

      {/* Change Password Modal */}
      <ChangePasswordModal
        isOpen={state.isChangePasswordModalOpen}
        onClose={() => state.setIsChangePasswordModalOpen(false)}
      />

      {/* Change Email Modal */}
      <ChangeEmailModal
        isOpen={state.isChangeEmailModalOpen}
        onClose={() => state.setIsChangeEmailModalOpen(false)}
        currentEmail={displayProfile.email}
      />

      {/* Avatar Upload Modal */}
      {state.isAvatarUploadOpen && (
        <Dialog.Root open={state.isAvatarUploadOpen} onOpenChange={(details) => !details.open && state.setIsAvatarUploadOpen(false)}>
          <Portal>
            <Dialog.Backdrop />
            <Dialog.Positioner>
              <Dialog.Content maxW="md" mx="4">
                <Dialog.Header>
                  <Dialog.Title>更换头像</Dialog.Title>
                </Dialog.Header>
                
                <Dialog.Body>
                  <AvatarUpload
                    currentAvatar={displayProfile.image || undefined}
                    onAvatarChange={handlers.handleAvatarChange}
                  />
                </Dialog.Body>

                <Dialog.Footer>
                  <HStack gap="3" justify="end" w="full">
                    <Dialog.ActionTrigger asChild>
                      <Button variant="outline" onClick={() => state.setIsAvatarUploadOpen(false)}>
                        关闭
                      </Button>
                    </Dialog.ActionTrigger>
                  </HStack>
                </Dialog.Footer>

                <Dialog.CloseTrigger asChild>
                  <CloseButton size="sm" />
                </Dialog.CloseTrigger>
              </Dialog.Content>
            </Dialog.Positioner>
          </Portal>
        </Dialog.Root>
      )}

      {/* Certification Upload Modal */}
      <CertificationUpload
        isOpen={state.isCertificationUploadOpen}
        onClose={() => state.setIsCertificationUploadOpen(false)}
        onSubmit={handlers.handleCertificationUpload}
        existingDocuments={certificationData?.documents || []}
        isLoading={mutations.uploadCertification.isPending}
      />
      
      {/* Settings Modal */}
      <SettingsModal
        open={state.isSettingsModalOpen}
        onOpenChange={(open) => state.setIsSettingsModalOpen(open)}
        onPasswordChangeSuccess={() => {
          state.setIsSettingsModalOpen(false);
          console.log("Password changed successfully");
        }}
      />
      
      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onConfirm={confirmDialog.handleConfirm}
        onCancel={confirmDialog.handleCancel}
        title={confirmDialog.config?.title || "确认操作"}
        message={confirmDialog.config?.message || ""}
        confirmText={confirmDialog.config?.confirmText}
        cancelText={confirmDialog.config?.cancelText}
        variant={confirmDialog.config?.variant}
      />
    </>
  );
};

export default ProfilePageModals;