import { 
  Box, 
  Flex, 
  Text,
  Spinner
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { CopilotChat } from "@copilotkit/react-ui";
import { useGetThreadMessages } from "../api";

interface ChatMainWindowProps extends HTMLChakraProps<"div"> {
  threadId: string | null;
}

const ChatMainWindow: FC<ChatMainWindowProps> = (props) => {
  const { threadId, ...rest } = props;
  
  const { 
    isLoading, 
    error 
  } = useGetThreadMessages(threadId || '');

  // No thread selected state
  if (!threadId) {
    return (
      <Flex
        align="center"
        justify="center"
        direction="column"
        gap="4"
        bg="white"
        {...rest}
      >
        <Text fontSize="xl" color="gray.500" textAlign="center">
          选择一个对话开始聊天
        </Text>
        <Text fontSize="sm" color="gray.400" textAlign="center">
          在左侧创建新对话或选择现有对话
        </Text>
      </Flex>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <Flex
        align="center"
        justify="center"
        direction="column"
        gap="4"
        bg="white"
        {...rest}
      >
        <Spinner size="lg" />
        <Text color="gray.600">加载对话...</Text>
      </Flex>
    );
  }

  // Error state
  if (error) {
    return (
      <Flex
        align="center"
        justify="center"
        direction="column"
        gap="4"
        bg="white"
        {...rest}
      >
        <Text color="red.500" fontSize="lg">
          加载对话失败
        </Text>
        <Text color="gray.600" fontSize="sm">
          请重新选择对话或刷新页面
        </Text>
      </Flex>
    );
  }

  return (
    <Flex
      direction="column"
      bg="white"
      {...rest}
    >
      {/* Chat Header */}
      <Box
        p="4"
        borderBottom="1px"
        borderColor="gray.200"
        bg="white"
        minH="60px"
      >
        <Text fontSize="lg" fontWeight="semibold">
          AI 助手对话
        </Text>
        <Text fontSize="sm" color="gray.500">
          Thread ID: {threadId}
        </Text>
      </Box>

      {/* CopilotKit Chat Interface */}
      <Box
        flex="1"
        position="relative"
      >
        <CopilotChat
          instructions="你是一个智能AI助手。请用中文回答用户的问题，并提供有用、准确和友好的帮助。"
          labels={{
            title: "AI助手",
            initial: "你好！👋 我是你的AI助手，有什么可以帮助你的吗？",
            placeholder: "输入消息...",
            submitTooltip: "发送消息",
          }}
        />
      </Box>
    </Flex>
  );
};

export default ChatMainWindow;