import {
  VStack,
  HStack,
  Heading,
  Badge,
  Card,
  Text,
  SimpleGrid,
  Box,
  Skeleton,
  Select,
  Switch,
  Alert,
  Tabs,
  type HTMLChakraProps
} from "@chakra-ui/react";
import type { FC } from "react";
import { useState } from "react";
import { 
  useUserMemories, 
  useMemoryInsights, 
  useUpdateMemory, 
  useDeleteMemory,
  useMemoryPrivacySettings 
} from "../memory-api";
import type { UserMemory, MemoryPrivacySettings } from "../types";
import MemoryInsightCard from "./MemoryInsightCard";
import MemoryTagCloud from "./MemoryTagCloud";
import MemoryTimelineView from "./MemoryTimelineView";

interface AIMemoryManagementProps extends HTMLChakraProps<"div"> {
  userId: string;
  onMemoryUpdate?: (memory: UserMemory) => void;
  onPrivacySettingsChange?: (settings: MemoryPrivacySettings) => void;
  initialCategory?: string;
}

const AIMemoryManagement: FC<AIMemoryManagementProps> = (props) => {
  const {
    onMemoryUpdate,
    onPrivacySettingsChange,
    initialCategory = 'all',
    ...rest
  } = props;
  
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedTimeRange, setSelectedTimeRange] = useState<string>('month');
  const [showOnlyEditable, setShowOnlyEditable] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'timeline' | 'tags'>('list');
  
  const { data: memories, isLoading: memoriesLoading } = useUserMemories(
    selectedCategory === 'all' ? undefined : selectedCategory
  );
  const { data: insights } = useMemoryInsights();
  const { privacySettings, updateSettings } = useMemoryPrivacySettings();
  const { mutate: updateMemory } = useUpdateMemory();
  const { mutate: deleteMemory } = useDeleteMemory();
  
  const handleMemoryEdit = (memory: UserMemory) => {
    // For now, just toggle the visibility as an example edit
    const updatedMemory = { 
      ...memory, 
      isUserVisible: !memory.isUserVisible,
      metadata: {
        ...memory.metadata,
        lastUpdated: new Date()
      }
    };
    
    updateMemory(updatedMemory, {
      onSuccess: () => {
        onMemoryUpdate?.(updatedMemory);
      }
    });
  };

  const handleMemoryDelete = (memoryId: string) => {
    deleteMemory(memoryId);
  };

  const handleToggleVisibility = (memory: UserMemory) => {
    const updatedMemory = { 
      ...memory, 
      isUserVisible: !memory.isUserVisible,
      metadata: {
        ...memory.metadata,
        lastUpdated: new Date()
      }
    };
    
    updateMemory(updatedMemory, {
      onSuccess: () => {
        onMemoryUpdate?.(updatedMemory);
      }
    });
  };

  const handlePrivacySettingChange = (setting: keyof MemoryPrivacySettings, value: boolean | number) => {
    if (privacySettings) {
      const newSettings = { ...privacySettings, [setting]: value };
      updateSettings.mutate(newSettings, {
        onSuccess: () => {
          onPrivacySettingsChange?.(newSettings);
        }
      });
    }
  };
  
  const categoryOptions = [
    { value: 'all', label: '全部记忆' },
    { value: 'matching', label: '匹配偏好' },
    { value: 'collaboration', label: '协作记录' },
    { value: 'chat', label: '对话历史' },
    { value: 'general', label: '通用设置' },
  ];
  
  const timeRangeOptions = [
    { value: 'week', label: '最近一周' },
    { value: 'month', label: '最近一月' },
    { value: 'quarter', label: '最近三月' },
    { value: 'year', label: '最近一年' },
    { value: 'all', label: '全部时间' },
  ];

  // Filter memories based on current settings
  const filteredMemories = memories?.filter(memory => {
    if (showOnlyEditable && !memory.isUserEditable) return false;
    
    // Apply time range filter
    const now = new Date();
    const memoryDate = new Date(memory.updatedAt);
    
    switch (selectedTimeRange) {
      case 'week':
        return (now.getTime() - memoryDate.getTime()) <= 7 * 24 * 60 * 60 * 1000;
      case 'month':
        return (now.getTime() - memoryDate.getTime()) <= 30 * 24 * 60 * 60 * 1000;
      case 'quarter':
        return (now.getTime() - memoryDate.getTime()) <= 90 * 24 * 60 * 60 * 1000;
      case 'year':
        return (now.getTime() - memoryDate.getTime()) <= 365 * 24 * 60 * 60 * 1000;
      default:
        return true;
    }
  }) || [];

  return (
    <VStack align="stretch" gap={6} {...rest}>
      {/* AI记忆管理标题和状态 */}
      <HStack justify="space-between" align="center">
        <Heading size="lg">AI记忆管理</Heading>
        <Badge colorScheme="blue" variant="subtle" px={3} py={1}>
          已存储 {memories?.length || 0} 条记忆
        </Badge>
      </HStack>

      {/* 隐私设置警告 */}
      {privacySettings && !privacySettings.allowMemoryStorage && (
        <Alert.Root status="warning" rounded="md">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>AI记忆已禁用</Alert.Title>
            <Alert.Description>
              您已关闭AI记忆存储功能。启用后可享受个性化推荐服务。
            </Alert.Description>
          </Alert.Content>
        </Alert.Root>
      )}

      {/* 隐私控制面板 */}
      <Card p={4}>
        <VStack align="stretch" gap={4}>
          <Text fontSize="md" fontWeight="medium">隐私设置</Text>
          
          <VStack align="stretch" gap={3}>
            <HStack justify="space-between">
              <Text fontSize="sm">允许AI存储记忆数据</Text>
              <Switch
                isChecked={privacySettings?.allowMemoryStorage || false}
                onChange={(e) => handlePrivacySettingChange('allowMemoryStorage', e.target.checked)}
                colorScheme="blue"
              />
            </HStack>
            
            <HStack justify="space-between">
              <Text fontSize="sm">启用个性化推荐</Text>
              <Switch
                isChecked={privacySettings?.allowPersonalization || false}
                onChange={(e) => handlePrivacySettingChange('allowPersonalization', e.target.checked)}
                colorScheme="blue"
              />
            </HStack>
            
            <HStack justify="space-between">
              <Text fontSize="sm">允许跨功能数据共享</Text>
              <Switch
                isChecked={privacySettings?.allowCrossFunctionSharing || false}
                onChange={(e) => handlePrivacySettingChange('allowCrossFunctionSharing', e.target.checked)}
                colorScheme="blue"
              />
            </HStack>
            
            <HStack justify="space-between">
              <Text fontSize="sm">记忆保留天数: {privacySettings?.memoryRetentionDays || 365} 天</Text>
            </HStack>
          </VStack>
        </VStack>
      </Card>

      {/* 分类和筛选器 */}
      <Card p={4}>
        <VStack align="stretch" gap={4}>
          <Text fontSize="md" fontWeight="medium">筛选和排序</Text>
          
          <HStack gap={4} wrap="wrap">
            <Box minW="150px">
              <Text fontSize="sm" color="gray.600" mb={2}>记忆分类</Text>
              <Select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                size="sm"
              >
                {categoryOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </Box>
            
            <Box minW="150px">
              <Text fontSize="sm" color="gray.600" mb={2}>时间范围</Text>
              <Select
                value={selectedTimeRange}
                onChange={(e) => setSelectedTimeRange(e.target.value)}
                size="sm"
              >
                {timeRangeOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </Box>
            
            <Box minW="180px">
              <Text fontSize="sm" color="gray.600" mb={2}>显示选项</Text>
              <HStack>
                <Switch
                  size="sm"
                  isChecked={showOnlyEditable}
                  onChange={(e) => setShowOnlyEditable(e.target.checked)}
                />
                <Text fontSize="sm">仅可编辑项</Text>
              </HStack>
            </Box>
          </HStack>
        </VStack>
      </Card>

      {/* AI洞察概览 */}
      {insights && insights.length > 0 && (
        <Card p={4}>
          <VStack align="stretch" gap={4}>
            <Text fontSize="md" fontWeight="medium">AI洞察总结</Text>
            
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={4}>
              {insights.slice(0, 3).map(insight => (
                <Box key={insight.id} p={3} bg="gray.50" borderRadius="md">
                  <Text fontSize="sm" fontWeight="medium" mb={1}>
                    {insight.title}
                  </Text>
                  <Text fontSize="xs" color="gray.600" mb={2}>
                    {insight.description}
                  </Text>
                  <HStack justify="space-between" align="center">
                    <Badge size="sm" colorScheme="green">
                      置信度: {Math.round(insight.confidence * 100)}%
                    </Badge>
                    <Text fontSize="xs" color="gray.500">
                      {insight.supportingMemories.length} 个支撑记忆
                    </Text>
                  </HStack>
                </Box>
              ))}
            </SimpleGrid>
          </VStack>
        </Card>
      )}

      {/* 记忆数据展示区域 */}
      <Card p={4}>
        <VStack align="stretch" gap={4}>
          <HStack justify="space-between" align="center">
            <Text fontSize="md" fontWeight="medium">记忆数据</Text>
            <Text fontSize="sm" color="gray.600">
              显示 {filteredMemories.length} / {memories?.length || 0} 条记忆
            </Text>
          </HStack>

          <Tabs.Root value={viewMode} onValueChange={(details) => setViewMode(details.value as 'list' | 'timeline' | 'tags')}>
            <Tabs.List>
              <Tabs.Trigger value="list">列表视图</Tabs.Trigger>
              <Tabs.Trigger value="timeline">时间线</Tabs.Trigger>
              <Tabs.Trigger value="tags">标签云</Tabs.Trigger>
            </Tabs.List>

            {/* List View */}
            <Tabs.Content value="list">
              {memoriesLoading ? (
                <VStack gap={3} mt={4}>
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} height="120px" rounded="md" />
                  ))}
                </VStack>
              ) : filteredMemories.length === 0 ? (
                <Box textAlign="center" py={8}>
                  <Text color="gray.500" mb={2}>
                    {memories?.length === 0 ? '暂无AI记忆数据' : '当前筛选条件下无匹配记忆'}
                  </Text>
                  <Text fontSize="sm" color="gray.400">
                    AI将在您使用平台过程中逐步学习和记录您的偏好
                  </Text>
                </Box>
              ) : (
                <VStack align="stretch" gap={3} mt={4}>
                  {filteredMemories.map(memory => (
                    <MemoryInsightCard
                      key={memory.id}
                      memory={memory}
                      onEdit={handleMemoryEdit}
                      onDelete={handleMemoryDelete}
                      onToggleVisibility={handleToggleVisibility}
                    />
                  ))}
                </VStack>
              )}
            </Tabs.Content>

            {/* Timeline View */}
            <Tabs.Content value="timeline">
              <Box mt={4}>
                {memoriesLoading ? (
                  <VStack gap={3}>
                    {Array.from({ length: 3 }).map((_, i) => (
                      <Skeleton key={i} height="100px" rounded="md" />
                    ))}
                  </VStack>
                ) : (
                  <MemoryTimelineView
                    memories={filteredMemories}
                    onMemoryClick={(memory) => {
                      console.log('Memory clicked in timeline:', memory);
                    }}
                    groupByDay={true}
                    maxDays={30}
                  />
                )}
              </Box>
            </Tabs.Content>

            {/* Tags View */}
            <Tabs.Content value="tags">
              <Box mt={4}>
                {memoriesLoading ? (
                  <VStack gap={3}>
                    {Array.from({ length: 2 }).map((_, i) => (
                      <Skeleton key={i} height="60px" rounded="md" />
                    ))}
                  </VStack>
                ) : (
                  <MemoryTagCloud
                    memories={filteredMemories}
                    onTagClick={(tag) => {
                      console.log('Tag clicked:', tag);
                      // Could filter memories by tag
                    }}
                    maxTags={50}
                    showWeightSlider={true}
                  />
                )}
              </Box>
            </Tabs.Content>
          </Tabs.Root>
        </VStack>
      </Card>
    </VStack>
  );
};

export default AIMemoryManagement;