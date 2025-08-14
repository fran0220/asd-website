import { chakra, VStack } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useState, useRef, useEffect } from "react";
import type { ChatTab as ChatTabData } from "../types";
import { ChatHeader } from "./chat/ChatHeader";
import { ChatMessagesList } from "./chat/ChatMessagesList";
import { ChatInput } from "./chat/ChatInput";
import { UserProfileModal } from "./UserProfileModal";
import { CollaborationInviteModal } from "./CollaborationInviteModal";
import { useChatMessages, useSendMessage } from "../api";
import { useChatTabsStore } from "../store/chatTabsStore";

interface ChatTabProps extends HTMLChakraProps<"div"> {
  tab: ChatTabData;
}


const ChatTab: FC<ChatTabProps> = (props) => {
  const { tab, ...rest } = props;
  
  const [chatId, setChatId] = useState<string>('');
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  // State management
  const { profileModalOpen, setProfileModalOpen, inviteSentStatus } = useChatTabsStore();
  const isProfileModalOpen = profileModalOpen[tab.id] || false;
  const hasInviteSent = inviteSentStatus[tab.id] || false;
  
  // Local state for invite modal
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  
  // API hooks
  const sendMessageMutation = useSendMessage();
  const { 
    data: messagesData, 
    isLoading, 
    error: messagesError 
  } = useChatMessages(chatId);
  
  const messages = messagesData?.messages || [];
  const isSending = sendMessageMutation.isPending;

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [messages]);

  // Initialize chat conversation
  useEffect(() => {
    // Generate a consistent chat ID based on the tab
    const generatedChatId = `chat-${tab.targetUserInfo.id}-${tab.id}`;
    setChatId(generatedChatId);
    
    // In a real app, you might need to create the conversation first
    // createChatMutation.mutate({ targetUserId: tab.targetUserInfo.id });
  }, [tab.id, tab.targetUserInfo.id]);

  const handleSendMessage = async (content: string) => {
    if (!content.trim() || isSending || !chatId) return;

    await sendMessageMutation.mutateAsync({
      chatId,
      content: content.trim()
    });
  };

  const handleOpenProfile = () => {
    setProfileModalOpen(tab.id, true);
  };

  const handleCloseProfileModal = () => {
    setProfileModalOpen(tab.id, false);
  };

  const handleOpenInvite = () => {
    setIsInviteModalOpen(true);
  };

  const handleCloseInviteModal = () => {
    setIsInviteModalOpen(false);
  };

  return (
    <chakra.div 
      {...rest} 
      display="flex" 
      flexDirection="column"
    >
      {/* Chat Header */}
      <HStack
        p={{ base: "3", md: "4" }}
        borderBottomWidth="1px"
        bg="bg.subtle"
        justify="space-between"
      >
        <HStack 
          gap={{ base: "2", md: "3" }}
          cursor="pointer"
          onClick={handleUserInfoClick}
          _hover={{ bg: "gray.50" }}
          rounded="md"
          p="2"
          transition="background-color 0.2s"
          aria-label="查看用户资料"
        >
          <Avatar.Root size={{ base: "sm", md: "md" }}>
            <Avatar.Image 
              src={tab.targetUserInfo.avatar} 
              alt={tab.targetUserInfo.name} 
            />
            <Avatar.Fallback>
              {tab.targetUserInfo.name.charAt(0)}
            </Avatar.Fallback>
          </Avatar.Root>
          <VStack align="start" gap="0">
            <Text 
              fontWeight="600" 
              fontSize={{ base: "sm", md: "md" }}
              isTruncated
            >
              {tab.targetUserInfo.name}
            </Text>
            <HStack gap="2" align="center">
              <Badge 
                colorPalette={tab.targetUserInfo.role === 'professional' ? 'blue' : 'green'}
                variant="subtle"
                size="sm"
              >
                {tab.targetUserInfo.role === 'professional' ? '专业咨询师' : '家长'}
              </Badge>
              <Box w="2" h="2" bg="green.400" rounded="full" />
              <Text fontSize="xs" color="gray.500">在线</Text>
            </HStack>
          </VStack>
        </HStack>
        
        {/* Collaboration Invite Button */}
        <Button
          size="sm"
          colorPalette="blue"
          variant={hasInviteSent ? "outline" : "solid"}
          onClick={handleInviteClick}
          disabled={hasInviteSent}
          leftIcon={<FiUserPlus />}
          aria-label="发起合作邀请"
        >
          {hasInviteSent ? "已邀请" : "合作邀请"}
        </Button>
      </HStack>

      {/* Messages Area */}
      <Box 
        flex="1" 
        overflow="auto"
        ref={scrollContainerRef}
      >
        <VStack 
          gap={{ base: "2", md: "3" }}
          p={{ base: "3", md: "4" }}
          align="stretch" 
          minH="full"
          justify={isLoading ? "center" : "flex-start"}
        >
          {isLoading ? (
            <VStack gap="2">
              <Spinner color="blue.500" />
              <Text fontSize="sm" color="gray.500">加载聊天记录...</Text>
            </VStack>
          ) : messagesError ? (
            <VStack gap="2" py="8">
              <Text fontSize="sm" color="red.500">
                加载消息失败
              </Text>
              <Text fontSize="xs" color="gray.500">
                请检查网络连接或稍后重试
              </Text>
            </VStack>
          ) : messages.length === 0 ? (
            <VStack gap="2" py="8">
              <Text fontSize="sm" color="gray.500">
                开始与 {tab.targetUserInfo.name} 的对话
              </Text>
            </VStack>
          ) : (
            messages.map((message) => (
              <ChatMessageComponent
                key={message.id}
                message={message}
                isOwn={message.senderId === 'current-user-id'}
              />
            ))
          )}
        </VStack>
      </Box>

      {/* Message Input */}
      <Box p={{ base: "3", md: "4" }} borderTopWidth="1px" bg="bg.subtle">
        <form onSubmit={handleSubmit(onSubmit)}>
          <HStack gap="2" align="end">
            <InputGroup flex="1">
              <Input
                {...register("content", { 
                  required: true,
                  minLength: 1,
                  validate: value => value.trim().length > 0
                })}
                placeholder="输入消息..."
                size="md"
                onKeyPress={handleKeyPress}
                disabled={isSending}
                maxLength={1000}
              />
              <IconButton 
                size="sm"
                variant="ghost"
                aria-label="表情"
                style={{ 
                  position: 'absolute',
                  right: '8px',
                  top: '50%',
                  transform: 'translateY(-50%)'
                }}
              >
                <FiSmile />
              </IconButton>
            </InputGroup>
            
            <Button
              type="submit"
              size="md"
              colorPalette="blue"
              disabled={!isValid || !content?.trim() || isSending}
              loading={isSending}
              aria-label="发送消息"
            >
              <FiSend />
            </Button>
          </HStack>
        </form>
        
        <Text fontSize="xs" color="gray.500" mt="2">
          按 Enter 发送，Shift + Enter 换行
        </Text>
      </Box>

      {/* User Profile Modal */}
      <UserProfileModal
        isOpen={isProfileModalOpen}
        onClose={handleCloseProfileModal}
        userId={tab.targetUserInfo.id}
        userRole={tab.targetUserInfo.role}
      />

      {/* Collaboration Invite Modal */}
      <CollaborationInviteModal
        isOpen={isInviteModalOpen}
        onClose={handleCloseInviteModal}
        receiverId={tab.targetUserInfo.id}
        receiverName={tab.targetUserInfo.name}
        receiverAvatar={tab.targetUserInfo.avatar}
        receiverRole={tab.targetUserInfo.role}
        tabId={tab.id}
        onSuccess={handleCloseInviteModal}
      />
    </chakra.div>
  );
};

export { ChatTab };