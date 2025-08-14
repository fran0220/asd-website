import {
  chakra,
  Container
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { 
  useListOrganizations,
  useGetOrganizationMembers
} from "@/features/collaboration/api";
import { MemberManagementTab } from "@/features/collaboration/components/MemberManagementTab";
import { InviteMemberModal } from "@/features/collaboration/components/InviteMemberModal";
import { CourseMarketplaceTab } from "@/features/collaboration/components/CourseMarketplaceTab";
import { FinancialManagementTab } from "@/features/collaboration/components/FinancialManagementTab";
import { WorkspaceBreadcrumb } from "@/features/collaboration/components/WorkspaceBreadcrumb";
import { OrganizationHeader } from "@/features/collaboration/components/OrganizationHeader";
import { WorkspaceTabs } from "@/features/collaboration/components/WorkspaceTabs";
import { WorkspaceBackButton } from "@/features/collaboration/components/WorkspaceBackButton";
import { WorkspaceLoading } from "@/features/collaboration/components/WorkspaceLoading";
import { WorkspaceError } from "@/features/collaboration/components/WorkspaceError";
import { AIInsightsPanel } from "@/features/collaboration/components/AIInsightsPanel";
import { 
  useWorkspaceStore,
  useInviteModalOpen,
  useMemberActionLoading
} from "@/features/collaboration/store/workspaceStore";
import { useMemberManagement } from "@/features/collaboration/hooks/useMemberManagement";

type OrganizationWorkspaceProps = HTMLChakraProps<"div">

const OrganizationWorkspace: FC<OrganizationWorkspaceProps> = (props) => {
  const { organizationId } = useParams<{ organizationId: string }>();
  const navigate = useNavigate();
  const { ...rest } = props;

  // Store state
  const isInviteModalOpen = useInviteModalOpen();
  const memberActionLoading = useMemberActionLoading();
  const { setInviteModalOpen } = useWorkspaceStore();

  // Fetch organizations to get the current organization details
  const {
    data: organizationsData,
    isLoading: isOrganizationsLoading,
    error: organizationsError
  } = useListOrganizations();

  // Fetch organization members
  const {
    data: membersData,
    isLoading: isMembersLoading,
    error: membersError
  } = useGetOrganizationMembers(organizationId || '');

  // Member management handlers
  const {
    handleInviteMember,
    handleInviteMemberSubmit,
    handleUpdateMemberRole,
    handleRemoveMember,
    inviteMemberMutation
  } = useMemberManagement({ organizationId: organizationId || '' });

  // Find the current organization
  const currentOrganization = organizationsData?.organizations.find(
    org => org.organization.id === organizationId
  );

  // Redirect if organization not found or user doesn't have access
  useEffect(() => {
    if (!isOrganizationsLoading && organizationsData && !currentOrganization) {
      navigate('/app/collaboration');
    }
  }, [isOrganizationsLoading, organizationsData, currentOrganization, navigate]);

  // Loading state
  if (isOrganizationsLoading) {
    return <WorkspaceLoading {...rest} />;
  }

  // Error state
  if (organizationsError) {
    return <WorkspaceError error={organizationsError} {...rest} />;
  }

  // Organization not found
  if (!currentOrganization) {
    return <WorkspaceError type="notFound" {...rest} />;
  }

  const { organization, membership } = currentOrganization;

  return (
    <chakra.div {...rest}>
      <Container maxW="7xl" py={{ base: "6", md: "8" }}>
        <WorkspaceBreadcrumb organizationName={organization.name} />
        <WorkspaceBackButton />
        <OrganizationHeader organizationData={currentOrganization} />
        
        <WorkspaceTabs
          memberTab={
            <MemberManagementTab
              organizationId={organizationId || ''}
              members={membersData?.members}
              isLoading={isMembersLoading}
              error={membersError}
              currentUserRole={currentOrganization?.membership.role}
              onInviteMember={handleInviteMember}
              onUpdateMemberRole={handleUpdateMemberRole}
              onRemoveMember={handleRemoveMember}
              pendingActions={memberActionLoading}
            />
          }
          courseTab={
            <CourseMarketplaceTab
              organizationId={organizationId || ''}
              userRole={membership.role === 'owner' || membership.role === 'admin' ? 'professional' : 'parent'}
              currentUserId="current-user-id" // TODO: Get from auth context
              courses={[]} // TODO: Fetch from API
              isLoading={false} // TODO: Connect to actual loading state
              error={null} // TODO: Connect to actual error state
              pendingActions={new Set()} // TODO: Connect to actual pending actions
            />
          }
          financeTab={
            <FinancialManagementTab
              organizationId={organizationId || ''}
              userRole={membership.role === 'owner' || membership.role === 'admin' ? 'professional' : 'parent'}
              organizationData={currentOrganization}
              isLoading={false} // TODO: Connect to actual loading state
              error={null} // TODO: Connect to actual error state
            />
          }
          aiInsightsTab={
            <AIInsightsPanel
              organizationId={organizationId || ''}
              organizationData={organization}
              userRole={membership.role}
              onAnalysisComplete={(analysis) => {
                console.log('AI Analysis completed:', analysis);
              }}
            />
          }
        />

        {/* Invite Member Modal */}
        <InviteMemberModal
          isOpen={isInviteModalOpen}
          onClose={() => setInviteModalOpen(false)}
          organizationId={organizationId || ''}
          organizationName={currentOrganization?.organization.name}
          onInvite={handleInviteMemberSubmit}
          isLoading={inviteMemberMutation.isPending}
        />
      </Container>
    </chakra.div>
  );
};

export { OrganizationWorkspace };