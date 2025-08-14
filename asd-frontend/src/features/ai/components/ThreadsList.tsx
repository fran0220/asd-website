import { VStack, Box, Text } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { Thread } from "../types";
import ThreadItem from "./ThreadItem";

interface ThreadsListProps extends HTMLChakraProps<"div"> {
  threads: Thread[];
  activeThreadId: string | null;
  onThreadSelect: (threadId: string) => void;
}

const ThreadsList: FC<ThreadsListProps> = (props) => {
  const { 
    threads = [], 
    activeThreadId,
    onThreadSelect,
    ...rest 
  } = props;

  if (threads.length === 0) {
    return (
      <Box p="4" {...rest}>
        <Text fontSize="sm" color="gray.500" textAlign="center">
          暂无对话历史
        </Text>
        <Text fontSize="xs" color="gray.400" textAlign="center" mt="2">
          点击"新建对话"开始
        </Text>
      </Box>
    );
  }

  return (
    <VStack 
      spacing="1" 
      align="stretch" 
      p="2"
      overflow="auto"
      {...rest}
    >
      {threads.map((thread) => (
        <ThreadItem
          key={thread.id}
          thread={thread}
          isActive={thread.id === activeThreadId}
          onClick={() => onThreadSelect(thread.id)}
        />
      ))}
    </VStack>
  );
};

export default ThreadsList;