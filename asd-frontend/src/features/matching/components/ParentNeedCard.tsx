import { chakra, Card, Badge, HStack, VStack, Text, Icon, Button } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FiMapPin, FiDollarSign, FiClock, FiUser, FiAlertCircle, FiMessageCircle } from "react-icons/fi";
import type { ParentNeedCard as ParentNeedCardData } from "../types";

interface ParentNeedCardProps extends HTMLChakraProps<"div"> {
  parentNeed: ParentNeedCardData;
  onCardClick?: (id: string) => void;
  onChatClick?: (targetUser: { id: string; name: string; avatar?: string; role: 'parent' }) => void;
}

const ParentNeedCard: FC<ParentNeedCardProps> = (props) => {
  const { parentNeed, onCardClick, onChatClick, ...rest } = props;

  const handleClick = () => {
    if (onCardClick) {
      onCardClick(parentNeed.id);
    }
  };

  const handleChatClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onChatClick) {
      onChatClick({
        id: parentNeed.parentId,
        name: parentNeed.parentName,
        avatar: parentNeed.parentAvatar,
        role: 'parent'
      });
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'high': return 'red';
      case 'medium': return 'yellow';
      case 'low': return 'green';
      default: return 'gray';
    }
  };

  const getUrgencyText = (urgency: string) => {
    switch (urgency) {
      case 'high': return '紧急';
      case 'medium': return '一般';
      case 'low': return '不急';
      default: return urgency;
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return '刚刚发布';
    if (diffInHours < 24) return `${diffInHours}小时前`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}天前`;
    return date.toLocaleDateString('zh-CN');
  };

  return (
    <chakra.div {...rest}>
      <Card.Root 
        as="button"
        p="4" 
        cursor="pointer"
        transition="all 0.2s"
        _hover={{
          transform: "translateY(-2px)",
          shadow: "lg"
        }}
        onClick={handleClick}
        w="full"
        textAlign="left"
      >
        <VStack align="start" gap="3">
          {/* Header with Need Title */}
          <VStack align="start" gap="1" w="full">
            <Text fontWeight="600" fontSize="lg" lineClamp={2}>
              {parentNeed.needTitle}
            </Text>
            <Text fontSize="sm" color="gray.500">
              {formatTimeAgo(parentNeed.createdAt)}
            </Text>
          </VStack>

          {/* Parent and Child Info */}
          <HStack gap="2">
            <Icon color="gray.500" boxSize="4">
              <FiUser />
            </Icon>
            <Text fontSize="sm" color="gray.600">
              {parentNeed.parentName} · 孩子{parentNeed.childAge}岁
            </Text>
          </HStack>

          {/* Location */}
          <HStack gap="2">
            <Icon color="gray.500" boxSize="4">
              <FiMapPin />
            </Icon>
            <Text fontSize="sm" color="gray.600">
              {parentNeed.location}
            </Text>
          </HStack>

          {/* Budget */}
          <HStack gap="2">
            <Icon color="gray.500" boxSize="4">
              <FiDollarSign />
            </Icon>
            <Text fontSize="sm" color="gray.600">
              预算: ¥{parentNeed.budget}/小时
            </Text>
          </HStack>

          {/* Description if available */}
          {parentNeed.description && (
            <Text fontSize="sm" color="gray.600" lineClamp={2}>
              {parentNeed.description}
            </Text>
          )}

          {/* Footer with Service Type, Urgency, and Chat Button */}
          <HStack justify="space-between" w="full" align="center">
            <HStack gap="2">
              <Badge 
                colorPalette={
                  parentNeed.serviceType === 'online' ? 'green' :
                  parentNeed.serviceType === 'offline' ? 'blue' : 'purple'
                }
                variant="outline"
                size="sm"
              >
                {parentNeed.serviceType === 'online' ? '线上服务' :
                 parentNeed.serviceType === 'offline' ? '线下服务' : '线上线下'}
              </Badge>

              <HStack gap="1">
                <Icon color={`${getUrgencyColor(parentNeed.urgency)}.500`} boxSize="3">
                  <FiAlertCircle />
                </Icon>
                <Badge 
                  colorPalette={getUrgencyColor(parentNeed.urgency)} 
                  variant="subtle" 
                  size="sm"
                >
                  {getUrgencyText(parentNeed.urgency)}
                </Badge>
              </HStack>
            </HStack>

            <Button
              size={{ base: "xs", md: "sm" }}
              variant="outline"
              colorPalette="blue"
              onClick={handleChatClick}
              aria-label="聊天咨询"
              _hover={{
                transform: "scale(1.05)",
                shadow: "sm"
              }}
            >
              <Icon boxSize={{ base: "3", md: "4" }}>
                <FiMessageCircle />
              </Icon>
              <Text display={{ base: "none", sm: "block" }}>联系家长</Text>
            </Button>
          </HStack>
        </VStack>
      </Card.Root>
    </chakra.div>
  );
};

export { ParentNeedCard };