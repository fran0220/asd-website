import { 
  chakra, 
  HStack,
  VStack,
  Box,
  Text,
  Avatar,
  Icon
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FiCheck, FiCheckCircle, FiAlertCircle, FiClock } from "react-icons/fi";
import type { ChatMessage as ChatMessageData } from "../types";

interface ChatMessageProps extends HTMLChakraProps<"div"> {
  message: ChatMessageData;
  isOwn: boolean;
}

const ChatMessage: FC<ChatMessageProps> = (props) => {
  const { message, isOwn, ...rest } = props;

  const formatTimestamp = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    return timestamp.toLocaleDateString('zh-CN', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusIcon = () => {
    switch (message.status) {
      case 'sending':
        return <Icon color="gray.400" boxSize="3"><FiClock /></Icon>;
      case 'sent':
        return <Icon color="gray.400" boxSize="3"><FiCheck /></Icon>;
      case 'read':
        return <Icon color="blue.400" boxSize="3"><FiCheckCircle /></Icon>;
      case 'failed':
        return <Icon color="red.400" boxSize="3"><FiAlertCircle /></Icon>;
      default:
        return null;
    }
  };

  const getMessageBg = () => {
    if (message.type === 'system') return 'gray.100';
    return isOwn ? 'blue.500' : 'gray.100';
  };

  const getMessageColor = () => {
    if (message.type === 'system') return 'gray.600';
    return isOwn ? 'white' : 'black';
  };

  if (message.type === 'system') {
    return (
      <chakra.div {...rest} alignSelf="center">
        <Text
          fontSize="xs"
          color="gray.500"
          bg="gray.100"
          px="3"
          py="1"
          rounded="full"
          textAlign="center"
        >
          {message.content}
        </Text>
      </chakra.div>
    );
  }

  return (
    <chakra.div 
      {...rest} 
      alignSelf={isOwn ? "flex-end" : "flex-start"}
      maxW={{ base: "85%", md: "70%" }}
    >
      <HStack
        gap="2"
        align="start"
        flexDirection={isOwn ? "row-reverse" : "row"}
      >
        {!isOwn && (
          <Avatar.Root size="xs" flexShrink={0}>
            <Avatar.Fallback fontSize="xs">
              {message.senderId.charAt(0).toUpperCase()}
            </Avatar.Fallback>
          </Avatar.Root>
        )}
        
        <VStack 
          gap="1" 
          align={isOwn ? "end" : "start"}
          maxW="full"
        >
          <Box
            bg={getMessageBg()}
            color={getMessageColor()}
            px={{ base: "2", md: "3" }}
            py={{ base: "1.5", md: "2" }}
            rounded="lg"
            roundedTopLeft={isOwn ? "lg" : "sm"}
            roundedTopRight={isOwn ? "sm" : "lg"}
            maxW="full"
            wordBreak="break-word"
            whiteSpace="pre-wrap"
            opacity={message.status === 'sending' ? 0.7 : 1}
          >
            <Text fontSize="sm" lineHeight="1.4">
              {message.content}
            </Text>
          </Box>
          
          <HStack 
            gap="1" 
            align="center"
            fontSize="xs"
            color="gray.500"
            flexDirection={isOwn ? "row-reverse" : "row"}
          >
            <Text>{formatTimestamp(message.timestamp)}</Text>
            {isOwn && getStatusIcon()}
          </HStack>
        </VStack>
      </HStack>
    </chakra.div>
  );
};

export { ChatMessage };