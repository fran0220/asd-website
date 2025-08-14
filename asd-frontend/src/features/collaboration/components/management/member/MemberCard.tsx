import {
  chakra,
  Card,
  CardBody,
  VStack,
  HStack,
  Text,
  Avatar,
  Badge,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  MenuDivider,
  IconButton,
  Box,
  Skeleton
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FiMoreVertical, FiClock, FiMail, FiShield, FiUserX } from "react-icons/fi";
import type { MemberWithUser } from "../types";

interface MemberCardProps extends HTMLChakraProps<"div"> {
  member: MemberWithUser;
  currentUserRole?: 'owner' | 'admin' | 'member';
  canManage?: boolean;
  onUpdateRole?: (memberId: string, newRole: 'admin' | 'member') => void;
  onRemove?: (memberId: string) => void;
  isLoading?: boolean;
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

const MemberCard: FC<MemberCardProps> = (props) => {
  const {
    member,
    currentUserRole = 'member',
    canManage = false,
    onUpdateRole,
    onRemove,
    isLoading = false,
    ...rest
  } = props;

  // Determine if current user can modify this member
  const canModifyMember = canManage && member.role !== 'owner' && member.role !== currentUserRole;
  const canPromoteToAdmin = canModifyMember && member.role === 'member';
  const canDemoteToMember = canModifyMember && member.role === 'admin';
  const canRemoveMember = canManage && member.role !== 'owner';

  if (isLoading) {
    return (
      <Card variant="outline" {...rest}>
        <CardBody>
          <HStack gap="3">
            <Skeleton w="12" h="12" rounded="full" />
            <VStack align="start" gap="2" flex="1">
              <Skeleton h="4" w="32" />
              <Skeleton h="3" w="48" />
              <Skeleton h="5" w="16" />
            </VStack>
            <Skeleton w="8" h="8" rounded="md" />
          </HStack>
        </CardBody>
      </Card>
    );
  }

  return (
    <Card variant="outline" {...rest}>
      <CardBody>
        <HStack justify="space-between" align="start">
          {/* Member Info */}
          <HStack gap="3" flex="1">
            <Avatar
              size="md"
              src={member.user.image}
              name={member.user.name}
              bg="blue.500"
              color="white"
            />
            
            <VStack align="start" gap="1" flex="1" minW="0">
              <Text fontWeight="600" fontSize="md" isTruncated>
                {member.user.name}
              </Text>
              
              <HStack gap="2" color="gray.600" fontSize="sm">
                <FiMail size="12" />
                <Text isTruncated>{member.user.email}</Text>
              </HStack>
              
              <Badge
                colorPalette={getRoleColor(member.role)}
                variant="subtle"
                size="sm"
              >
                {getRoleLabel(member.role)}
              </Badge>
            </VStack>
          </HStack>

          {/* Actions Menu */}
          {(canModifyMember || canRemoveMember) && (
            <Box flexShrink={0}>
              <Menu>
                <MenuButton
                  as={IconButton}
                  icon={<FiMoreVertical />}
                  variant="ghost"
                  size="sm"
                  disabled={isLoading}
                />
                <MenuList>
                  {/* Role Management */}
                  {canPromoteToAdmin && (
                    <MenuItem
                      icon={<FiShield />}
                      onClick={() => onUpdateRole?.(member.id, 'admin')}
                      disabled={isLoading}
                    >
                      升级为管理员
                    </MenuItem>
                  )}
                  
                  {canDemoteToMember && (
                    <MenuItem
                      icon={<FiShield />}
                      onClick={() => onUpdateRole?.(member.id, 'member')}
                      disabled={isLoading}
                    >
                      降级为普通成员
                    </MenuItem>
                  )}
                  
                  {(canPromoteToAdmin || canDemoteToMember) && canRemoveMember && (
                    <MenuDivider />
                  )}
                  
                  {/* Remove Member */}
                  {canRemoveMember && (
                    <MenuItem
                      icon={<FiUserX />}
                      color="red.500"
                      onClick={() => onRemove?.(member.id)}
                      disabled={isLoading || member.role === 'owner'}
                    >
                      移除成员
                    </MenuItem>
                  )}
                </MenuList>
              </Menu>
            </Box>
          )}
        </HStack>

        {/* Member Details */}
        <VStack align="start" gap="2" mt="3" pt="3" borderTop="1px solid" borderColor="gray.100">
          <HStack gap="2" color="gray.500" fontSize="xs">
            <FiClock size="12" />
            <Text>
              加入时间: {new Date(member.createdAt).toLocaleDateString('zh-CN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </Text>
          </HStack>
          
          <HStack gap="2" color="gray.500" fontSize="xs">
            <Text>
              成员 ID: {member.id.slice(0, 8)}...
            </Text>
          </HStack>
        </VStack>

        {/* Special Indicators */}
        {member.role === 'owner' && (
          <Box mt="3" pt="2" borderTop="1px solid" borderColor="gray.100">
            <Text fontSize="xs" color="red.600" fontWeight="500">
              组织创建者，拥有最高权限
            </Text>
          </Box>
        )}
        
        {isLoading && (
          <Box mt="3" pt="2" borderTop="1px solid" borderColor="gray.100">
            <HStack gap="2">
              <Box w="3" h="3" bg="blue.500" rounded="full" 
                   animation="pulse 2s infinite" />
              <Text fontSize="xs" color="blue.600">
                操作处理中...
              </Text>
            </HStack>
          </Box>
        )}
      </CardBody>
    </Card>
  );
};

export { MemberCard };