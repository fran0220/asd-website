import { Flex, Spinner, Text } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useAIAssistantStore } from "../../features/ai/store/aiAssistantStore";
import { useGetThreads } from "../../features/ai/api";
import ThreadsSidebar from "../../features/ai/components/ThreadsSidebar";
import ChatMainWindow from "../../features/ai/components/ChatMainWindow";

type AIAssistantPageProps = HTMLChakraProps<"div">;

const AIAssistantPage: FC<AIAssistantPageProps> = (props) => {
  const { ...rest } = props;
  const { activeThreadId, sidebarCollapsed } = useAIAssistantStore();
  const { data: threadsData, isLoading, error } = useGetThreads();

  if (isLoading) {
    return (
      <Flex
        height="100vh"
        align="center"
        justify="center"
        direction="column"
        gap="4"
        {...rest}
      >
        <Spinner size="lg" />
        <Text color="gray.600">加载AI助手...</Text>
      </Flex>
    );
  }

  if (error) {
    return (
      <Flex
        height="100vh"
        align="center"
        justify="center"
        direction="column"
        gap="4"
        {...rest}
      >
        <Text color="red.500" fontSize="lg">
          加载AI助手失败
        </Text>
        <Text color="gray.600" fontSize="sm">
          请刷新页面重试
        </Text>
      </Flex>
    );
  }

  return (
    <Flex height="100vh" {...rest}>
      <ThreadsSidebar 
        threads={threadsData?.threads || []}
        isCollapsed={sidebarCollapsed}
        activeThreadId={activeThreadId}
      />
      <ChatMainWindow 
        threadId={activeThreadId}
        flex={1}
      />
    </Flex>
  );
};

export { AIAssistantPage };