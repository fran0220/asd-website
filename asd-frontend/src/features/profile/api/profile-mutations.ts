import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authClient } from "../../../lib/auth-client";
import type { ProfileFormData, ChildProfileInfo } from "../types";
import { profileKeys } from "../hooks/useProfile";

// Transform child form data to match API expectations
interface ChildFormData {
  name: string;
  age: number;
  gender: "male" | "female" | "other";
  grade?: string;
  school?: string;
  interests: string; // Comma-separated string
  specialNeeds?: string;
  goals?: string;
}

// Profile update using Better Auth updateUser method
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: ProfileFormData) => {
      // Better Auth only supports updating name and image
      // Other fields would need to be handled via custom API
      const betterAuthData = {
        name: data.name,
        // image: data.image, // TODO: Implement image upload
      };

      const result = await authClient.updateUser(betterAuthData);
      
      if (result.error) {
        throw new Error(result.error.message || "Profile update failed");
      }

      // TODO: For professional fields, we need a custom API endpoint
      // This would be implemented when the backend profile API is available
      if (data.profession || data.experience || data.hourlyRate) {
        console.log("Professional data would be updated via custom API:", {
          profession: data.profession,
          specialization: data.specialization,
          experience: data.experience,
          hourlyRate: data.hourlyRate,
          serviceMode: data.serviceMode,
          availability: data.availability,
        });
        // TODO: Call custom API endpoint for professional fields
        // await updateProfessionalInfo(data);
      }

      return result.data;
    },
    onSuccess: (data, variables) => {
      // Update the cache with new profile data
      queryClient.setQueryData(
        profileKeys.user(data?.id || 'current'),
        (old: any) => ({
          ...old,
          name: variables.name,
          // Update other fields when custom API is implemented
        })
      );
      
      // Invalidate related queries to refetch fresh data
      queryClient.invalidateQueries({ 
        queryKey: profileKeys.all,
        exact: false 
      });
    },
    onError: (error) => {
      console.error("Profile update failed:", error);
    }
  });
};

// Child profile management mutations
export const useCreateChildProfile = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: ChildFormData): Promise<ChildProfileInfo> => {
      // TODO: Replace with actual API call to create child profile
      console.log("Creating child profile:", data);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock created child profile - replace with real API response
      const newChild: ChildProfileInfo = {
        id: `child_${Date.now()}`,
        parentId: "current_user_id", // This should come from auth context
        name: data.name,
        age: data.age,
        gender: data.gender,
        grade: data.grade,
        school: data.school,
        interests: data.interests.split(',').map(i => i.trim()).filter(Boolean),
        specialNeeds: data.specialNeeds,
        goals: data.goals,
      };
      
      return newChild;
    },
    onSuccess: (newChild) => {
      // Update the children list in cache
      queryClient.setQueryData(
        profileKeys.children('current_user_id'),
        (old: ChildProfileInfo[] | undefined) => [...(old || []), newChild]
      );
    },
    onError: (error) => {
      console.error("Child profile creation failed:", error);
    }
  });
};