import { create } from "zustand";
import { devtools } from "zustand/middleware";

interface AuthStore {
  // Auth state
  isSigningOut: boolean;
  signOutError: string | null;
  lastSignOutTime: string | null;
  
  // Settings state
  settingsModalOpen: boolean;
  
  // Actions
  setIsSigningOut: (isSigningOut: boolean) => void;
  setSignOutError: (error: string | null) => void;
  setLastSignOutTime: (time: string | null) => void;
  setSettingsModalOpen: (open: boolean) => void;
  
  // Clear all state
  clearAuthState: () => void;
}

export const useAuthStore = create<AuthStore>()(
  devtools(
    (set) => ({
      // Initial state
      isSigningOut: false,
      signOutError: null,
      lastSignOutTime: null,
      settingsModalOpen: false,

      // Actions
      setIsSigningOut: (isSigningOut) => set({ isSigningOut }, false, "setIsSigningOut"),
      
      setSignOutError: (signOutError) => set({ signOutError }, false, "setSignOutError"),
      
      setLastSignOutTime: (lastSignOutTime) => set({ lastSignOutTime }, false, "setLastSignOutTime"),
      
      setSettingsModalOpen: (settingsModalOpen) => set({ settingsModalOpen }, false, "setSettingsModalOpen"),

      // Clear all auth-related state
      clearAuthState: () =>
        set(
          {
            isSigningOut: false,
            signOutError: null,
            lastSignOutTime: null,
            settingsModalOpen: false,
          },
          false,
          "clearAuthState"
        ),
    }),
    {
      name: "auth-store",
      // Only log non-sensitive actions in production
      enabled: import.meta.env.DEV,
    }
  )
);