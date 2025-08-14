import { 
  Box, 
  Text, 
  HStack, 
  VStack,
  IconButton,
  Badge
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FaTrash, FaEllipsisV } from "react-icons/fa";
import { Thread } from "../types";
import { useDeleteThread } from "../api";
import { useAIAssistantStore } from "../store/aiAssistantStore";

interface ThreadItemProps extends HTMLChakraProps<"div"> {
  thread: Thread;
  isActive: boolean;
  onClick: () => void;
}

const ThreadItem: FC<ThreadItemProps> = (props) => {
  const { 
    thread, 
    isActive, 
    onClick,
    ...rest 
  } = props;
  
  const deleteThread = useDeleteThread();
  const { setDeletingThread, activeThreadId, setActiveThread } = useAIAssistantStore();

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (window.confirm(`确定要删除对话"${thread.title}"吗？`)) {
      setDeletingThread(thread.id);
      
      deleteThread.mutate(thread.id, {
        onSuccess: () => {
          if (activeThreadId === thread.id) {
            setActiveThread(null);
          }
          setDeletingThread(null);
        },
        onError: () => {
          setDeletingThread(null);
        }
      });
    }
  };

  const formatLastMessageTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);
    
    if (days > 0) {
      return `${days}天前`;
    } else if (hours > 0) {
      return `${hours}小时前`;
    } else {
      return '刚刚';
    }
  };

  return (
    <Box
      p="3"
      borderRadius="md"
      cursor="pointer"
      bg={isActive ? "blue.50" : "transparent"}
      borderLeft="3px solid"
      borderLeftColor={isActive ? "blue.400" : "transparent"}
      _hover={{
        bg: isActive ? "blue.50" : "gray.50",
      }}
      transition="all 0.2s"
      onClick={onClick}
      {...rest}
    >
      <HStack justify="space-between" align="flex-start">
        <VStack align="stretch" spacing="1" flex="1" minW="0">
          <Text 
            fontWeight={isActive ? "semibold" : "medium"}
            fontSize="sm"
            noOfLines={1}
            color={isActive ? "blue.700" : "gray.800"}
          >
            {thread.title}
          </Text>
          
          <HStack spacing="2" justify="space-between">
            <Text fontSize="xs" color="gray.500">
              {formatLastMessageTime(new Date(thread.lastMessageAt))}
            </Text>
            
            {thread.messageCount > 0 && (
              <Badge size="sm" colorScheme="gray" variant="subtle">
                {thread.messageCount}
              </Badge>
            )}
          </HStack>
          
          {thread.metadata?.category && (
            <Badge size="xs" colorScheme="blue" variant="subtle" w="fit-content">
              {thread.metadata.category}
            </Badge>
          )}
        </VStack>

        <HStack spacing="1">
          <IconButton
            aria-label="更多选项"
            icon={<FaEllipsisV />}
            size="xs"
            variant="ghost"
            opacity={0.5}
            _hover={{ opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
          />
          
          <IconButton
            aria-label="删除对话"
            icon={<FaTrash />}
            size="xs"
            variant="ghost"
            colorScheme="red"
            opacity={0.5}
            _hover={{ opacity: 1 }}
            onClick={handleDelete}
            isLoading={deleteThread.isPending}
          />
        </HStack>
      </HStack>
    </Box>
  );
};

export default ThreadItem;