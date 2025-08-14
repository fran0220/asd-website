import {
  chakra,
  SimpleGrid,
  VStack,
  Text,
  Spinner,
  Alert,
  Box,
  Button
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FiPlus, FiUsers } from "react-icons/fi";
import { OrganizationCard } from "./OrganizationCard";
import type { OrganizationWithMembership } from "../types";

interface OrganizationListProps extends HTMLChakraProps<"div"> {
  organizations: OrganizationWithMembership[];
  isLoading?: boolean;
  error?: Error | null;
  selectedOrganizationId?: string | null;
  hoveredOrganizationId?: string | null;
  onNavigate: (organizationId: string) => void;
  onHover?: (organizationId: string | null) => void;
  onCreateOrganization?: () => void;
}

const OrganizationList: FC<OrganizationListProps> = (props) => {
  const {
    organizations,
    isLoading = false,
    error = null,
    selectedOrganizationId = null,
    hoveredOrganizationId = null,
    onNavigate,
    onHover,
    onCreateOrganization,
    ...rest
  } = props;

  // Loading state
  if (isLoading) {
    return (
      <Box textAlign="center" py="8" {...rest}>
        <VStack gap="4">
          <Spinner size="lg" color="blue.500" />
          <Text color="gray.500">加载组织列表...</Text>
        </VStack>
      </Box>
    );
  }

  // Error state
  if (error) {
    return (
      <Alert status="error" variant="subtle" rounded="md" {...rest}>
        <VStack align="start" gap="1">
          <Text fontWeight="600">加载失败</Text>
          <Text fontSize="sm">
            {error.message || '无法获取组织列表，请稍后重试'}
          </Text>
        </VStack>
      </Alert>
    );
  }

  // Empty state
  if (organizations.length === 0) {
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
              暂无组织
            </Text>
            <Text color="gray.500" fontSize="sm" maxW="md">
              您还没有加入任何组织。创建新组织或等待邀请来开始协作。
            </Text>
          </VStack>

          {onCreateOrganization && (
            <Button
              colorPalette="blue"
              leftIcon={<FiPlus />}
              onClick={onCreateOrganization}
              size="sm"
            >
              创建组织
            </Button>
          )}
        </VStack>
      </Box>
    );
  }

  // Organization grid
  return (
    <chakra.div {...rest}>
      <SimpleGrid 
        columns={{ base: 1, md: 2, lg: 1, xl: 2 }}
        gap="4"
        w="full"
      >
        {organizations.map((org) => (
          <OrganizationCard
            key={org.organization.id}
            organization={org}
            onNavigate={onNavigate}
            isActive={selectedOrganizationId === org.organization.id}
            isHovered={hoveredOrganizationId === org.organization.id}
            onHover={onHover}
          />
        ))}
      </SimpleGrid>

      {/* Create Organization Button */}
      {onCreateOrganization && organizations.length > 0 && (
        <Box mt="6" textAlign="center">
          <Button
            variant="outline"
            leftIcon={<FiPlus />}
            onClick={onCreateOrganization}
            size="sm"
          >
            创建新组织
          </Button>
        </Box>
      )}
    </chakra.div>
  );
};

export { OrganizationList };