import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ChildProfileInfo } from "../types";
import { profileKeys } from "../hooks/useProfile";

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

// Update child profile mutation
export const useUpdateChildProfile = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (params: { 
      childId: string; 
      data: ChildFormData;
    }): Promise<ChildProfileInfo> => {
      const { childId, data } = params;
      
      // TODO: Replace with actual API call to update child profile
      console.log("Updating child profile:", childId, data);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock updated child profile - replace with real API response
      const updatedChild: ChildProfileInfo = {
        id: childId,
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
      
      return updatedChild;
    },
    onSuccess: (updatedChild) => {
      // Update the specific child in cache
      queryClient.setQueryData(
        profileKeys.children('current_user_id'),
        (old: ChildProfileInfo[] | undefined) => 
          (old || []).map(child => 
            child.id === updatedChild.id ? updatedChild : child
          )
      );
    },
    onError: (error) => {
      console.error("Child profile update failed:", error);
    }
  });
};