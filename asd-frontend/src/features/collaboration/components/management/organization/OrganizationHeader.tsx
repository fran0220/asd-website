import {
  VStack,
  HStack,
  Box,
  Heading,
  Text,
  Badge
} from "@chakra-ui/react";
import type { FC } from "react";
import type { OrganizationWithMembership } from "../types";

interface OrganizationHeaderProps {
  organizationData: OrganizationWithMembership;
}

const OrganizationHeader: FC<OrganizationHeaderProps> = ({ organizationData }) => {
  const { organization, membership } = organizationData;

  return (
    <VStack align="start" gap="4" mb="8">
      <HStack gap="4" align="center">
        <Box
          w="16"
          h="16"
          bg="blue.500"
          rounded="full"
          display="flex"
          alignItems="center"
          justifyContent="center"
          color="white"
          fontWeight="600"
          fontSize="xl"
          backgroundImage={organization.logo ? `url(${organization.logo})` : undefined}
          backgroundSize="cover"
          backgroundPosition="center"
        >
          {!organization.logo && organization.name.charAt(0).toUpperCase()}
        </Box>
        
        <VStack align="start" gap="1">
          <HStack gap="3" align="center">
            <Heading as="h1" size="xl" fontWeight="700">
              {organization.name}
            </Heading>
            <Badge
              colorPalette={
                membership.role === 'owner' ? 'red' : 
                membership.role === 'admin' ? 'orange' : 'blue'
              }
              variant="subtle"
              size="sm"
            >
              {membership.role === 'owner' ? '组织者' :
               membership.role === 'admin' ? '管理员' : '成员'}
            </Badge>
          </HStack>
          
          <Text color="gray.600" fontSize="lg">
            组织工作空间 - 协作管理中心
          </Text>
          
          {organization.metadata?.description && (
            <Text color="gray.500" fontSize="sm" maxW="500px">
              {organization.metadata.description}
            </Text>
          )}
        </VStack>
      </HStack>
    </VStack>
  );
};

export { OrganizationHeader };