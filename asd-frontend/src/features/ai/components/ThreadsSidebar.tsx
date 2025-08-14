import { 
  VStack, 
  HStack, 
  Text, 
  IconButton, 
  Box,
  Button
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FaPlus, FaBars } from "react-icons/fa";
import { Thread } from "../types";
import { useAIAssistantStore } from "../store/aiAssistantStore";
import { useCreateThread } from "../api";
import ThreadsList from "./ThreadsList";

interface ThreadsSidebarProps extends HTMLChakraProps<"div"> {
  threads: Thread[];
  isCollapsed: boolean;
  activeThreadId: string | null;
}

const ThreadsSidebar: FC<ThreadsSidebarProps> = (props) => {
  const { 
    threads = [], 
    isCollapsed, 
    activeThreadId,
    ...rest 
  } = props;
  
  const { 
    toggleSidebar, 
    setActiveThread,
    setCreatingThread 
  } = useAIAssistantStore();
  
  const createThread = useCreateThread();

  const handleCreateThread = () => {
    setCreatingThread(true);
    createThread.mutate({
      title: '新对话',
      initialMessage: '',
    }, {
      onSuccess: (response) => {
        setActiveThread(response.data.id);
        setCreatingThread(false);
      },
      onError: () => {
        setCreatingThread(false);
      }
    });
  };

  const handleThreadSelect = (threadId: string) => {
    setActiveThread(threadId);
  };

  return (
    <VStack
      w={isCollapsed ? "60px" : "300px"}
      h="100vh"
      bg="gray.50"
      borderRight="1px"
      borderColor="gray.200"
      transition="width 0.2s ease"
      spacing="0"
      align="stretch"
      {...rest}
    >
      {/* Header */}
      <HStack
        justify="space-between"
        p="4"
        borderBottom="1px"
        borderColor="gray.200"
        minH="60px"
      >
        <IconButton
          aria-label="切换侧边栏"
          icon={<FaBars />}
          size="sm"
          variant="ghost"
          onClick={toggleSidebar}
        />
        
        {!isCollapsed && (
          <>
            <Text fontSize="lg" fontWeight="semibold" flex="1">
              对话历史
            </Text>
            
            <IconButton
              aria-label="新建对话"
              icon={<FaPlus />}
              size="sm"
              colorScheme="blue"
              onClick={handleCreateThread}
              isLoading={createThread.isPending}
            />
          </>
        )}
        
        {isCollapsed && (
          <IconButton
            aria-label="新建对话"
            icon={<FaPlus />}
            size="sm"
            colorScheme="blue"
            onClick={handleCreateThread}
            isLoading={createThread.isPending}
          />
        )}
      </HStack>

      {/* Threads List */}
      <Box flex="1" overflow="hidden">
        {!isCollapsed && (
          <ThreadsList
            threads={threads}
            activeThreadId={activeThreadId}
            onThreadSelect={handleThreadSelect}
          />
        )}
        
        {isCollapsed && threads.length === 0 && (
          <VStack p="4" spacing="3">
            <Text fontSize="xs" color="gray.500" textAlign="center">
              暂无对话
            </Text>
          </VStack>
        )}
        
        {isCollapsed && threads.length > 0 && (
          <VStack p="2" spacing="2">
            {threads.slice(0, 5).map((thread) => (
              <IconButton
                key={thread.id}
                aria-label={thread.title}
                icon={<Text fontSize="xs">{thread.title.charAt(0)}</Text>}
                size="sm"
                variant={thread.id === activeThreadId ? "solid" : "ghost"}
                colorScheme={thread.id === activeThreadId ? "blue" : "gray"}
                onClick={() => handleThreadSelect(thread.id)}
                w="full"
              />
            ))}
          </VStack>
        )}
      </Box>

      {/* Footer */}
      {!isCollapsed && (
        <Box p="4" borderTop="1px" borderColor="gray.200">
          <Button
            size="sm"
            variant="outline"
            w="full"
            leftIcon={<FaPlus />}
            onClick={handleCreateThread}
            isLoading={createThread.isPending}
          >
            新建对话
          </Button>
        </Box>
      )}
    </VStack>
  );
};

export default ThreadsSidebar;