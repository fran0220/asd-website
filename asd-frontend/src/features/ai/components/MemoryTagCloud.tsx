import {
  Wrap,
  Tag,
  Text,
  Box,
  VStack,
  HStack,
  Slider,
  chakra,
  type HTMLChakraProps
} from "@chakra-ui/react";
import type { FC } from "react";
import { useState, useMemo } from "react";
import type { UserMemory } from "../types";

interface TagData {
  name: string;
  weight: number;
  category: string;
  memoryCount: number;
  confidence: number;
}

interface MemoryTagCloudProps extends HTMLChakraProps<"div"> {
  memories: UserMemory[];
  onTagClick?: (tag: TagData) => void;
  selectedTags?: string[];
  maxTags?: number;
  showWeightSlider?: boolean;
}

const MemoryTagCloud: FC<MemoryTagCloudProps> = (props) => {
  const {
    memories,
    onTagClick,
    selectedTags = [],
    maxTags = 50,
    showWeightSlider = true,
    ...rest
  } = props;

  const [minWeight, setMinWeight] = useState(0.3);

  // Extract and analyze tags from memories
  const tagData = useMemo(() => {
    const tagMap = new Map<string, TagData>();

    memories.forEach(memory => {
      // Extract keywords from memory content for tag generation
      const keywords = extractKeywords(memory.content);
      
      keywords.forEach(keyword => {
        const existing = tagMap.get(keyword);
        if (existing) {
          existing.weight += memory.metadata.importance / 10 * memory.metadata.confidence;
          existing.memoryCount += 1;
          existing.confidence = Math.max(existing.confidence, memory.metadata.confidence);
        } else {
          tagMap.set(keyword, {
            name: keyword,
            weight: memory.metadata.importance / 10 * memory.metadata.confidence,
            category: memory.category,
            memoryCount: 1,
            confidence: memory.metadata.confidence
          });
        }
      });
    });

    // Convert to array and sort by weight
    return Array.from(tagMap.values())
      .filter(tag => tag.weight >= minWeight)
      .sort((a, b) => b.weight - a.weight)
      .slice(0, maxTags);
  }, [memories, minWeight, maxTags]);

  // Extract keywords from memory content (simple implementation)
  const extractKeywords = (content: string): string[] => {
    // Simple keyword extraction - in production, this would use NLP
    const commonWords = ['的', '是', '在', '有', '和', '了', '与', '对', '为', '更', '等', '及', '用户', '可以', '通过'];
    const words = content
      .replace(/[，。！？；：、""''（）【】]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 1 && !commonWords.includes(word))
      .filter(word => !/^\d+$/.test(word)); // Remove pure numbers

    // Count word frequency
    const wordCount = new Map<string, number>();
    words.forEach(word => {
      wordCount.set(word, (wordCount.get(word) || 0) + 1);
    });

    // Return top words as keywords
    return Array.from(wordCount.entries())
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([word]) => word);
  };

  // Get tag size based on weight
  const getTagSize = (weight: number): 'sm' | 'md' | 'lg' => {
    if (weight >= 0.8) return 'lg';
    if (weight >= 0.5) return 'md';
    return 'sm';
  };

  // Get tag color based on category
  const getTagColor = (category: string): string => {
    const colorMap = {
      'matching': 'blue',
      'collaboration': 'green', 
      'chat': 'purple',
      'general': 'gray'
    };
    return colorMap[category as keyof typeof colorMap] || 'gray';
  };

  // Handle tag click
  const handleTagClick = (tag: TagData) => {
    onTagClick?.(tag);
  };

  return (
    <VStack align="stretch" gap={4} {...rest}>
      {showWeightSlider && (
        <Box>
          <HStack justify="space-between" mb={2}>
            <Text fontSize="sm" fontWeight="medium">标签权重阈值</Text>
            <Text fontSize="sm" color="gray.600">{(minWeight * 100).toFixed(0)}%</Text>
          </HStack>
          <Slider
            value={minWeight}
            onChange={setMinWeight}
            min={0}
            max={1}
            step={0.1}
            colorScheme="blue"
            size="sm"
          >
            <Slider.Track>
              <Slider.FilledTrack />
            </Slider.Track>
            <Slider.Thumb />
          </Slider>
        </Box>
      )}

      {tagData.length === 0 ? (
        <Box textAlign="center" py={8}>
          <Text color="gray.500" mb={1}>
            暂无标签数据
          </Text>
          <Text fontSize="sm" color="gray.400">
            AI将从您的记忆中提取关键兴趣标签
          </Text>
        </Box>
      ) : (
        <Box>
          <HStack justify="space-between" mb={3}>
            <Text fontSize="sm" fontWeight="medium">
              兴趣标签云 ({tagData.length} 个标签)
            </Text>
            <Text fontSize="xs" color="gray.500">
              标签大小反映重要程度
            </Text>
          </HStack>
          
          <Wrap gap="2" justify="center">
            {tagData.map((tag) => (
              <Tag
                key={tag.name}
                size={getTagSize(tag.weight)}
                colorScheme={getTagColor(tag.category)}
                variant={selectedTags.includes(tag.name) ? 'solid' : 'subtle'}
                cursor="pointer"
                transition="all 0.2s"
                _hover={{
                  transform: 'translateY(-1px)',
                  shadow: 'md',
                }}
                onClick={() => handleTagClick(tag)}
                title={`类别: ${tag.category} | 权重: ${(tag.weight * 100).toFixed(1)}% | 相关记忆: ${tag.memoryCount}条`}
              >
                <Tag.Label>
                  {tag.name}
                </Tag.Label>
                {tag.memoryCount > 1 && (
                  <Tag.EndElement>
                    <Text fontSize="xs" opacity={0.8}>
                      {tag.memoryCount}
                    </Text>
                  </Tag.EndElement>
                )}
              </Tag>
            ))}
          </Wrap>

          {/* Tag Legend */}
          <Box mt={4} p={3} bg="gray.50" borderRadius="md">
            <Text fontSize="sm" fontWeight="medium" mb={2}>标签图例</Text>
            <Wrap gap="2">
              <HStack>
                <Tag size="sm" colorScheme="blue" variant="subtle">
                  <Tag.Label>匹配</Tag.Label>
                </Tag>
              </HStack>
              <HStack>
                <Tag size="sm" colorScheme="green" variant="subtle">
                  <Tag.Label>协作</Tag.Label>
                </Tag>
              </HStack>
              <HStack>
                <Tag size="sm" colorScheme="purple" variant="subtle">
                  <Tag.Label>对话</Tag.Label>
                </Tag>
              </HStack>
              <HStack>
                <Tag size="sm" colorScheme="gray" variant="subtle">
                  <Tag.Label>通用</Tag.Label>
                </Tag>
              </HStack>
            </Wrap>
          </Box>
        </Box>
      )}
    </VStack>
  );
};

export default MemoryTagCloud;