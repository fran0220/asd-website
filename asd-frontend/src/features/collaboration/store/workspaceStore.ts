import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { WorkspaceState, FinancialState, EarningsFilter } from '../types';

interface WorkspaceStore extends WorkspaceState {
  // Tab navigation actions
  setActiveTab: (tab: 'members' | 'courses' | 'finance') => void;
  
  // Member management actions
  setSelectedMember: (memberId: string | null) => void;
  setInviteModalOpen: (isOpen: boolean) => void;
  
  // Member action loading state
  addMemberAction: (memberId: string) => void;
  removeMemberAction: (memberId: string) => void;
  clearMemberActions: () => void;
  
  // Search and filter actions
  setMemberSearchQuery: (query: string) => void;
  setMemberFilterRole: (role: 'all' | 'owner' | 'admin' | 'member') => void;
  setShowMemberDetails: (memberId: string | null) => void;
  
  // Financial management actions
  setFinancialView: (view: 'payments' | 'earnings' | 'overview') => void;
  setSelectedOrder: (orderId: string | null) => void;
  setPaymentModalOpen: (orderId: string | null) => void;
  setPaymentMethod: (method: 'wechat' | 'alipay' | 'card' | null) => void;
  setEarningsDetailModalOpen: (earningsId: string | null) => void;
  setPaymentFilter: (filter: Partial<FinancialState['paymentFilter']>) => void;
  setEarningsFilter: (filter: EarningsFilter) => void;
  addProcessingPayment: (orderId: string) => void;
  removeProcessingPayment: (orderId: string) => void;
  setExportingData: (exporting: boolean) => void;
  clearFinancialState: () => void;
  
  // General state actions (inherited from collaborationStore)
  setHoveredOrganization: (organizationId: string | null) => void;
  setPendingNavigation: (organizationId: string | null) => void;
  clearPendingNavigation: () => void;
  
  // Error handling
  setError: (error: string | null) => void;
  clearError: () => void;
  
  // Loading states
  setOrganizationsLoading: (loading: boolean) => void;
  setInvitationsLoading: (loading: boolean) => void;
  
  // Reset workspace state
  reset: () => void;
}

const initialFinancialState: FinancialState = {
  currentView: 'payments',
  selectedOrder: null,
  paymentFilter: {},
  earningsFilter: {},
  paymentModalOpen: null,
  paymentMethod: null,
  earningsDetailModalOpen: null,
  processingPayments: new Set(),
  exportingData: false,
};

const initialState: WorkspaceState = {
  // Tab navigation
  activeTab: 'members',
  
  // Member management state
  selectedMember: null,
  isInviteModalOpen: false,
  memberActionLoading: new Set(),
  
  // Member list filtering and search
  memberSearchQuery: '',
  memberFilterRole: 'all',
  showMemberDetails: null,
  
  // Financial management state
  financialState: initialFinancialState,
  
  // General state
  hoveredOrganizationId: null,
  pendingNavigation: null,
  error: null,
  isOrganizationsLoading: false,
  isInvitationsLoading: false,
  lastRefreshTimestamp: Date.now(),
};

export const useWorkspaceStore = create<WorkspaceStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // Tab navigation actions
      setActiveTab: (tab) =>
        set(
          (state) => ({ ...state, activeTab: tab }),
          false,
          'setActiveTab'
        ),

      // Member management actions
      setSelectedMember: (memberId) =>
        set(
          (state) => ({ ...state, selectedMember: memberId }),
          false,
          'setSelectedMember'
        ),

      setInviteModalOpen: (isOpen) =>
        set(
          (state) => ({ ...state, isInviteModalOpen: isOpen }),
          false,
          'setInviteModalOpen'
        ),

      // Member action loading state
      addMemberAction: (memberId) =>
        set(
          (state) => ({
            ...state,
            memberActionLoading: new Set([...state.memberActionLoading, memberId])
          }),
          false,
          'addMemberAction'
        ),

      removeMemberAction: (memberId) =>
        set(
          (state) => {
            const newMemberActionLoading = new Set(state.memberActionLoading);
            newMemberActionLoading.delete(memberId);
            return {
              ...state,
              memberActionLoading: newMemberActionLoading
            };
          },
          false,
          'removeMemberAction'
        ),

      clearMemberActions: () =>
        set(
          (state) => ({
            ...state,
            memberActionLoading: new Set()
          }),
          false,
          'clearMemberActions'
        ),

      // Search and filter actions
      setMemberSearchQuery: (query) =>
        set(
          (state) => ({ ...state, memberSearchQuery: query }),
          false,
          'setMemberSearchQuery'
        ),

      setMemberFilterRole: (role) =>
        set(
          (state) => ({ ...state, memberFilterRole: role }),
          false,
          'setMemberFilterRole'
        ),

      setShowMemberDetails: (memberId) =>
        set(
          (state) => ({ ...state, showMemberDetails: memberId }),
          false,
          'setShowMemberDetails'
        ),

      // General state actions
      setHoveredOrganization: (organizationId) =>
        set(
          (state) => ({ ...state, hoveredOrganizationId: organizationId }),
          false,
          'setHoveredOrganization'
        ),

      setPendingNavigation: (organizationId) =>
        set(
          (state) => ({ ...state, pendingNavigation: organizationId }),
          false,
          'setPendingNavigation'
        ),

      clearPendingNavigation: () =>
        set(
          (state) => ({ ...state, pendingNavigation: null }),
          false,
          'clearPendingNavigation'
        ),

      // Error handling
      setError: (error) =>
        set(
          (state) => ({ ...state, error }),
          false,
          'setError'
        ),

      clearError: () =>
        set(
          (state) => ({ ...state, error: null }),
          false,
          'clearError'
        ),

      // Loading states
      setOrganizationsLoading: (loading) =>
        set(
          (state) => ({ ...state, isOrganizationsLoading: loading }),
          false,
          'setOrganizationsLoading'
        ),

      setInvitationsLoading: (loading) =>
        set(
          (state) => ({ ...state, isInvitationsLoading: loading }),
          false,
          'setInvitationsLoading'
        ),

      // Financial management actions
      setFinancialView: (view) =>
        set(
          (state) => ({
            ...state,
            financialState: {
              ...state.financialState,
              currentView: view
            }
          }),
          false,
          'setFinancialView'
        ),

      setSelectedOrder: (orderId) =>
        set(
          (state) => ({
            ...state,
            financialState: {
              ...state.financialState,
              selectedOrder: orderId
            }
          }),
          false,
          'setSelectedOrder'
        ),

      setPaymentModalOpen: (orderId) =>
        set(
          (state) => ({
            ...state,
            financialState: {
              ...state.financialState,
              paymentModalOpen: orderId
            }
          }),
          false,
          'setPaymentModalOpen'
        ),

      setPaymentMethod: (method) =>
        set(
          (state) => ({
            ...state,
            financialState: {
              ...state.financialState,
              paymentMethod: method
            }
          }),
          false,
          'setPaymentMethod'
        ),

      setEarningsDetailModalOpen: (earningsId) =>
        set(
          (state) => ({
            ...state,
            financialState: {
              ...state.financialState,
              earningsDetailModalOpen: earningsId
            }
          }),
          false,
          'setEarningsDetailModalOpen'
        ),

      setPaymentFilter: (filter) =>
        set(
          (state) => ({
            ...state,
            financialState: {
              ...state.financialState,
              paymentFilter: {
                ...state.financialState.paymentFilter,
                ...filter
              }
            }
          }),
          false,
          'setPaymentFilter'
        ),

      setEarningsFilter: (filter) =>
        set(
          (state) => ({
            ...state,
            financialState: {
              ...state.financialState,
              earningsFilter: filter
            }
          }),
          false,
          'setEarningsFilter'
        ),

      addProcessingPayment: (orderId) =>
        set(
          (state) => ({
            ...state,
            financialState: {
              ...state.financialState,
              processingPayments: new Set([...state.financialState.processingPayments, orderId])
            }
          }),
          false,
          'addProcessingPayment'
        ),

      removeProcessingPayment: (orderId) =>
        set(
          (state) => {
            const newProcessingPayments = new Set(state.financialState.processingPayments);
            newProcessingPayments.delete(orderId);
            return {
              ...state,
              financialState: {
                ...state.financialState,
                processingPayments: newProcessingPayments
              }
            };
          },
          false,
          'removeProcessingPayment'
        ),

      setExportingData: (exporting) =>
        set(
          (state) => ({
            ...state,
            financialState: {
              ...state.financialState,
              exportingData: exporting
            }
          }),
          false,
          'setExportingData'
        ),

      clearFinancialState: () =>
        set(
          (state) => ({
            ...state,
            financialState: initialFinancialState
          }),
          false,
          'clearFinancialState'
        ),

      // Reset workspace state
      reset: () =>
        set(
          () => ({ ...initialState, lastRefreshTimestamp: Date.now() }),
          false,
          'reset'
        ),
    }),
    {
      name: 'workspace-store',
    }
  )
);

// Utility selectors for common use cases
export const useActiveTab = () => 
  useWorkspaceStore(state => state.activeTab);

export const useSelectedMember = () => 
  useWorkspaceStore(state => state.selectedMember);

export const useInviteModalOpen = () => 
  useWorkspaceStore(state => state.isInviteModalOpen);

export const useMemberActionLoading = () => 
  useWorkspaceStore(state => state.memberActionLoading);

export const useMemberSearch = () => 
  useWorkspaceStore(state => ({
    query: state.memberSearchQuery,
    filterRole: state.memberFilterRole
  }));

export const useWorkspaceError = () => 
  useWorkspaceStore(state => state.error);

export const useWorkspaceLoadingStates = () => 
  useWorkspaceStore(state => ({
    isOrganizationsLoading: state.isOrganizationsLoading,
    isInvitationsLoading: state.isInvitationsLoading
  }));

// Financial state selectors
export const useFinancialState = () => 
  useWorkspaceStore(state => state.financialState);

export const useFinancialView = () => 
  useWorkspaceStore(state => state.financialState.currentView);

export const useSelectedOrder = () => 
  useWorkspaceStore(state => state.financialState.selectedOrder);

export const usePaymentModal = () => 
  useWorkspaceStore(state => ({
    isOpen: !!state.financialState.paymentModalOpen,
    orderId: state.financialState.paymentModalOpen,
    paymentMethod: state.financialState.paymentMethod
  }));

export const useEarningsDetailModal = () => 
  useWorkspaceStore(state => ({
    isOpen: !!state.financialState.earningsDetailModalOpen,
    earningsId: state.financialState.earningsDetailModalOpen
  }));

export const useFinancialFilters = () => 
  useWorkspaceStore(state => ({
    paymentFilter: state.financialState.paymentFilter,
    earningsFilter: state.financialState.earningsFilter
  }));

export const useProcessingPayments = () => 
  useWorkspaceStore(state => state.financialState.processingPayments);

export const useIsExportingData = () => 
  useWorkspaceStore(state => state.financialState.exportingData);

// Financial actions selector
export const useFinancialActions = () =>
  useWorkspaceStore(state => ({
    setFinancialView: state.setFinancialView,
    setSelectedOrder: state.setSelectedOrder,
    setPaymentModalOpen: state.setPaymentModalOpen,
    setPaymentMethod: state.setPaymentMethod,
    setEarningsDetailModalOpen: state.setEarningsDetailModalOpen,
    setPaymentFilter: state.setPaymentFilter,
    setEarningsFilter: state.setEarningsFilter,
    addProcessingPayment: state.addProcessingPayment,
    removeProcessingPayment: state.removeProcessingPayment,
    setExportingData: state.setExportingData,
    clearFinancialState: state.clearFinancialState
  }));