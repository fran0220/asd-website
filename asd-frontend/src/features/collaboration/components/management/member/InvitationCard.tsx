import {
  chakra,
  Card,
  CardBody,
  VStack,
  HStack,
  Text,
  Avatar,
  Badge,
  Button,
  Box
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FiCheck, FiX, FiClock, FiMail, FiUser } from "react-icons/fi";
import type { InvitationWithDetails } from "../types";

interface InvitationCardProps extends HTMLChakraProps<"div"> {
  invitation: InvitationWithDetails;
  type: 'received' | 'sent';
  onAccept?: (invitationId: string) => void;
  onReject?: (invitationId: string) => void;
  onCancel?: (invitationId: string) => void;
  isLoading?: boolean;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'pending':
      return 'orange';
    case 'accepted':
      return 'green';
    case 'declined':
      return 'red';
    case 'cancelled':
      return 'gray';
    default:
      return 'gray';
  }
};

const getStatusLabel = (status: string) => {
  switch (status) {
    case 'pending':
      return '待处理';
    case 'accepted':
      return '已接受';
    case 'declined':
      return '已拒绝';
    case 'cancelled':
      return '已取消';
    default:
      return status;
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

const InvitationCard: FC<InvitationCardProps> = (props) => {
  const {
    invitation,
    type,
    onAccept,
    onReject,
    onCancel,
    isLoading = false,
    ...rest
  } = props;

  const isExpired = new Date(invitation.expiresAt) < new Date();
  const isPending = invitation.status === 'pending';
  const canAcceptOrReject = type === 'received' && isPending && !isExpired;
  const canCancel = type === 'sent' && isPending && !isExpired;

  return (
    <Card 
      variant="outline" 
      {...rest}
      opacity={isExpired || invitation.status !== 'pending' ? 0.7 : 1}
    >
      <CardBody>
        <VStack align="stretch" gap="4">
          {/* Header */}
          <HStack justify="space-between" align="start">
            <HStack gap="3">
              <Avatar
                size="md"
                src={invitation.organization.logo}
                name={invitation.organization.name}
                bg="blue.500"
                color="white"
              />
              
              <VStack align="start" gap="1">
                <Text fontWeight="600" fontSize="md">
                  {invitation.organization.name}
                </Text>
                <HStack gap="2">
                  <Badge 
                    colorPalette="blue" 
                    variant="subtle"
                    size="sm"
                  >
                    {getRoleLabel(invitation.role)}
                  </Badge>
                  <Badge 
                    colorPalette={getStatusColor(invitation.status)}
                    variant="subtle"
                    size="sm"
                  >
                    {getStatusLabel(invitation.status)}
                  </Badge>
                </HStack>
              </VStack>
            </HStack>

            {/* Expiration indicator */}
            {isExpired && (
              <Badge colorPalette="red" variant="solid" size="sm">
                已过期
              </Badge>
            )}
          </HStack>

          {/* Invitation Details */}
          <VStack align="start" gap="2">
            <HStack gap="2" color="gray.600">
              <FiMail size="14" />
              <Text fontSize="sm">
                邀请邮箱: {invitation.email}
              </Text>
            </HStack>

            <HStack gap="2" color="gray.600">
              <FiUser size="14" />
              <Text fontSize="sm">
                {type === 'received' 
                  ? `邀请人: ${invitation.inviter.user.name} (${invitation.inviter.user.email})`
                  : `邀请对象: ${invitation.email}`
                }
              </Text>
            </HStack>

            <HStack gap="2" color="gray.600">
              <FiClock size="14" />
              <Text fontSize="sm">
                创建时间: {new Date(invitation.createdAt).toLocaleDateString('zh-CN')}
              </Text>
            </HStack>

            {!isExpired && (
              <HStack gap="2" color="gray.600">
                <FiClock size="14" />
                <Text fontSize="sm">
                  到期时间: {new Date(invitation.expiresAt).toLocaleDateString('zh-CN')}
                </Text>
              </HStack>
            )}
          </VStack>

          {/* Action Buttons */}
          {canAcceptOrReject && (
            <HStack gap="2">
              <Button
                size="sm"
                colorPalette="green"
                leftIcon={<FiCheck />}
                onClick={() => onAccept?.(invitation.id)}
                loading={isLoading}
                disabled={isLoading}
                flex="1"
              >
                接受邀请
              </Button>
              <Button
                size="sm"
                variant="outline"
                colorPalette="red"
                leftIcon={<FiX />}
                onClick={() => onReject?.(invitation.id)}
                loading={isLoading}
                disabled={isLoading}
                flex="1"
              >
                拒绝邀请
              </Button>
            </HStack>
          )}

          {canCancel && (
            <HStack>
              <Button
                size="sm"
                variant="outline"
                colorPalette="gray"
                leftIcon={<FiX />}
                onClick={() => onCancel?.(invitation.id)}
                loading={isLoading}
                disabled={isLoading}
              >
                取消邀请
              </Button>
            </HStack>
          )}

          {/* Status message for non-pending invitations */}
          {!isPending && (
            <Box p="3" bg="gray.50" rounded="md">
              <Text fontSize="sm" color="gray.600">
                {invitation.status === 'accepted' && '此邀请已被接受'}
                {invitation.status === 'declined' && '此邀请已被拒绝'}
                {invitation.status === 'cancelled' && '此邀请已被取消'}
              </Text>
            </Box>
          )}

          {/* Expired message */}
          {isExpired && isPending && (
            <Box p="3" bg="red.50" rounded="md" border="1px solid" borderColor="red.200">
              <Text fontSize="sm" color="red.700">
                此邀请已过期，无法再进行操作
              </Text>
            </Box>
          )}
        </VStack>
      </CardBody>
    </Card>
  );
};

export { InvitationCard };