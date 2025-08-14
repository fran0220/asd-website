import {
  chakra,
  VStack,
  HStack,
  Text,
  Spinner,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Badge,
  Box
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { Suspense } from "react";
import { useAuth } from "@/hooks/useAuth";
import { ParentPaymentView } from "./ParentPaymentView";
import { ProfessionalIncomeView } from "./ProfessionalIncomeView";
import { PermissionGuard } from "./PermissionGuard";
import { useFinancialPermissions } from "../hooks/useFinancialPermissions";
import type { OrganizationWithMembership } from "../types";

interface FinancialManagementTabProps extends HTMLChakraProps<"div"> {
  organizationId: string;
  userRole: 'parent' | 'professional';
  organizationData?: OrganizationWithMembership;
  isLoading?: boolean;
  error?: Error | null;
}

const FinancialManagementTab: FC<FinancialManagementTabProps> = (props) => {
  const { 
    organizationId, 
    userRole, 
    organizationData, 
    isLoading = false, 
    error = null,
    ...rest 
  } = props;

  // Get authenticated user and financial permissions
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const {
    canViewFinancials,
    canManagePayments,
    canViewEarnings,
    canExportData,
    isLoading: permissionsLoading,
    error: permissionsError
  } = useFinancialPermissions({ organizationData });

  // Loading state (including auth and permissions)
  if (isLoading || authLoading || permissionsLoading) {
    return (
      <chakra.div {...rest}>
        <Box textAlign="center" py="12">
          <VStack gap="4">
            <Spinner size="lg" color="blue.500" />
            <Text color="gray.500">
              {authLoading ? '验证用户身份...' : 
               permissionsLoading ? '检查权限...' : 
               '加载财务数据...'}
            </Text>
          </VStack>
        </Box>
      </chakra.div>
    );
  }

  // Error state (including permissions errors)
  if (error || permissionsError) {
    const errorToShow = permissionsError || error;
    return (
      <chakra.div {...rest}>
        <Alert status="error" variant="subtle" rounded="md">
          <AlertIcon />
          <VStack align="start" gap="1">
            <AlertTitle>
              {permissionsError ? '权限验证失败' : '加载失败'}
            </AlertTitle>
            <AlertDescription>
              {errorToShow?.message || '无法加载财务数据，请稍后重试'}
            </AlertDescription>
          </VStack>
        </Alert>
      </chakra.div>
    );
  }

  // Authentication check
  if (!isAuthenticated) {
    return (
      <chakra.div {...rest}>
        <Alert status="warning" variant="subtle" rounded="md">
          <AlertIcon />
          <VStack align="start" gap="1">
            <AlertTitle>需要登录</AlertTitle>
            <AlertDescription>
              请先登录以访问财务管理功能。
            </AlertDescription>
          </VStack>
        </Alert>
      </chakra.div>
    );
  }

  // Permission check - use actual financial permissions
  if (!canViewFinancials) {
    return (
      <chakra.div {...rest}>
        <Alert status="warning" variant="subtle" rounded="md">
          <AlertIcon />
          <VStack align="start" gap="1">
            <AlertTitle>权限不足</AlertTitle>
            <AlertDescription>
              您没有访问财务管理功能的权限。请联系组织管理员。
            </AlertDescription>
          </VStack>
        </Alert>
      </chakra.div>
    );
  }

  return (
    <chakra.div {...rest}>
      <VStack align="start" gap="6" w="full">
        {/* Header */}
        <HStack justify="space-between" align="center" w="full">
          <VStack align="start" gap="1">
            <HStack gap="3" align="center">
              <Text fontSize="2xl" fontWeight="700" color="gray.800">
                财务管理
              </Text>
              <Badge
                colorPalette={userRole === 'parent' ? 'blue' : 'green'}
                variant="subtle"
                size="sm"
              >
                {userRole === 'parent' ? '家长视图' : '专业人员视图'}
              </Badge>
            </HStack>
            <Text color="gray.600" fontSize="md">
              {userRole === 'parent' 
                ? '管理您的支付订单和历史记录'
                : '查看您的收入统计和明细信息'
              }
            </Text>
          </VStack>
        </HStack>

        {/* Role-based content */}
        <Box w="full">
          <Suspense fallback={
            <Box textAlign="center" py="8">
              <VStack gap="3">
                <Spinner size="md" color="blue.500" />
                <Text color="gray.500" fontSize="sm">加载中...</Text>
              </VStack>
            </Box>
          }>
            {userRole === 'parent' ? (
              <ParentPaymentView
                organizationId={organizationId}
                currentUserId={user?.id || ''}
                canManagePayments={canManagePayments}
                canExportData={canExportData}
              />
            ) : (
              <ProfessionalIncomeView
                organizationId={organizationId}
                currentUserId={user?.id || ''}
                canViewEarnings={canViewEarnings}
                canExportData={canExportData}
              />
            )}
          </Suspense>
        </Box>
      </VStack>
    </chakra.div>
  );
};

export { FinancialManagementTab };