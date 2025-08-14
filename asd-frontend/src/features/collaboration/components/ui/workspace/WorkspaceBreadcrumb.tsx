import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  HStack,
  Text
} from "@chakra-ui/react";
import type { FC } from "react";
import { FiHome, FiUsers } from "react-icons/fi";
import { Link as RouterLink } from "react-router-dom";

interface WorkspaceBreadcrumbProps {
  organizationName: string;
}

const WorkspaceBreadcrumb: FC<WorkspaceBreadcrumbProps> = ({ organizationName }) => {
  return (
    <Breadcrumb mb="6">
      <BreadcrumbItem>
        <BreadcrumbLink as={RouterLink} to="/app">
          <HStack gap="1">
            <FiHome size="16" />
            <Text fontSize="sm">首页</Text>
          </HStack>
        </BreadcrumbLink>
      </BreadcrumbItem>
      
      <BreadcrumbItem>
        <BreadcrumbLink as={RouterLink} to="/app/collaboration">
          <HStack gap="1">
            <FiUsers size="16" />
            <Text fontSize="sm">合作</Text>
          </HStack>
        </BreadcrumbLink>
      </BreadcrumbItem>
      
      <BreadcrumbItem isCurrentPage>
        <BreadcrumbLink>
          <Text fontSize="sm" isTruncated maxW="200px">
            {organizationName}
          </Text>
        </BreadcrumbLink>
      </BreadcrumbItem>
    </Breadcrumb>
  );
};

export { WorkspaceBreadcrumb };