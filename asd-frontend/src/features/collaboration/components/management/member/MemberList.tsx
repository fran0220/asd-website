import {
  chakra,
  SimpleGrid,
  VStack,
  Text,
  Box
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FiUsers } from "react-icons/fi";
import { MemberCard } from "./MemberCard";
import type { MemberWithUser } from "../types";

interface MemberListProps extends HTMLChakraProps<"div"> {
  members: MemberWithUser[];
  currentUserRole?: 'owner' | 'admin' | 'member';
  onUpdateMemberRole?: (memberId: string, newRole: 'admin' | 'member') => void;
  onRemoveMember?: (memberId: string) => void;
  pendingActions?: Set<string>;
  emptyStateMessage?: string;
  emptyStateDescription?: string;
}

const MemberList: FC<MemberListProps> = (props) => {
  const {
    members,
    currentUserRole = 'member',
    onUpdateMemberRole,
    onRemoveMember,
    pendingActions = new Set(),
    emptyStateMessage = "暂无成员",
    emptyStateDescription = "组织暂无成员信息",
    ...rest
  } = props;

  // Empty state
  if (members.length === 0) {
    return (
      <Box textAlign="center" py="12" {...rest}>
        <VStack gap="4">
          <Box 
            p="4" 
            bg="gray.100" 
            rounded="full"
            display="inline-flex"
          >
            <FiUsers size="32" color="var(--chakra-colors-gray-500)" />
          </Box>
          
          <VStack gap="2">
            <Text fontWeight="600" fontSize="lg">
              {emptyStateMessage}
            </Text>
            <Text color="gray.500" fontSize="sm" maxW="md" textAlign="center">
              {emptyStateDescription}
            </Text>
          </VStack>
        </VStack>
      </Box>
    );
  }

  // Check if user has management permissions
  const canManageMembers = currentUserRole === 'owner' || currentUserRole === 'admin';

  return (
    <chakra.div {...rest}>
      <SimpleGrid 
        columns={{ base: 1, lg: 2, xl: 3 }}
        gap="4"
        w="full"
      >
        {members.map((member) => (
          <MemberCard
            key={member.id}
            member={member}
            currentUserRole={currentUserRole}
            canManage={canManageMembers}
            onUpdateRole={onUpdateMemberRole}
            onRemove={onRemoveMember}
            isLoading={pendingActions.has(member.id)}
          />
        ))}
      </SimpleGrid>
    </chakra.div>
  );
};

export { MemberList };