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
    <chakra.div {...rest}>
      <VStack align="stretch" h="full">
        <ChatHeader 
          tab={tab}
          hasInviteSent={hasInviteSent}
          onOpenProfile={handleOpenProfile}
          onOpenInvite={handleOpenInvite}
        />
        
        <ChatMessagesList 
          messages={messages}
          isLoading={isLoading}
          error={messagesError}
          scrollRef={scrollContainerRef}
          flex="1"
        />
        
        <ChatInput 
          onSendMessage={handleSendMessage}
          isSending={isSending}
          disabled={!chatId}
        />
      </VStack>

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