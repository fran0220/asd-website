import { chakra, HStack, Avatar, Text, Badge, IconButton } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FiUser, FiUserPlus } from "react-icons/fi";
import type { ChatTab } from "../../types";

interface ChatHeaderProps extends HTMLChakraProps<"div"> {
  tab: ChatTab;
  hasInviteSent: boolean;
  onOpenProfile: () => void;
  onOpenInvite: () => void;
}

const ChatHeader: FC<ChatHeaderProps> = (props) => {
  const { tab, hasInviteSent, onOpenProfile, onOpenInvite, ...rest } = props;

  return (
    <chakra.div {...rest}>
      <HStack 
        p="3" 
        borderBottomWidth="1px" 
        borderBottomColor="gray.200" 
        bg="gray.50"
        justify="space-between"
      >
        {/* User Info */}
        <HStack gap="3" flex="1" minW="0">
          <Avatar.Root size="sm">
            <Avatar.Image src={tab.targetUserInfo.avatar} alt={tab.targetUserInfo.name} />
            <Avatar.Fallback>{tab.targetUserInfo.name.charAt(0)}</Avatar.Fallback>
          </Avatar.Root>
          
          <Box flex="1" minW="0">
            <Text fontWeight="600" fontSize="sm" lineClamp={1}>
              {tab.targetUserInfo.name}
            </Text>
            <HStack gap="1">
              <Badge 
                colorPalette={tab.targetUserInfo.role === 'professional' ? 'blue' : 'green'} 
                variant="subtle" 
                size="sm"
              >
                {tab.targetUserInfo.role === 'professional' ? '专业人员' : '家长'}
              </Badge>
              {tab.onlineStatus === 'online' && (
                <Badge colorPalette="green" variant="solid" size="sm">
                  在线
                </Badge>
              )}
            </HStack>
          </Box>
        </HStack>

        {/* Action Buttons */}
        <HStack gap="1">
          <IconButton
            size="sm"
            variant="ghost"
            onClick={onOpenProfile}
            aria-label="查看用户资料"
          >
            <FiUser />
          </IconButton>
          
          {!hasInviteSent && (
            <IconButton
              size="sm"
              variant="ghost"
              colorScheme="blue"
              onClick={onOpenInvite}
              aria-label="发起合作邀请"
            >
              <FiUserPlus />
            </IconButton>
          )}
        </HStack>
      </HStack>
    </chakra.div>
  );
};

export { ChatHeader };