import {
  VStack,
  HStack,
  Text,
  Box,
  Badge,
  Timeline,
  Card,
  Icon,
  type HTMLChakraProps
} from "@chakra-ui/react";
import type { FC } from "react";
import { useMemo } from "react";
import type { UserMemory } from "../types";
import { format, isSameDay, startOfDay } from "date-fns";
import { zhCN } from "date-fns/locale";
import { FiBrain, FiUser, FiMessageCircle, FiSettings } from "react-icons/fi";

interface MemoryTimelineViewProps extends HTMLChakraProps<"div"> {
  memories: UserMemory[];
  onMemoryClick?: (memory: UserMemory) => void;
  groupByDay?: boolean;
  maxDays?: number;
}

interface TimelineGroup {
  date: Date;
  memories: UserMemory[];
}

const MemoryTimelineView: FC<MemoryTimelineViewProps> = (props) => {
  const {
    memories,
    onMemoryClick,
    groupByDay = true,
    maxDays = 30,
    ...rest
  } = props;

  // Group memories by date
  const timelineData = useMemo(() => {
    if (!groupByDay) {
      return memories
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .slice(0, maxDays);
    }

    const groups = new Map<string, UserMemory[]>();
    
    memories.forEach(memory => {
      const dayKey = format(new Date(memory.updatedAt), 'yyyy-MM-dd');
      if (!groups.has(dayKey)) {
        groups.set(dayKey, []);
      }
      groups.get(dayKey)!.push(memory);
    });

    // Convert to array and sort by date
    const groupedData: TimelineGroup[] = Array.from(groups.entries())
      .map(([dateStr, memories]) => ({
        date: new Date(dateStr),
        memories: memories.sort((a, b) => 
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        )
      }))
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .slice(0, maxDays);

    return groupedData;
  }, [memories, groupByDay, maxDays]);

  // Get icon for memory type
  const getMemoryIcon = (memory: UserMemory) => {
    const iconMap = {
      'preference': FiUser,
      'behavior': FiBrain,
      'interaction': FiMessageCircle,
      'context': FiSettings
    };
    return iconMap[memory.memoryType] || FiSettings;
  };

  // Get color scheme for memory category
  const getCategoryColor = (category: string): string => {
    const colorMap = {
      'matching': 'blue',
      'collaboration': 'green',
      'chat': 'purple',
      'general': 'gray'
    };
    return colorMap[category as keyof typeof colorMap] || 'gray';
  };

  // Handle memory click
  const handleMemoryClick = (memory: UserMemory) => {
    onMemoryClick?.(memory);
  };

  // Render timeline for grouped data
  const renderGroupedTimeline = () => {
    if (!Array.isArray(timelineData) || timelineData.length === 0) {
      return (
        <Box textAlign="center" py={8}>
          <Text color="gray.500" mb={1}>
            暂无记忆时间线
          </Text>
          <Text fontSize="sm" color="gray.400">
            AI记忆将随着您的使用逐步积累
          </Text>
        </Box>
      );
    }

    return (
      <Timeline.Root>
        {(timelineData as TimelineGroup[]).map((group, groupIndex) => (
          <Timeline.Item key={format(group.date, 'yyyy-MM-dd')}>
            <Timeline.Connector>
              <Timeline.Separator />
              <Timeline.Indicator />
            </Timeline.Connector>
            
            <Timeline.Content>
              <VStack align="stretch" gap={3}>
                {/* Date Header */}
                <Box>
                  <Text fontWeight="medium" color="gray.700">
                    {format(group.date, 'M月d日', { locale: zhCN })}
                  </Text>
                  <Text fontSize="sm" color="gray.500">
                    {format(group.date, 'EEEE', { locale: zhCN })}
                  </Text>
                </Box>

                {/* Memories for this day */}
                <VStack align="stretch" gap={2}>
                  {group.memories.map((memory) => (
                    <Card
                      key={memory.id}
                      p={3}
                      cursor="pointer"
                      transition="all 0.2s"
                      _hover={{ shadow: 'md', bg: 'gray.50' }}
                      onClick={() => handleMemoryClick(memory)}
                    >
                      <HStack align="flex-start" gap={3}>
                        <Icon
                          color={`${getCategoryColor(memory.category)}.500`}
                          mt={0.5}
                        >
                          {getMemoryIcon(memory)}
                        </Icon>
                        
                        <VStack align="stretch" gap={2} flex="1">
                          <HStack justify="space-between" wrap="wrap">
                            <Badge
                              colorScheme={getCategoryColor(memory.category)}
                              variant="subtle"
                              size="sm"
                            >
                              {memory.category}
                            </Badge>
                            <Text fontSize="xs" color="gray.500">
                              {format(new Date(memory.updatedAt), 'HH:mm')}
                            </Text>
                          </HStack>
                          
                          <Text
                            fontSize="sm"
                            color="gray.700"
                            lineClamp={2}
                          >
                            {memory.content}
                          </Text>
                          
                          <HStack>
                            <Badge size="xs" variant="outline">
                              重要性: {memory.metadata.importance}/10
                            </Badge>
                            <Badge size="xs" variant="outline">
                              置信度: {Math.round(memory.metadata.confidence * 100)}%
                            </Badge>
                          </HStack>
                        </VStack>
                      </HStack>
                    </Card>
                  ))}
                </VStack>
              </VStack>
            </Timeline.Content>
          </Timeline.Item>
        ))}
      </Timeline.Root>
    );
  };

  // Render timeline for individual memories
  const renderIndividualTimeline = () => {
    if (!Array.isArray(timelineData) || timelineData.length === 0) {
      return (
        <Box textAlign="center" py={8}>
          <Text color="gray.500" mb={1}>
            暂无记忆时间线
          </Text>
          <Text fontSize="sm" color="gray.400">
            AI记忆将随着您的使用逐步积累
          </Text>
        </Box>
      );
    }

    return (
      <Timeline.Root>
        {(timelineData as UserMemory[]).map((memory, index) => (
          <Timeline.Item key={memory.id}>
            <Timeline.Connector>
              <Timeline.Separator />
              <Timeline.Indicator>
                <Icon color={`${getCategoryColor(memory.category)}.500`}>
                  {getMemoryIcon(memory)}
                </Icon>
              </Timeline.Indicator>
            </Timeline.Connector>
            
            <Timeline.Content>
              <Card
                p={4}
                cursor="pointer"
                transition="all 0.2s"
                _hover={{ shadow: 'md', bg: 'gray.50' }}
                onClick={() => handleMemoryClick(memory)}
              >
                <VStack align="stretch" gap={3}>
                  <HStack justify="space-between" wrap="wrap">
                    <HStack gap={2}>
                      <Badge
                        colorScheme={getCategoryColor(memory.category)}
                        variant="subtle"
                      >
                        {memory.category}
                      </Badge>
                      <Badge variant="outline" size="sm">
                        {memory.memoryType}
                      </Badge>
                    </HStack>
                    <Text fontSize="sm" color="gray.500">
                      {format(new Date(memory.updatedAt), 'M月d日 HH:mm', { locale: zhCN })}
                    </Text>
                  </HStack>
                  
                  <Text fontSize="sm" color="gray.700" lineClamp={3}>
                    {memory.content}
                  </Text>
                  
                  <HStack justify="space-between" wrap="wrap">
                    <HStack gap={2}>
                      <Badge size="sm" colorScheme="orange" variant="outline">
                        重要性: {memory.metadata.importance}/10
                      </Badge>
                      <Badge size="sm" colorScheme="green" variant="outline">
                        置信度: {Math.round(memory.metadata.confidence * 100)}%
                      </Badge>
                    </HStack>
                    
                    {memory.metadata.triggerEvents.length > 0 && (
                      <Text fontSize="xs" color="gray.500">
                        触发: {memory.metadata.triggerEvents[0]}
                        {memory.metadata.triggerEvents.length > 1 && 
                          ` +${memory.metadata.triggerEvents.length - 1}`
                        }
                      </Text>
                    )}
                  </HStack>
                </VStack>
              </Card>
            </Timeline.Content>
          </Timeline.Item>
        ))}
      </Timeline.Root>
    );
  };

  return (
    <VStack align="stretch" gap={4} {...rest}>
      <HStack justify="space-between" align="center">
        <Text fontSize="md" fontWeight="medium">
          记忆时间线
        </Text>
        <Text fontSize="sm" color="gray.600">
          {groupByDay 
            ? `最近 ${timelineData.length} 天` 
            : `最近 ${timelineData.length} 条记忆`
          }
        </Text>
      </HStack>

      {groupByDay ? renderGroupedTimeline() : renderIndividualTimeline()}
    </VStack>
  );
};

export default MemoryTimelineView;