import {
  Box,
  Skeleton,
  Alert,
  Text,
  VStack
} from "@chakra-ui/react";
import type { FC, ReactNode } from "react";
import { FiLock } from "react-icons/fi";
import type { PermissionRequest, PermissionResult } from "../types";

// Mock permission check hook - will be replaced with real API integration
const useMockPermissionCheck = (permissions: PermissionRequest['permissions']) => {
  // Mock implementation - always returns permission based on simple role check
  // In real implementation, this will use Better Auth Organization API
  const mockPermissionResult: PermissionResult = {
    hasPermission: true, // Mock: always allow for now
    missingPermissions: undefined
  };

  return {
    data: mockPermissionResult,
    isLoading: false,
    error: null
  };
};

interface PermissionGuardProps {
  permissions: PermissionRequest['permissions'];
  fallback?: ReactNode;
  fallbackReason?: string;
  children: ReactNode;
  currentUserRole?: 'owner' | 'admin' | 'member';
  showLoadingSkeleton?: boolean;
  skeletonHeight?: string;
}

const PermissionGuard: FC<PermissionGuardProps> = ({
  permissions,
  fallback,
  fallbackReason,
  children,
  currentUserRole = 'member',
  showLoadingSkeleton = true,
  skeletonHeight = "40px"
}) => {
  const { data: permissionResult, isLoading, error } = useMockPermissionCheck(permissions);

  // Simple role-based permission check (mock implementation)
  const hasPermissionByRole = () => {
    // Owner has all permissions
    if (currentUserRole === 'owner') {
      return true;
    }

    // Admin has member management permissions
    if (currentUserRole === 'admin') {
      const requestedResources = Object.keys(permissions);
      const allowedAdminResources = ['member', 'invitation'];
      return requestedResources.some(resource => allowedAdminResources.includes(resource));
    }

    // Members have no special permissions
    return false;
  };

  // Loading state
  if (isLoading && showLoadingSkeleton) {
    return <Skeleton height={skeletonHeight} />;
  }

  // Error state
  if (error) {
    return (
      <Alert status="warning" variant="subtle" size="sm" rounded="md">
        <Text fontSize="sm">权限检查失败，请稍后重试</Text>
      </Alert>
    );
  }

  // Permission check (using mock role-based logic for now)
  const hasPermission = hasPermissionByRole();

  if (!hasPermission) {
    if (fallback) {
      return <>{fallback}</>;
    }

    // Default fallback UI
    return (
      <Box 
        p="3" 
        bg="gray.50" 
        rounded="md" 
        border="1px solid" 
        borderColor="gray.200"
        opacity="0.6"
      >
        <VStack gap="2" align="center">
          <FiLock size="16" color="var(--chakra-colors-gray-500)" />
          <Text fontSize="xs" color="gray.600" textAlign="center">
            {fallbackReason || '权限不足'}
          </Text>
        </VStack>
      </Box>
    );
  }

  return <>{children}</>;
};

// Higher-order component variant for wrapping components
const withPermissionGuard = (
  Component: React.ComponentType<any>,
  permissions: PermissionRequest['permissions'],
  fallbackReason?: string
) => {
  const WrappedComponent = (props: any) => (
    <PermissionGuard permissions={permissions} fallbackReason={fallbackReason}>
      <Component {...props} />
    </PermissionGuard>
  );
  
  WrappedComponent.displayName = `withPermissionGuard(${Component.displayName || Component.name})`;
  
  return WrappedComponent;
};

// Utility function to check permissions without rendering
const checkPermissions = (
  requiredPermissions: PermissionRequest['permissions'],
  currentUserRole: 'owner' | 'admin' | 'member'
): boolean => {
  // Owner has all permissions
  if (currentUserRole === 'owner') {
    return true;
  }

  // Admin has member management permissions
  if (currentUserRole === 'admin') {
    const requestedResources = Object.keys(requiredPermissions);
    const allowedAdminResources = ['member', 'invitation'];
    return requestedResources.some(resource => allowedAdminResources.includes(resource));
  }

  // Members have no special permissions
  return false;
};

// Pre-defined common permission sets
export const PERMISSIONS = {
  MEMBER_CREATE: { member: ['create'] },
  MEMBER_UPDATE: { member: ['update'] },
  MEMBER_DELETE: { member: ['delete'] },
  MEMBER_MANAGE: { member: ['create', 'update', 'delete'] },
  INVITATION_CREATE: { invitation: ['create'] },
  INVITATION_CANCEL: { invitation: ['cancel'] },
  ORGANIZATION_UPDATE: { organization: ['update'] },
  ORGANIZATION_DELETE: { organization: ['delete'] },
} as const;

export { PermissionGuard, withPermissionGuard, checkPermissions };