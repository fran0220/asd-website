import {
  chakra,
  Container,
  Grid,
  GridItem,
  VStack,
  HStack,
  Heading,
  Text,
  Box,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  useToast
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC, useCallback, useEffect } from "react";
import { FiHome, FiUsers } from "react-icons/fi";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { OrganizationList } from "@/features/collaboration/components/OrganizationList";
import { InvitationDashboard } from "@/features/collaboration/components/InvitationDashboard";
import { 
  useListOrganizations, 
  useListInvitations,
  useAcceptInvitation,
  useRejectInvitation,
  useCancelInvitation,
  useSetActiveOrganization
} from "@/features/collaboration/api";
import { 
  useCollaborationStore,
  useSelectedOrganization,
  useHoveredOrganization,
  usePendingActions,
  useInvitationFilter
} from "@/features/collaboration/store/collaborationStore";

type CollaborationPageProps = HTMLChakraProps<"div">

const CollaborationPage: FC<CollaborationPageProps> = (props) => {
  const { ...rest } = props;
  
  const navigate = useNavigate();
  const toast = useToast();
  
  // Store state
  const selectedOrganizationId = useSelectedOrganization();
  const hoveredOrganizationId = useHoveredOrganization();
  const pendingActions = usePendingActions();
  const invitationFilter = useInvitationFilter();
  
  // Store actions
  const {
    setSelectedOrganization,
    setHoveredOrganization,
    addPendingAction,
    removePendingAction,
    setError,
    clearError
  } = useCollaborationStore();
  
  // API queries
  const { 
    data: organizationsData, 
    isLoading: isOrganizationsLoading, 
    error: organizationsError 
  } = useListOrganizations();
  
  const { 
    data: invitationsData, 
    isLoading: isInvitationsLoading, 
    error: invitationsError 
  } = useListInvitations();
  
  // Mutations
  const acceptInvitationMutation = useAcceptInvitation();
  const rejectInvitationMutation = useRejectInvitation();
  const cancelInvitationMutation = useCancelInvitation();
  const setActiveOrganizationMutation = useSetActiveOrganization();

  // Handle organization navigation
  const handleOrganizationNavigate = useCallback(async (organizationId: string) => {
    try {
      addPendingAction(`nav-${organizationId}`);
      
      // Set active organization
      await setActiveOrganizationMutation.mutateAsync({ organizationId });
      
      // Update selection
      setSelectedOrganization(organizationId);
      
      // Navigate to organization workspace
      navigate(`/app/organization/${organizationId}`);
      
      toast({
        title: "进入工作空间",
        description: "正在加载组织工作空间",
        status: "success",
        duration: 2000,
        isClosable: true,
      });
      
    } catch (error) {
      const message = error instanceof Error ? error.message : '切换组织失败';
      setError(message);
      toast({
        title: "切换失败",
        description: message,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      removePendingAction(`nav-${organizationId}`);
    }
  }, [addPendingAction, removePendingAction, setSelectedOrganization, setActiveOrganizationMutation, setError, toast]);

  // Handle invitation actions
  const handleAcceptInvitation = useCallback(async (invitationId: string) => {
    try {
      addPendingAction(invitationId);
      await acceptInvitationMutation.mutateAsync({ invitationId });
      
      toast({
        title: "邀请已接受",
        description: "您已成功接受组织邀请",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : '接受邀请失败';
      toast({
        title: "操作失败",
        description: message,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      removePendingAction(invitationId);
    }
  }, [addPendingAction, removePendingAction, acceptInvitationMutation, toast]);

  const handleRejectInvitation = useCallback(async (invitationId: string) => {
    try {
      addPendingAction(invitationId);
      await rejectInvitationMutation.mutateAsync({ invitationId });
      
      toast({
        title: "邀请已拒绝",
        description: "您已拒绝此组织邀请",
        status: "info",
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : '拒绝邀请失败';
      toast({
        title: "操作失败",
        description: message,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      removePendingAction(invitationId);
    }
  }, [addPendingAction, removePendingAction, rejectInvitationMutation, toast]);

  const handleCancelInvitation = useCallback(async (invitationId: string) => {
    try {
      addPendingAction(invitationId);
      await cancelInvitationMutation.mutateAsync({ invitationId });
      
      toast({
        title: "邀请已取消",
        description: "您已成功取消此邀请",
        status: "info",
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : '取消邀请失败';
      toast({
        title: "操作失败",
        description: message,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      removePendingAction(invitationId);
    }
  }, [addPendingAction, removePendingAction, cancelInvitationMutation, toast]);

  // Handle organization creation (placeholder)
  const handleCreateOrganization = useCallback(() => {
    toast({
      title: "功能开发中",
      description: "创建组织功能将在后续版本中提供",
      status: "info",
      duration: 3000,
      isClosable: true,
    });
  }, [toast]);

  // Error handling effect
  useEffect(() => {
    if (organizationsError || invitationsError) {
      const error = organizationsError || invitationsError;
      const message = error?.message || '数据加载失败';
      setError(message);
    } else {
      clearError();
    }
  }, [organizationsError, invitationsError, setError, clearError]);

  // Separate received and sent invitations
  const allInvitations = invitationsData?.invitations || [];
  const receivedInvitations = allInvitations.filter(inv => 
    inv.inviter.user.email !== 'current@example.com' // Mock current user email
  );
  const sentInvitations = allInvitations.filter(inv => 
    inv.inviter.user.email === 'current@example.com' // Mock current user email
  );

  return (
    <chakra.div {...rest}>
      <Container maxW="7xl" py={{ base: "6", md: "8" }}>
        {/* Breadcrumb Navigation */}
        <Breadcrumb mb="6">
          <BreadcrumbItem>
            <BreadcrumbLink as={RouterLink} to="/app">
              <HStack gap="1">
                <FiHome size="16" />
                <Text fontSize="sm">首页</Text>
              </HStack>
            </BreadcrumbLink>
          </BreadcrumbItem>
          
          <BreadcrumbItem isCurrentPage>
            <BreadcrumbLink>
              <HStack gap="1">
                <FiUsers size="16" />
                <Text fontSize="sm">合作</Text>
              </HStack>
            </BreadcrumbLink>
          </BreadcrumbItem>
        </Breadcrumb>

        {/* Page Header */}
        <VStack align="start" gap="4" mb="8">
          <Heading as="h1" size="xl" fontWeight="700">
            合作中心
          </Heading>
          <Text color="gray.600" fontSize="lg">
            管理您的组织协作和邀请
          </Text>
        </VStack>

        {/* Main Content Grid */}
        <Grid 
          templateColumns={{ base: "1fr", lg: "2fr 1fr" }}
          gap={{ base: "6", lg: "8" }}
          alignItems="start"
        >
          {/* Left Column: Organizations */}
          <GridItem>
            <VStack align="stretch" gap="6">
              <Box>
                <HStack justify="space-between" mb="4">
                  <Heading as="h2" size="lg" fontWeight="600">
                    我的合作组织
                  </Heading>
                </HStack>
                
                <OrganizationList
                  organizations={organizationsData?.organizations || []}
                  isLoading={isOrganizationsLoading}
                  error={organizationsError}
                  selectedOrganizationId={selectedOrganizationId}
                  hoveredOrganizationId={hoveredOrganizationId}
                  onNavigate={handleOrganizationNavigate}
                  onHover={setHoveredOrganization}
                  onCreateOrganization={handleCreateOrganization}
                />
              </Box>
            </VStack>
          </GridItem>

          {/* Right Column: Invitations Dashboard */}
          <GridItem>
            <VStack align="stretch" gap="6">
              <Box>
                <HStack justify="space-between" mb="4">
                  <Heading as="h2" size="lg" fontWeight="600">
                    邀请管理
                  </Heading>
                </HStack>
                
                <InvitationDashboard
                  receivedInvitations={receivedInvitations}
                  sentInvitations={sentInvitations}
                  isLoading={isInvitationsLoading}
                  error={invitationsError}
                  onAccept={handleAcceptInvitation}
                  onReject={handleRejectInvitation}
                  onCancel={handleCancelInvitation}
                  pendingActions={pendingActions}
                />
              </Box>
            </VStack>
          </GridItem>
        </Grid>
      </Container>
    </chakra.div>
  );
};

export { CollaborationPage };