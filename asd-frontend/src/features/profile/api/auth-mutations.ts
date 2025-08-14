import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authClient } from "../../../lib/auth-client";

// Password change using Better Auth changePassword method
export const useChangePassword = () => {
  return useMutation({
    mutationFn: async (data: {
      currentPassword: string;
      newPassword: string;
      revokeOtherSessions?: boolean;
    }) => {
      const result = await authClient.changePassword({
        newPassword: data.newPassword,
        currentPassword: data.currentPassword,
        revokeOtherSessions: data.revokeOtherSessions ?? false,
      });

      if (result.error) {
        throw new Error(result.error.message || "Password change failed");
      }

      return result;
    },
    onError: (error) => {
      console.error("Password change failed:", error);
    }
  });
};

// Email change using Better Auth changeEmail method
export const useChangeEmail = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: {
      newEmail: string;
      callbackURL?: string;
    }) => {
      const result = await authClient.changeEmail({
        newEmail: data.newEmail,
        callbackURL: data.callbackURL || `${window.location.origin}/verify-email`,
      });

      if (result.error) {
        throw new Error(result.error.message || "Email change failed");
      }

      return result;
    },
    onSuccess: () => {
      // Invalidate user queries to refetch updated data
      queryClient.invalidateQueries({ 
        queryKey: ['auth', 'user'],
        exact: false 
      });
    },
    onError: (error) => {
      console.error("Email change failed:", error);
    }
  });
};

// Avatar upload mutation
export const useUploadAvatar = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (file: File): Promise<string> => {
      // TODO: Replace with actual file upload API
      console.log("Uploading avatar:", file.name, file.size);
      
      // Simulate upload delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock uploaded URL - replace with real API response
      const uploadedUrl = `https://example.com/avatars/${Date.now()}_${file.name}`;
      
      // Update user profile with new avatar
      const updateResult = await authClient.updateUser({
        image: uploadedUrl
      });
      
      if (updateResult.error) {
        throw new Error(updateResult.error.message || "Avatar update failed");
      }
      
      return uploadedUrl;
    },
    onSuccess: (avatarUrl) => {
      // Invalidate user queries to show updated avatar
      queryClient.invalidateQueries({ 
        queryKey: ['auth', 'user'],
        exact: false 
      });
      
      queryClient.invalidateQueries({ 
        queryKey: ['profile'],
        exact: false 
      });
    },
    onError: (error) => {
      console.error("Avatar upload failed:", error);
    }
  });
};