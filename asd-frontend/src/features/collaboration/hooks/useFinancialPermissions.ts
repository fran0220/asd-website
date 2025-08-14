import { useAuth } from '@/hooks/useAuth';
import type { OrganizationWithMembership } from '../types';

interface FinancialPermissions {
  canViewFinancials: boolean;
  canManagePayments: boolean;
  canViewEarnings: boolean;
  canExportData: boolean;
  canProcessPayments: boolean;
}

interface UseFinancialPermissionsOptions {
  organizationData?: OrganizationWithMembership;
  requireAuth?: boolean;
}

/**
 * Hook to check financial permissions based on user authentication and organization role
 */
export const useFinancialPermissions = (
  options: UseFinancialPermissionsOptions = {}
): FinancialPermissions & { isLoading: boolean; error: Error | null } => {
  const { user, isAuthenticated, isLoading: authLoading, error: authError } = useAuth();
  const { organizationData, requireAuth = true } = options;

  // If auth is required and user is not authenticated
  if (requireAuth && !isAuthenticated) {
    return {
      canViewFinancials: false,
      canManagePayments: false,
      canViewEarnings: false,
      canExportData: false,
      canProcessPayments: false,
      isLoading: authLoading,
      error: authError || new Error('Authentication required')
    };
  }

  // If we don't have organization data, we can't determine permissions
  if (requireAuth && !organizationData) {
    return {
      canViewFinancials: false,
      canManagePayments: false,
      canViewEarnings: false,
      canExportData: false,
      canProcessPayments: false,
      isLoading: authLoading,
      error: new Error('Organization membership required')
    };
  }

  const userRole = organizationData?.membership.role;
  const userId = user?.id;

  // Calculate permissions based on role
  const calculatePermissions = (): FinancialPermissions => {
    switch (userRole) {
      case 'owner':
        // Owners have full financial permissions
        return {
          canViewFinancials: true,
          canManagePayments: true,
          canViewEarnings: true,
          canExportData: true,
          canProcessPayments: true
        };
        
      case 'admin':
        // Admins have most permissions but might have restricted payment processing
        return {
          canViewFinancials: true,
          canManagePayments: true,
          canViewEarnings: true,
          canExportData: true,
          canProcessPayments: false // Admins cannot process payments for security
        };
        
      case 'member':
        // Members have basic view permissions only
        return {
          canViewFinancials: true,
          canManagePayments: false,
          canViewEarnings: false, // Members cannot view organization earnings
          canExportData: false,
          canProcessPayments: false
        };
        
      default:
        // No role or unknown role - no permissions
        return {
          canViewFinancials: false,
          canManagePayments: false,
          canViewEarnings: false,
          canExportData: false,
          canProcessPayments: false
        };
    }
  };

  return {
    ...calculatePermissions(),
    isLoading: authLoading,
    error: authError
  };
};

/**
 * Hook to check if user can access specific financial data
 */
export const useCanAccessFinancialData = (
  dataType: 'payments' | 'earnings' | 'orders',
  organizationData?: OrganizationWithMembership,
  ownerId?: string // For data that belongs to specific user
): { canAccess: boolean; isLoading: boolean; error: Error | null } => {
  const { user, isAuthenticated, isLoading: authLoading, error: authError } = useAuth();
  const permissions = useFinancialPermissions({ organizationData });

  if (authLoading || permissions.isLoading) {
    return { canAccess: false, isLoading: true, error: null };
  }

  if (authError || permissions.error) {
    return { canAccess: false, isLoading: false, error: authError || permissions.error };
  }

  if (!isAuthenticated) {
    return { canAccess: false, isLoading: false, error: new Error('Authentication required') };
  }

  const userId = user?.id;

  switch (dataType) {
    case 'payments':
      // Users can see their own payments, or if they have management permissions
      const canAccessPayments = permissions.canManagePayments || 
        (permissions.canViewFinancials && (!ownerId || ownerId === userId));
      return { canAccess: canAccessPayments, isLoading: false, error: null };
      
    case 'earnings':
      // Only professionals with earnings permissions can view earnings
      const canAccessEarnings = permissions.canViewEarnings || 
        (permissions.canViewFinancials && (!ownerId || ownerId === userId));
      return { canAccess: canAccessEarnings, isLoading: false, error: null };
      
    case 'orders':
      // Users can see their own orders, or if they have management permissions
      const canAccessOrders = permissions.canManagePayments || 
        (permissions.canViewFinancials && (!ownerId || ownerId === userId));
      return { canAccess: canAccessOrders, isLoading: false, error: null };
      
    default:
      return { canAccess: false, isLoading: false, error: new Error('Invalid data type') };
  }
};

/**
 * Utility function to check permissions without React hooks
 */
export const checkFinancialPermission = (
  permission: keyof FinancialPermissions,
  userRole?: 'owner' | 'admin' | 'member'
): boolean => {
  if (!userRole) return false;
  
  switch (userRole) {
    case 'owner':
      return true; // Owners have all permissions
      
    case 'admin':
      return permission !== 'canProcessPayments'; // Admins can't process payments
      
    case 'member':
      return permission === 'canViewFinancials'; // Members can only view basic financials
      
    default:
      return false;
  }
};