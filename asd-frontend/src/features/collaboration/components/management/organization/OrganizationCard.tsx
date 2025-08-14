import {
  chakra,
  Card,
  CardBody,
  HStack,
  VStack,
  Text,
  Avatar,
  Badge,
  Box
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FiUsers, FiCalendar } from "react-icons/fi";
import type { OrganizationWithMembership } from "../types";

interface OrganizationCardProps extends HTMLChakraProps<"div"> {
  organization: OrganizationWithMembership;
  onNavigate: (organizationId: string) => void;
  isActive?: boolean;
  isHovered?: boolean;
  onHover?: (organizationId: string | null) => void;
}

const getRoleColor = (role: string) => {
  switch (role) {
    case 'owner':
      return 'red';
    case 'admin':
      return 'orange';
    case 'member':
      return 'blue';
    default:
      return 'gray';
  }
};

const getRoleLabel = (role: string) => {
  switch (role) {
    case 'owner':
      return '组织者';
    case 'admin':
      return '管理员';
    case 'member':
      return '成员';
    default:
      return role;
  }
};

const OrganizationCard: FC<OrganizationCardProps> = (props) => {
  const { 
    organization, 
    onNavigate, 
    isActive = false,
    isHovered = false,
    onHover,
    ...rest 
  } = props;

  const handleClick = () => {
    onNavigate(organization.organization.id);
  };

  const handleMouseEnter = () => {
    onHover?.(organization.organization.id);
  };

  const handleMouseLeave = () => {
    onHover?.(null);
  };

  return (
    <Card 
      variant={isActive ? "elevated" : "outline"}
      cursor="pointer"
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      transition="all 0.2s"
      _hover={{ 
        transform: "translateY(-2px)",
        shadow: "lg"
      }}
      bg={isHovered ? "gray.50" : "white"}
      borderColor={isActive ? "blue.500" : "gray.200"}
      {...rest}
    >
      <CardBody>
        <HStack gap="4" align="center">
          {/* Organization Avatar */}
          <Avatar
            size="lg"
            src={organization.organization.logo}
            name={organization.organization.name}
            bg="blue.500"
            color="white"
          />

          {/* Organization Info */}
          <VStack align="start" gap="2" flex="1">
            <HStack justify="space-between" w="full">
              <Text 
                fontWeight="600" 
                fontSize="lg"
                isTruncated
                maxW="200px"
              >
                {organization.organization.name}
              </Text>
              
              <Badge 
                colorPalette={getRoleColor(organization.membership.role)}
                variant="subtle"
                size="sm"
              >
                {getRoleLabel(organization.membership.role)}
              </Badge>
            </HStack>

            {/* Organization Details */}
            <VStack align="start" gap="1" w="full">
              <HStack gap="2" color="gray.500">
                <FiUsers size="14" />
                <Text fontSize="sm">
                  组织 ID: {organization.organization.id.slice(0, 8)}...
                </Text>
              </HStack>
              
              <HStack gap="2" color="gray.500">
                <FiCalendar size="14" />
                <Text fontSize="sm">
                  加入时间: {new Date(organization.membership.joinedAt).toLocaleDateString('zh-CN')}
                </Text>
              </HStack>
            </VStack>

            {/* Additional Metadata */}
            {organization.organization.metadata && (
              <Box>
                <Text fontSize="xs" color="gray.400" isTruncated>
                  {organization.organization.slug}
                </Text>
              </Box>
            )}
          </VStack>
        </HStack>

        {/* Active Indicator */}
        {isActive && (
          <Box
            position="absolute"
            top="0"
            right="0"
            w="3"
            h="3"
            bg="blue.500"
            rounded="full"
            m="2"
          />
        )}
      </CardBody>
    </Card>
  );
};

export { OrganizationCard };