import { useCallback } from "react";
import { useToast } from "@chakra-ui/react";
import { 
  useUpdateMemberRole,
  useRemoveMember,
  useInviteMember
} from "../api";
import { useWorkspaceStore } from "../store/workspaceStore";
import type { NewMemberInvitation } from "../types";

interface UseMemberManagementProps {
  organizationId: string;
}

export const useMemberManagement = ({ organizationId }: UseMemberManagementProps) => {
  const toast = useToast();
  const {
    setInviteModalOpen,
    addMemberAction,
    removeMemberAction
  } = useWorkspaceStore();

  // Mutations
  const updateMemberRoleMutation = useUpdateMemberRole();
  const removeMemberMutation = useRemoveMember();
  const inviteMemberMutation = useInviteMember();

  const handleInviteMember = useCallback(() => {
    setInviteModalOpen(true);
  }, [setInviteModalOpen]);

  const handleInviteMemberSubmit = useCallback(async (invitation: NewMemberInvitation) => {
    try {
      await inviteMemberMutation.mutateAsync({
        ...invitation,
        organizationId
      });
      
      toast({
        title: "邀请已发送",
        description: `已向 ${invitation.email} 发送组织邀请`,
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : '邀请发送失败';
      toast({
        title: "邀请失败",
        description: message,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
      throw error;
    }
  }, [inviteMemberMutation, organizationId, toast]);

  const handleUpdateMemberRole = useCallback(async (memberId: string, newRole: 'admin' | 'member') => {
    try {
      addMemberAction(memberId);
      await updateMemberRoleMutation.mutateAsync({
        memberId,
        newRole,
        organizationId
      });
      
      toast({
        title: "角色已更新",
        description: `成员角色已更新为${newRole === 'admin' ? '管理员' : '普通成员'}`,
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : '角色更新失败';
      toast({
        title: "更新失败",
        description: message,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      removeMemberAction(memberId);
    }
  }, [organizationId, addMemberAction, removeMemberAction, updateMemberRoleMutation, toast]);

  const handleRemoveMember = useCallback(async (memberId: string) => {
    try {
      addMemberAction(memberId);
      await removeMemberMutation.mutateAsync({
        memberIdOrEmail: memberId,
        organizationId
      });
      
      toast({
        title: "成员已移除",
        description: "成员已从组织中移除",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : '移除成员失败';
      toast({
        title: "移除失败",
        description: message,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      removeMemberAction(memberId);
    }
  }, [organizationId, addMemberAction, removeMemberAction, removeMemberMutation, toast]);

  return {
    handleInviteMember,
    handleInviteMemberSubmit,
    handleUpdateMemberRole,
    handleRemoveMember,
    inviteMemberMutation
  };
};