import { useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../store/authStore";
import { useAuth } from "./useAuth";
import { authClient } from "../lib/auth-client";

/**
 * Enhanced auth hook that provides additional functionality:
 * - Integration with auth store (Zustand)
 * - React Query cache clearing on signout
 * - Enhanced error handling and state management
 */
export function useEnhancedAuth() {
  const queryClient = useQueryClient();
  const {
    isSigningOut,
    signOutError,
    setIsSigningOut,
    setSignOutError,
    setLastSignOutTime,
    clearAuthState,
  } = useAuthStore();

  // Get base auth functionality
  const baseAuth = useAuth();

  const enhancedSignOut = async () => {
    setIsSigningOut(true);
    setSignOutError(null);

    try {
      // Call Better Auth signOut
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            console.log("Server signout successful");
          },
          onError: (context) => {
            console.error("Server signout error:", context.error);
            // Continue with local cleanup even if server call fails
          }
        }
      });

      // Clear all React Query caches
      await clearAllCaches();
      
      // Clear auth store state
      clearAuthState();
      
      // Set successful signout timestamp
      setLastSignOutTime(new Date().toISOString());
      
      // Force session refetch to update auth state
      baseAuth.refetch();

    } catch (error) {
      console.error("Enhanced signout failed:", error);
      const errorMessage = error instanceof Error 
        ? error.message 
        : "登出失败，请稍后重试";
      
      setSignOutError(errorMessage);
      
      // Still attempt local cleanup
      await clearAllCaches();
      clearAuthState();
      baseAuth.refetch();
      
      throw error;
    } finally {
      setIsSigningOut(false);
    }
  };

  /**
   * Clear all React Query caches to ensure clean state after signout
   */
  const clearAllCaches = async () => {
    try {
      // Clear all queries
      await queryClient.clear();
      
      // Specifically invalidate auth-related queries
      queryClient.removeQueries({ queryKey: ["auth"] });
      queryClient.removeQueries({ queryKey: ["session"] });
      
      // Clear profile-related queries
      queryClient.removeQueries({ queryKey: ["profile"] });
      queryClient.removeQueries({ queryKey: ["childProfiles"] });
      queryClient.removeQueries({ queryKey: ["certification"] });
      
      console.log("All React Query caches cleared");
    } catch (error) {
      console.error("Error clearing caches:", error);
    }
  };

  /**
   * Clear specific auth-related caches without full signout
   */
  const clearAuthCaches = () => {
    queryClient.invalidateQueries({ queryKey: ["auth"] });
    queryClient.invalidateQueries({ queryKey: ["session"] });
  };

  /**
   * Reset auth error state
   */
  const resetSignOutError = () => {
    setSignOutError(null);
  };

  return {
    // Base auth functionality
    ...baseAuth,
    
    // Enhanced signout functionality
    signOut: enhancedSignOut,
    isSigningOut,
    signOutError,
    resetSignOutError,
    
    // Cache management
    clearAllCaches,
    clearAuthCaches,
    
    // Store integration
    clearAuthState,
  };
}