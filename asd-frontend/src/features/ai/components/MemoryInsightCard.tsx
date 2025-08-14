import { 
  Card, 
  Text, 
  Badge, 
  HStack, 
  VStack, 
  Button,
  Icon,
  Separator,
  type HTMLChakraProps 
} from "@chakra-ui/react";
import type { FC } from "react";
import { useState } from "react";
import type { UserMemory } from "../types";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale";
import { FiEdit3, FiTrash2, FiEye, FiEyeOff } from "react-icons/fi";

interface MemoryInsightCardProps extends HTMLChakraProps<"div"> {
  memory: UserMemory;
  onEdit?: (memory: UserMemory) => void;
  onDelete?: (memoryId: string) => void;
  onToggleVisibility?: (memory: UserMemory) => void;
}

// 记忆类型的中文映射
const memoryTypeLabels = {
  preference: '偏好',
  behavior: '行为',
  interaction: '交互',
  context: '上下文'
} as const;

// 记忆分类的中文映射
const categoryLabels = {
  matching: '匹配',
  collaboration: '协作', 
  chat: '对话',
  general: '通用'
} as const;

// 重要性级别的颜色映射
const getImportanceColor = (importance: number) => {
  if (importance >= 8) return 'red';
  if (importance >= 6) return 'orange';
  if (importance >= 4) return 'yellow';
  return 'gray';
};

const MemoryInsightCard: FC<MemoryInsightCardProps> = (props) => {
  const { 
    memory, 
    onEdit, 
    onDelete, 
    onToggleVisibility,
    ...rest 
  } = props;
  
  const [isExpanded, setIsExpanded] = useState(false);

  const handleEdit = () => {
    if (memory.isUserEditable && onEdit) {
      onEdit(memory);
    }
  };

  const handleDelete = () => {
    if (memory.isUserEditable && onDelete) {
      onDelete(memory.id);
    }
  };

  const handleToggleVisibility = () => {
    if (onToggleVisibility) {
      onToggleVisibility(memory);
    }
  };

  const formatRelativeTime = (date: Date) => {
    return formatDistanceToNow(date, { 
      addSuffix: true, 
      locale: zhCN 
    });
  };

  return (
    <Card p={4} bg={memory.isActive ? "white" : "gray.50"} {...rest}>
      <VStack align="stretch" gap={3}>
        {/* Header: Type, Category, and Status */}
        <HStack justify="space-between" align="flex-start">
          <HStack gap={2} wrap="wrap">
            <Badge 
              colorScheme="blue" 
              variant="subtle"
              size="sm"
            >
              {memoryTypeLabels[memory.memoryType]}
            </Badge>
            
            <Badge 
              colorScheme="green" 
              variant="subtle"
              size="sm"
            >
              {categoryLabels[memory.category]}
            </Badge>
            
            <Badge 
              colorScheme={getImportanceColor(memory.metadata.importance)} 
              variant="solid"
              size="sm"
            >
              重要性: {memory.metadata.importance}/10
            </Badge>

            {!memory.isActive && (
              <Badge colorScheme="gray" variant="outline" size="sm">
                已归档
              </Badge>
            )}
          </HStack>

          <HStack gap={1}>
            {/* Visibility Toggle */}
            <Button
              size="xs"
              variant="ghost"
              colorScheme={memory.isUserVisible ? "blue" : "gray"}
              onClick={handleToggleVisibility}
            >
              <Icon>
                {memory.isUserVisible ? <FiEye /> : <FiEyeOff />}
              </Icon>
            </Button>

            {/* Edit Button */}
            {memory.isUserEditable && (
              <Button
                size="xs"
                variant="ghost"
                colorScheme="blue"
                onClick={handleEdit}
              >
                <Icon><FiEdit3 /></Icon>
              </Button>
            )}

            {/* Delete Button */}
            {memory.isUserEditable && (
              <Button
                size="xs"
                variant="ghost"
                colorScheme="red"
                onClick={handleDelete}
              >
                <Icon><FiTrash2 /></Icon>
              </Button>
            )}
          </HStack>
        </HStack>

        {/* Memory Content */}
        <VStack align="stretch" gap={2}>
          <Text 
            fontSize="sm" 
            color="gray.700"
            lineClamp={isExpanded ? undefined : 2}
            cursor={memory.content.length > 100 ? "pointer" : "default"}
            onClick={() => memory.content.length > 100 && setIsExpanded(!isExpanded)}
          >
            {memory.content}
          </Text>
          
          {memory.content.length > 100 && (
            <Button
              size="xs"
              variant="ghost"
              colorScheme="blue"
              alignSelf="flex-start"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? "收起" : "展开"}
            </Button>
          )}
        </VStack>

        <Separator />

        {/* Metadata */}
        <VStack align="stretch" gap={2} fontSize="xs" color="gray.600">
          <HStack justify="space-between">
            <Text>
              置信度: {Math.round(memory.metadata.confidence * 100)}%
            </Text>
            <Text>
              更新于: {formatRelativeTime(memory.metadata.lastUpdated)}
            </Text>
          </HStack>

          {memory.metadata.triggerEvents.length > 0 && (
            <HStack wrap="wrap" gap={1}>
              <Text>触发事件:</Text>
              {memory.metadata.triggerEvents.slice(0, 3).map((event, index) => (
                <Badge key={index} size="xs" variant="outline" colorScheme="purple">
                  {event}
                </Badge>
              ))}
              {memory.metadata.triggerEvents.length > 3 && (
                <Text color="gray.500">+{memory.metadata.triggerEvents.length - 3}个</Text>
              )}
            </HStack>
          )}

          {memory.metadata.relatedEntities.length > 0 && (
            <HStack wrap="wrap" gap={1}>
              <Text>相关实体:</Text>
              <Text color="gray.500">
                {memory.metadata.relatedEntities.length} 个关联项目
              </Text>
            </HStack>
          )}
        </VStack>
      </VStack>
    </Card>
  );
};

export default MemoryInsightCard;