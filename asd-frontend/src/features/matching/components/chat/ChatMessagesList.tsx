import { chakra, VStack, Box, Text, Spinner, Alert } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC, RefObject } from "react";
import { ChatMessage as ChatMessageComponent } from "../ChatMessage";
import type { ChatMessage } from "../../types";

interface ChatMessagesListProps extends HTMLChakraProps<"div"> {
  messages: ChatMessage[];
  isLoading: boolean;
  error: Error | null;
  scrollRef: RefObject<HTMLDivElement>;
}

const ChatMessagesList: FC<ChatMessagesListProps> = (props) => {
  const { messages, isLoading, error, scrollRef, ...rest } = props;

  if (error) {
    return (
      <Box p="4" {...rest}>
        <Alert.Root status="error">
          <Alert.Title>加载消息失败</Alert.Title>
          <Alert.Description>
            {error instanceof Error ? error.message : '请检查网络连接后重试'}
          </Alert.Description>
        </Alert.Root>
      </Box>
    );
  }

  if (isLoading) {
    return (
      <VStack justify="center" align="center" flex="1" gap="3" {...rest}>
        <Spinner size="lg" color="brand.500" />
        <Text color="gray.600" fontSize="sm">加载聊天记录中...</Text>
      </VStack>
    );
  }

  if (messages.length === 0) {
    return (
      <VStack justify="center" align="center" flex="1" gap="3" p="6" {...rest}>
        <Text color="gray.500" fontSize="lg" fontWeight="600">
          开始对话
        </Text>
        <Text color="gray.400" fontSize="sm" textAlign="center" maxW="200px">
          发送第一条消息，开始与对方的沟通交流
        </Text>
      </VStack>
    );
  }

  return (
    <chakra.div 
      ref={scrollRef}
      flex="1" 
      overflowY="auto" 
      p="4" 
      {...rest}
    >
      <VStack gap="3" align="stretch">
        {messages.map((message) => (
          <ChatMessageComponent
            key={message.id}
            message={message}
          />
        ))}
      </VStack>
    </chakra.div>
  );
};

export { ChatMessagesList };