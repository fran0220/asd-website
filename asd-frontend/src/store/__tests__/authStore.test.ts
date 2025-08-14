import { describe, it, expect, beforeEach } from 'vitest';
import { useAuthStore } from '../authStore';

describe('AuthStore', () => {
  beforeEach(() => {
    // Reset store to initial state before each test
    useAuthStore.getState().clearAuthState();
  });

  describe('Initial State', () => {
    it('has correct initial state', () => {
      const store = useAuthStore.getState();
      expect(store.isSigningOut).toBe(false);
      expect(store.signOutError).toBe(null);
      expect(store.lastSignOutTime).toBe(null);
      expect(store.settingsModalOpen).toBe(false);
    });
  });

  describe('Sign Out State Management', () => {
    it('updates isSigningOut state', () => {
      const { setIsSigningOut } = useAuthStore.getState();
      
      expect(useAuthStore.getState().isSigningOut).toBe(false);
      
      setIsSigningOut(true);
      expect(useAuthStore.getState().isSigningOut).toBe(true);
      
      setIsSigningOut(false);
      expect(useAuthStore.getState().isSigningOut).toBe(false);
    });

    it('updates signOutError state', () => {
      const { setSignOutError } = useAuthStore.getState();
      
      expect(useAuthStore.getState().signOutError).toBe(null);
      
      setSignOutError('Sign out failed');
      expect(useAuthStore.getState().signOutError).toBe('Sign out failed');
      
      setSignOutError(null);
      expect(useAuthStore.getState().signOutError).toBe(null);
    });

    it('updates lastSignOutTime state', () => {
      const { setLastSignOutTime } = useAuthStore.getState();
      
      expect(useAuthStore.getState().lastSignOutTime).toBe(null);
      
      const timestamp = '2024-01-15T10:30:00.000Z';
      setLastSignOutTime(timestamp);
      expect(useAuthStore.getState().lastSignOutTime).toBe(timestamp);
      
      setLastSignOutTime(null);
      expect(useAuthStore.getState().lastSignOutTime).toBe(null);
    });
  });

  describe('Settings Modal State Management', () => {
    it('updates settingsModalOpen state', () => {
      const { setSettingsModalOpen } = useAuthStore.getState();
      
      expect(useAuthStore.getState().settingsModalOpen).toBe(false);
      
      setSettingsModalOpen(true);
      expect(useAuthStore.getState().settingsModalOpen).toBe(true);
      
      setSettingsModalOpen(false);
      expect(useAuthStore.getState().settingsModalOpen).toBe(false);
    });
  });

  describe('Clear Auth State', () => {
    it('resets all state to initial values', () => {
      const { setIsSigningOut, setSignOutError, setLastSignOutTime, setSettingsModalOpen, clearAuthState } = useAuthStore.getState();
      
      // Set some non-initial values
      setIsSigningOut(true);
      setSignOutError('Some error');
      setLastSignOutTime('2024-01-15T10:30:00.000Z');
      setSettingsModalOpen(true);
      
      // Verify state is changed
      let store = useAuthStore.getState();
      expect(store.isSigningOut).toBe(true);
      expect(store.signOutError).toBe('Some error');
      expect(store.lastSignOutTime).toBe('2024-01-15T10:30:00.000Z');
      expect(store.settingsModalOpen).toBe(true);
      
      // Clear state
      clearAuthState();
      
      // Verify state is back to initial values
      store = useAuthStore.getState();
      expect(store.isSigningOut).toBe(false);
      expect(store.signOutError).toBe(null);
      expect(store.lastSignOutTime).toBe(null);
      expect(store.settingsModalOpen).toBe(false);
    });
  });

  describe('State Transitions', () => {
    it('handles typical sign out flow', () => {
      const { setIsSigningOut, setLastSignOutTime } = useAuthStore.getState();
      
      // Initial state
      let store = useAuthStore.getState();
      expect(store.isSigningOut).toBe(false);
      expect(store.signOutError).toBe(null);
      
      // Start sign out
      setIsSigningOut(true);
      store = useAuthStore.getState();
      expect(store.isSigningOut).toBe(true);
      
      // Sign out completes successfully
      setIsSigningOut(false);
      setLastSignOutTime('2024-01-15T10:30:00.000Z');
      
      store = useAuthStore.getState();
      expect(store.isSigningOut).toBe(false);
      expect(store.lastSignOutTime).toBe('2024-01-15T10:30:00.000Z');
      expect(store.signOutError).toBe(null);
    });

    it('handles sign out error flow', () => {
      const { setIsSigningOut, setSignOutError } = useAuthStore.getState();
      
      // Start sign out
      setIsSigningOut(true);
      let store = useAuthStore.getState();
      expect(store.isSigningOut).toBe(true);
      
      // Sign out fails
      setIsSigningOut(false);
      setSignOutError('Network error');
      
      store = useAuthStore.getState();
      expect(store.isSigningOut).toBe(false);
      expect(store.signOutError).toBe('Network error');
    });

    it('handles settings modal interactions', () => {
      const { setSettingsModalOpen } = useAuthStore.getState();
      
      // Open settings
      setSettingsModalOpen(true);
      let store = useAuthStore.getState();
      expect(store.settingsModalOpen).toBe(true);
      
      // Close settings
      setSettingsModalOpen(false);
      store = useAuthStore.getState();
      expect(store.settingsModalOpen).toBe(false);
    });
  });

  describe('Store Persistence and Reactivity', () => {
    it('maintains state consistency across multiple updates', () => {
      const { setIsSigningOut, setSignOutError, setSettingsModalOpen } = useAuthStore.getState();
      
      // Perform multiple updates
      setIsSigningOut(true);
      setSignOutError('Error 1');
      setSignOutError('Error 2');
      setIsSigningOut(false);
      setSettingsModalOpen(true);
      
      // Final state should reflect last updates
      const store = useAuthStore.getState();
      expect(store.isSigningOut).toBe(false);
      expect(store.signOutError).toBe('Error 2');
      expect(store.settingsModalOpen).toBe(true);
    });

    it('handles rapid state changes', () => {
      const { setIsSigningOut, setSettingsModalOpen } = useAuthStore.getState();
      
      // Simulate rapid state changes
      for (let i = 0; i < 10; i++) {
        setIsSigningOut(i % 2 === 0);
        setSettingsModalOpen(i % 3 === 0);
      }
      
      // Should handle all updates correctly
      // Last iteration: i=9, 9 % 2 === 1 (false), 9 % 3 === 0 (true)
      const store = useAuthStore.getState();
      expect(store.isSigningOut).toBe(false); // setIsSigningOut(false) on last iteration
      expect(store.settingsModalOpen).toBe(true); // setSettingsModalOpen(true) on last iteration
    });
  });

  describe('Error State Management', () => {
    it('allows clearing error state', () => {
      const { setSignOutError } = useAuthStore.getState();
      
      setSignOutError('Some error');
      expect(useAuthStore.getState().signOutError).toBe('Some error');
      
      setSignOutError(null);
      expect(useAuthStore.getState().signOutError).toBe(null);
    });

    it('allows updating error messages', () => {
      const { setSignOutError } = useAuthStore.getState();
      
      setSignOutError('Initial error');
      expect(useAuthStore.getState().signOutError).toBe('Initial error');
      
      setSignOutError('Updated error');
      expect(useAuthStore.getState().signOutError).toBe('Updated error');
    });
  });

  describe('Timestamp Management', () => {
    it('handles ISO timestamp strings', () => {
      const { setLastSignOutTime } = useAuthStore.getState();
      
      const timestamp = '2024-01-15T10:30:00.000Z';
      setLastSignOutTime(timestamp);
      expect(useAuthStore.getState().lastSignOutTime).toBe(timestamp);
    });

    it('allows clearing timestamp', () => {
      const { setLastSignOutTime } = useAuthStore.getState();
      
      const timestamp = '2024-01-15T10:30:00.000Z';
      setLastSignOutTime(timestamp);
      expect(useAuthStore.getState().lastSignOutTime).toBe(timestamp);
      
      setLastSignOutTime(null);
      expect(useAuthStore.getState().lastSignOutTime).toBe(null);
    });

    it('handles multiple timestamp updates', () => {
      const { setLastSignOutTime } = useAuthStore.getState();
      
      const timestamp1 = '2024-01-15T10:30:00.000Z';
      const timestamp2 = '2024-01-15T11:30:00.000Z';
      
      setLastSignOutTime(timestamp1);
      expect(useAuthStore.getState().lastSignOutTime).toBe(timestamp1);
      
      setLastSignOutTime(timestamp2);
      expect(useAuthStore.getState().lastSignOutTime).toBe(timestamp2);
    });
  });
});