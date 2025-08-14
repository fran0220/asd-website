import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../../hooks/useAuth";
import type { UserProfile, ProfessionalInfo, ChildProfileInfo } from "../types";

// Query Keys for React Query cache management
export const profileKeys = {
  all: ['profile'] as const,
  user: (userId: string) => [...profileKeys.all, 'user', userId] as const,
  professional: (userId: string) => [...profileKeys.all, 'professional', userId] as const,
  children: (userId: string) => [...profileKeys.all, 'children', userId] as const,
  certification: (userId: string) => [...profileKeys.all, 'certification', userId] as const,
};

// ==================== Profile Data Fetching Hooks ====================

export const useUserProfile = () => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: user ? profileKeys.user(user.id) : ['profile', 'user', 'anonymous'],
    queryFn: async (): Promise<UserProfile | null> => {
      if (!user) return null;
      
      // TODO: Replace with actual API call to get extended profile data
      console.log("Fetching extended user profile...");
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mock extended profile data - replace with real API
      const extendedProfile: UserProfile = {
        ...user,
        role: user.email?.includes('pro') ? "professional" : "parent", // Mock role detection
        phone: user.email?.includes('pro') ? "+86 138-0013-8000" : "+86 139-0013-9000",
        address: user.email?.includes('pro') ? "上海市徐汇区" : "北京市朝阳区",
        bio: user.email?.includes('pro') 
          ? "专业儿童心理咨询师，10年从业经验" 
          : "关注孩子成长的家长，希望为孩子提供最好的教育资源",
      };
      
      return extendedProfile;
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

export const useProfessionalInfo = () => {
  const { user } = useAuth();
  const { data: userProfile } = useUserProfile();
  
  return useQuery({
    queryKey: user ? profileKeys.professional(user.id) : ['profile', 'professional', 'anonymous'],
    queryFn: async (): Promise<ProfessionalInfo | null> => {
      if (!user || userProfile?.role !== "professional") return null;
      
      // TODO: Replace with actual API call to get professional info
      console.log("Fetching professional info...");
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock professional data - replace with real API
      const professionalInfo: ProfessionalInfo = {
        id: `prof-${user.id}`,
        userId: user.id,
        profession: "儿童心理咨询师",
        specialization: ["行为问题", "学习困难", "情绪管理", "亲子关系"],
        experience: 10,
        certificationStatus: "approved",
        hourlyRate: 300,
        serviceMode: "both",
        availability: "工作日 9:00-17:00，周末可预约",
        certificationDocuments: []
      };
      
      return professionalInfo;
    },
    enabled: !!user && userProfile?.role === "professional",
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
  });
};

export const useChildProfiles = () => {
  const { user } = useAuth();
  const { data: userProfile } = useUserProfile();
  
  return useQuery({
    queryKey: user ? profileKeys.children(user.id) : ['profile', 'children', 'anonymous'],
    queryFn: async (): Promise<ChildProfileInfo[]> => {
      if (!user || userProfile?.role !== "parent") return [];
      
      // TODO: Replace with actual API call to get child profiles
      console.log("Fetching child profiles...");
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 900));
      
      // Mock child profiles - replace with real API
      const childProfiles: ChildProfileInfo[] = [
        {
          id: "child-1",
          parentId: user.id,
          name: "小明",
          age: 8,
          gender: "male",
          grade: "二年级",
          school: "北京实验小学",
          interests: ["足球", "绘画", "机器人编程"],
          specialNeeds: "轻微注意力不集中",
          createdAt: "2024-01-15T00:00:00.000Z",
          updatedAt: "2024-02-01T00:00:00.000Z"
        },
        {
          id: "child-2",
          parentId: user.id,
          name: "小红",
          age: 6,
          gender: "female",
          grade: "大班",
          school: "阳光幼儿园",
          interests: ["舞蹈", "画画", "故事书"],
          specialNeeds: "",
          createdAt: "2024-01-20T00:00:00.000Z",
          updatedAt: "2024-01-25T00:00:00.000Z"
        }
      ];
      
      return childProfiles;
    },
    enabled: !!user && userProfile?.role === "parent",
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 15 * 60 * 1000, // 15 minutes
  });
};

// ==================== Profile Update Hooks with Optimistic Updates ====================

export const useUpdateUserProfile = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  return useMutation({
    mutationFn: async (updates: Partial<UserProfile>): Promise<UserProfile> => {
      if (!user) throw new Error("User not authenticated");
      
      // TODO: Replace with actual API call
      console.log("Updating user profile:", updates);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1200));
      
      // Mock successful update
      const updatedProfile: UserProfile = {
        ...user,
        ...updates,
      };
      
      return updatedProfile;
    },
    // Optimistic update - immediately update the cache
    onMutate: async (updates) => {
      if (!user) return;
      
      const queryKey = profileKeys.user(user.id);
      
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey });
      
      // Snapshot the previous value
      const previousProfile = queryClient.getQueryData<UserProfile>(queryKey);
      
      // Optimistically update to the new value
      if (previousProfile) {
        queryClient.setQueryData<UserProfile>(queryKey, {
          ...previousProfile,
          ...updates,
        });
      }
      
      // Return a context object with the snapshotted value
      return { previousProfile };
    },
    // If the mutation fails, use the context returned from onMutate to roll back
    onError: (err, _updates, context) => {
      if (user && context?.previousProfile) {
        queryClient.setQueryData(profileKeys.user(user.id), context.previousProfile);
      }
      console.error("Profile update failed:", err);
    },
    // Always refetch after error or success
    onSettled: () => {
      if (user) {
        queryClient.invalidateQueries({ queryKey: profileKeys.user(user.id) });
        // Also invalidate auth session to sync with Better Auth
        queryClient.invalidateQueries({ queryKey: ["auth", "session"] });
      }
    },
  });
};

export const useUpdateProfessionalInfo = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  return useMutation({
    mutationFn: async (updates: Partial<ProfessionalInfo>): Promise<ProfessionalInfo> => {
      if (!user) throw new Error("User not authenticated");
      
      // TODO: Replace with actual API call
      console.log("Updating professional info:", updates);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Get current data for merge
      const currentData = queryClient.getQueryData<ProfessionalInfo>(
        profileKeys.professional(user.id)
      );
      
      if (!currentData) throw new Error("No professional data found");
      
      // Mock successful update
      const updatedInfo: ProfessionalInfo = {
        ...currentData,
        ...updates,
      };
      
      return updatedInfo;
    },
    // Optimistic update
    onMutate: async (updates) => {
      if (!user) return;
      
      const queryKey = profileKeys.professional(user.id);
      
      await queryClient.cancelQueries({ queryKey });
      
      const previousInfo = queryClient.getQueryData<ProfessionalInfo>(queryKey);
      
      if (previousInfo) {
        queryClient.setQueryData<ProfessionalInfo>(queryKey, {
          ...previousInfo,
          ...updates,
        });
      }
      
      return { previousInfo };
    },
    onError: (err, _updates, context) => {
      if (user && context?.previousInfo) {
        queryClient.setQueryData(profileKeys.professional(user.id), context.previousInfo);
      }
      console.error("Professional info update failed:", err);
    },
    onSettled: () => {
      if (user) {
        queryClient.invalidateQueries({ queryKey: profileKeys.professional(user.id) });
      }
    },
  });
};

// ==================== Cache Management Utilities ====================

export const useInvalidateProfile = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  return {
    invalidateAll: () => {
      queryClient.invalidateQueries({ queryKey: profileKeys.all });
    },
    invalidateUser: () => {
      if (user) {
        queryClient.invalidateQueries({ queryKey: profileKeys.user(user.id) });
      }
    },
    invalidateProfessional: () => {
      if (user) {
        queryClient.invalidateQueries({ queryKey: profileKeys.professional(user.id) });
      }
    },
    invalidateChildren: () => {
      if (user) {
        queryClient.invalidateQueries({ queryKey: profileKeys.children(user.id) });
      }
    },
    invalidateCertification: () => {
      if (user) {
        queryClient.invalidateQueries({ queryKey: profileKeys.certification(user.id) });
      }
    }
  };
};

// ==================== Data Synchronization Status ====================

export const useProfileSyncStatus = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  const userQuery = useQuery({
    queryKey: user ? profileKeys.user(user.id) : ['profile', 'user', 'anonymous'],
    enabled: false, // Don't auto-fetch, just check cache status
  });
  
  const professionalQuery = useQuery({
    queryKey: user ? profileKeys.professional(user.id) : ['profile', 'professional', 'anonymous'],
    enabled: false,
  });
  
  const childrenQuery = useQuery({
    queryKey: user ? profileKeys.children(user.id) : ['profile', 'children', 'anonymous'],
    enabled: false,
  });
  
  const certificationQuery = useQuery({
    queryKey: user ? profileKeys.certification(user.id) : ['profile', 'certification', 'anonymous'],
    enabled: false,
  });
  
  return {
    isLoading: userQuery.isLoading || professionalQuery.isLoading || childrenQuery.isLoading || certificationQuery.isLoading,
    hasErrors: userQuery.isError || professionalQuery.isError || childrenQuery.isError || certificationQuery.isError,
    lastUpdated: Math.max(
      userQuery.dataUpdatedAt || 0,
      professionalQuery.dataUpdatedAt || 0,
      childrenQuery.dataUpdatedAt || 0,
      certificationQuery.dataUpdatedAt || 0
    ),
    refetchAll: () => {
      if (user) {
        queryClient.refetchQueries({ queryKey: profileKeys.all });
      }
    }
  };
};