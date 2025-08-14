import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { CollaborationPageState } from '../types';

interface CollaborationStore extends CollaborationPageState {
  // Selection actions
  setSelectedOrganization: (organizationId: string | null) => void;
  
  // Invitation filter actions
  setInvitationFilter: (filter: 'all' | 'received' | 'sent') => void;
  
  // Pending actions management
  addPendingAction: (actionId: string) => void;
  removePendingAction: (actionId: string) => void;
  clearPendingActions: () => void;
  
  // Hover state management
  setHoveredOrganization: (organizationId: string | null) => void;
  
  // Navigation state
  setPendingNavigation: (organizationId: string | null) => void;
  clearPendingNavigation: () => void;
  
  // Error handling
  setError: (error: string | null) => void;
  clearError: () => void;
  
  // Loading states
  setOrganizationsLoading: (loading: boolean) => void;
  setInvitationsLoading: (loading: boolean) => void;
  
  // Reset state
  reset: () => void;
}

const initialState: CollaborationPageState = {
  selectedOrganizationId: null,
  invitationFilter: 'all',
  pendingActions: new Set(),
  hoveredOrganizationId: null,
  pendingNavigation: null,
  error: null,
  isOrganizationsLoading: false,
  isInvitationsLoading: false,
  lastRefreshTimestamp: Date.now(),
};

export const useCollaborationStore = create<CollaborationStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // Selection actions
      setSelectedOrganization: (organizationId) =>
        set(
          (state) => ({ 
            ...state, 
            selectedOrganizationId: organizationId 
          }),
          false,
          'setSelectedOrganization'
        ),

      // Invitation filter actions
      setInvitationFilter: (filter) =>
        set(
          (state) => ({ 
            ...state, 
            invitationFilter: filter 
          }),
          false,
          'setInvitationFilter'
        ),

      // Pending actions management
      addPendingAction: (actionId) =>
        set(
          (state) => ({
            ...state,
            pendingActions: new Set([...state.pendingActions, actionId])
          }),
          false,
          'addPendingAction'
        ),

      removePendingAction: (actionId) =>
        set(
          (state) => {
            const newPendingActions = new Set(state.pendingActions);
            newPendingActions.delete(actionId);
            return {
              ...state,
              pendingActions: newPendingActions
            };
          },
          false,
          'removePendingAction'
        ),

      clearPendingActions: () =>
        set(
          (state) => ({
            ...state,
            pendingActions: new Set()
          }),
          false,
          'clearPendingActions'
        ),

      // Hover state management
      setHoveredOrganization: (organizationId) =>
        set(
          (state) => ({ 
            ...state, 
            hoveredOrganizationId: organizationId 
          }),
          false,
          'setHoveredOrganization'
        ),

      // Navigation state
      setPendingNavigation: (organizationId) =>
        set(
          (state) => ({ 
            ...state, 
            pendingNavigation: organizationId 
          }),
          false,
          'setPendingNavigation'
        ),

      clearPendingNavigation: () =>
        set(
          (state) => ({ 
            ...state, 
            pendingNavigation: null 
          }),
          false,
          'clearPendingNavigation'
        ),

      // Error handling
      setError: (error) =>
        set(
          (state) => ({ 
            ...state, 
            error 
          }),
          false,
          'setError'
        ),

      clearError: () =>
        set(
          (state) => ({ 
            ...state, 
            error: null 
          }),
          false,
          'clearError'
        ),

      // Loading states
      setOrganizationsLoading: (loading) =>
        set(
          (state) => ({ 
            ...state, 
            isOrganizationsLoading: loading 
          }),
          false,
          'setOrganizationsLoading'
        ),

      setInvitationsLoading: (loading) =>
        set(
          (state) => ({ 
            ...state, 
            isInvitationsLoading: loading 
          }),
          false,
          'setInvitationsLoading'
        ),

      // Reset state
      reset: () =>
        set(
          () => ({ ...initialState, lastRefreshTimestamp: Date.now() }),
          false,
          'reset'
        ),
    }),
    {
      name: 'collaboration-store',
    }
  )
);

// Utility selectors for common use cases
export const useSelectedOrganization = () => 
  useCollaborationStore(state => state.selectedOrganizationId);

export const useInvitationFilter = () => 
  useCollaborationStore(state => state.invitationFilter);

export const usePendingActions = () => 
  useCollaborationStore(state => state.pendingActions);

export const useHoveredOrganization = () => 
  useCollaborationStore(state => state.hoveredOrganizationId);

export const useCollaborationError = () => 
  useCollaborationStore(state => state.error);

export const useCollaborationLoadingStates = () => 
  useCollaborationStore(state => ({
    isOrganizationsLoading: state.isOrganizationsLoading,
    isInvitationsLoading: state.isInvitationsLoading
  }));