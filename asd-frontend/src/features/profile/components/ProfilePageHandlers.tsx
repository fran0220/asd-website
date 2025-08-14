import { useState } from "react";
import type { UserProfile, ChildProfileInfo, ProfileFormData } from "../types";

export interface ProfilePageState {
  hasUnsavedChanges: boolean;
  setHasUnsavedChanges: (value: boolean) => void;
  lastSaveTime: Date | null;
  setLastSaveTime: (value: Date | null) => void;
  showSuccessMessage: boolean;
  setShowSuccessMessage: (value: boolean) => void;
  showErrorMessage: boolean;
  setShowErrorMessage: (value: boolean) => void;
  feedbackMessage: string;
  isEditModalOpen: boolean;
  setIsEditModalOpen: (value: boolean) => void;
  isChildModalOpen: boolean;
  setIsChildModalOpen: (value: boolean) => void;
  isChangePasswordModalOpen: boolean;
  setIsChangePasswordModalOpen: (value: boolean) => void;
  isChangeEmailModalOpen: boolean;
  setIsChangeEmailModalOpen: (value: boolean) => void;
  isAvatarUploadOpen: boolean;
  setIsAvatarUploadOpen: (value: boolean) => void;
  isCertificationUploadOpen: boolean;
  setIsCertificationUploadOpen: (value: boolean) => void;
  isSettingsModalOpen: boolean;
  setIsSettingsModalOpen: (value: boolean) => void;
  editingChild: ChildProfileInfo | null;
  setEditingChild: (value: ChildProfileInfo | null) => void;
}

export const useProfilePageState = (): ProfilePageState => {
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [lastSaveTime, setLastSaveTime] = useState<Date | null>(null);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [showErrorMessage, setShowErrorMessage] = useState(false);
  const [feedbackMessage] = useState("");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isChildModalOpen, setIsChildModalOpen] = useState(false);
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);
  const [isChangeEmailModalOpen, setIsChangeEmailModalOpen] = useState(false);
  const [isAvatarUploadOpen, setIsAvatarUploadOpen] = useState(false);
  const [isCertificationUploadOpen, setIsCertificationUploadOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [editingChild, setEditingChild] = useState<ChildProfileInfo | null>(null);

  return {
    hasUnsavedChanges,
    setHasUnsavedChanges,
    lastSaveTime,
    setLastSaveTime,
    showSuccessMessage,
    setShowSuccessMessage,
    showErrorMessage,
    setShowErrorMessage,
    feedbackMessage,
    isEditModalOpen,
    setIsEditModalOpen,
    isChildModalOpen,
    setIsChildModalOpen,
    isChangePasswordModalOpen,
    setIsChangePasswordModalOpen,
    isChangeEmailModalOpen,
    setIsChangeEmailModalOpen,
    isAvatarUploadOpen,
    setIsAvatarUploadOpen,
    isCertificationUploadOpen,
    setIsCertificationUploadOpen,
    isSettingsModalOpen,
    setIsSettingsModalOpen,
    editingChild,
    setEditingChild,
  };
};

export interface ProfilePageHandlers {
  handleEditBasicInfo: () => void;
  handleChangePassword: () => void;
  handleChangeEmail: () => void;
  handleAvatarClick: () => void;
  handleAvatarChange: (newAvatarUrl: string) => void;
  handleEditProfessional: () => void;
  handleManageCertification: () => void;
  handleCertificationUpload: (data: { type: any; name: string; notes?: string; file: File | null }) => Promise<void>;
  handleCertificationResubmit: () => Promise<void>;
  handleEditChild: (childId: string) => void;
  handleAddChild: () => void;
  handleProfileUpdate: (data: ProfileFormData) => Promise<void>;
  handleChildUpdate: (data: any) => Promise<void>;
  handleOpenSettings: () => void;
  handleOpenNotificationSettings: () => void;
  handleOpenSecuritySettings: () => void;
}

export const useProfilePageHandlers = (
  state: ProfilePageState,
  childProfiles: ChildProfileInfo[],
  mutations: {
    updateProfile: any;
    createChild: any;
    updateChild: any;
    uploadCertification: any;
    resubmitCertification: any;
  },
  utils: {
    showSuccess: (message: string) => void;
    showError: (message: string) => void;
  }
): ProfilePageHandlers => {
  const { updateProfile, createChild, updateChild, uploadCertification, resubmitCertification } = mutations;
  const { showSuccess, showError } = utils;

  const handleEditBasicInfo = () => {
    state.setIsEditModalOpen(true);
  };

  const handleChangePassword = () => {
    state.setIsChangePasswordModalOpen(true);
  };

  const handleChangeEmail = () => {
    state.setIsChangeEmailModalOpen(true);
  };

  const handleAvatarClick = () => {
    state.setIsAvatarUploadOpen(true);
  };

  const handleAvatarChange = (newAvatarUrl: string) => {
    console.log("Avatar changed:", newAvatarUrl);
  };

  const handleEditProfessional = () => {
    console.log("Edit professional info");
  };

  const handleManageCertification = () => {
    state.setIsCertificationUploadOpen(true);
  };

  const handleCertificationUpload = async (data: { type: any; name: string; notes?: string; file: File | null }) => {
    if (!data.file) {
      throw new Error("File is required");
    }
    
    await uploadCertification.mutateAsync({
      type: data.type,
      name: data.name,
      notes: data.notes,
      file: data.file
    });
  };

  const handleCertificationResubmit = async () => {
    await resubmitCertification.mutateAsync();
  };

  const handleEditChild = (childId: string) => {
    const child = childProfiles.find(c => c.id === childId);
    if (child) {
      state.setEditingChild(child);
      state.setIsChildModalOpen(true);
    }
  };

  const handleAddChild = () => {
    state.setEditingChild(null);
    state.setIsChildModalOpen(true);
  };

  const handleProfileUpdate = async (data: ProfileFormData) => {
    try {
      await updateProfile.mutateAsync(data);
      showSuccess("个人资料更新成功");
      state.setHasUnsavedChanges(false);
      state.setLastSaveTime(new Date());
    } catch (error) {
      showError("个人资料更新失败，请重试");
    }
  };

  const handleChildUpdate = async (data: any) => {
    try {
      if (state.editingChild) {
        await updateChild.mutateAsync({ 
          childId: state.editingChild.id, 
          data 
        });
        showSuccess(`${state.editingChild.name}的资料更新成功`);
      } else {
        await createChild.mutateAsync(data);
        showSuccess("儿童档案创建成功");
      }
    } catch (error) {
      showError(state.editingChild ? "儿童资料更新失败" : "儿童档案创建失败");
    }
  };

  const handleOpenSettings = () => {
    state.setIsSettingsModalOpen(true);
  };

  const handleOpenNotificationSettings = () => {
    state.setIsSettingsModalOpen(true);
    // TODO: Set default tab to notifications when SettingsModal supports it
  };

  const handleOpenSecuritySettings = () => {
    state.setIsSettingsModalOpen(true);
    // TODO: Set default tab to security when SettingsModal supports it
  };

  return {
    handleEditBasicInfo,
    handleChangePassword,
    handleChangeEmail,
    handleAvatarClick,
    handleAvatarChange,
    handleEditProfessional,
    handleManageCertification,
    handleCertificationUpload,
    handleCertificationResubmit,
    handleEditChild,
    handleAddChild,
    handleProfileUpdate,
    handleChildUpdate,
    handleOpenSettings,
    handleOpenNotificationSettings,
    handleOpenSecuritySettings,
  };
};