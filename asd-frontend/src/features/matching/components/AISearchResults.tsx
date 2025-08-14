import { 
  Box, 
  VStack,
  HStack,
  Text,
  Spinner,
  Alert,
  Badge,
  Button,
  SimpleGrid,
  Fade,
  useColorModeValue
} from "@chakra-ui/react";
import { SearchIcon, RepeatIcon } from "react-icons/ai";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import type { 
  ProfessionalCard, 
  ParentNeedCard, 
  UserRole 
} from "../types";
import { AIRecommendationCard } from "./AIRecommendationCard";

interface AISearchMetadata {
  queryInterpretation: string;
  confidence: number;
  searchStrategy: string;
  totalResults: number;
  processingTime?: number;
}

interface AIReasoning {
  professionalId: string;
  score: number;
  reasons: string[];
  matchFactors: {
    specialization: number;
    availability: number;
    location: number;
    experience: number;
    reviews: number;
  };
}

interface AISearchResultsProps extends HTMLChakraProps<"div"> {
  results: (ProfessionalCard | ParentNeedCard)[];
  reasoning: AIReasoning[];
  metadata: AISearchMetadata;
  userRole: UserRole;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onCardClick?: (id: string) => void;
  onChatClick?: (targetUser: { id: string; name: string; avatar: string; role: UserRole }) => void;
  displayMode?: 'grid' | 'list';
}

const AISearchResults: FC<AISearchResultsProps> = (props) => {
  const {
    results = [],
    reasoning = [],
    metadata,
    userRole,
    isLoading = false,
    error = null,
    onRetry,
    onCardClick,
    onChatClick,
    displayMode = 'grid',
    ...rest
  } = props;

  const bgColor = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.600");

  // Loading state
  if (isLoading) {
    return (
      <Box {...rest}>
        <VStack gap={6} align="center" py={12}>
          <Spinner size="lg" color="blue.500" thickness="4px" />
          <VStack gap={2}>
            <Text fontSize="lg" fontWeight="medium" color="gray.700">
              AI正在分析您的需求...
            </Text>
            <Text fontSize="sm" color="gray.500">
              正在为您匹配最合适的{userRole === 'parent' ? '专业人员' : '家长需求'}
            </Text>
          </VStack>
        </VStack>
      </Box>
    );
  }

  // Error state
  if (error) {
    return (
      <Box {...rest}>
        <Alert.Root status="error" borderRadius="md" bg="red.50" borderColor="red.200">
          <VStack align="stretch" gap={4} w="full">
            <HStack>
              <Alert.Icon />
              <VStack align="start" flex={1} gap={1}>
                <Alert.Title fontSize="md">AI搜索失败</Alert.Title>
                <Alert.Description fontSize="sm">
                  {error || '抱歉，AI搜索遇到了问题，请稍后重试。'}
                </Alert.Description>
              </VStack>
            </HStack>
            {onRetry && (
              <Button
                size="sm"
                colorScheme="red"
                variant="outline"
                leftIcon={<RepeatIcon />}
                onClick={onRetry}
                alignSelf="flex-start"
              >
                重新搜索
              </Button>
            )}
          </VStack>
        </Alert.Root>
      </Box>
    );
  }

  // No results
  if (results.length === 0) {
    return (
      <Box {...rest}>
        <VStack gap={4} align="center" py={12}>
          <SearchIcon size={48} color="gray.400" />
          <VStack gap={2}>
            <Text fontSize="lg" fontWeight="medium" color="gray.600">
              没有找到匹配的{userRole === 'parent' ? '专业人员' : '需求'}
            </Text>
            <Text fontSize="sm" color="gray.500" textAlign="center" maxW="400px">
              请尝试调整您的搜索条件，或使用不同的描述方式来获得更好的匹配结果。
            </Text>
          </VStack>
          {onRetry && (
            <Button
              size="sm"
              colorScheme="blue"
              variant="outline"
              leftIcon={<SearchIcon />}
              onClick={onRetry}
            >
              调整搜索条件
            </Button>
          )}
        </VStack>
      </Box>
    );
  }

  const getReasoningForResult = (resultId: string): AIReasoning | undefined => {
    return reasoning.find(r => r.professionalId === resultId);
  };

  return (
    <Box {...rest}>
      <VStack gap={6} align="stretch">
        {/* AI Search Metadata */}
        <Fade in>
          <Box
            p={4}
            bg={bgColor}
            border="1px"
            borderColor={borderColor}
            borderRadius="md"
            position="relative"
          >
            <VStack gap={3} align="stretch">
              <HStack justify="space-between" align="flex-start">
                <VStack align="start" gap={1} flex={1}>
                  <HStack>
                    <Text fontSize="sm" fontWeight="semibold" color="blue.600">
                      AI理解您的需求为
                    </Text>
                    <Badge colorScheme="blue" variant="outline" fontSize="xs">
                      置信度 {Math.round(metadata.confidence * 100)}%
                    </Badge>
                  </HStack>
                  <Text fontSize="sm" color="gray.700" fontStyle="italic">
                    "{metadata.queryInterpretation}"
                  </Text>
                </VStack>
                
                <VStack align="end" gap={1}>
                  <Text fontSize="xs" color="gray.500">
                    搜索策略: {metadata.searchStrategy}
                  </Text>
                  <Text fontSize="xs" color="gray.500">
                    找到 {metadata.totalResults} 个匹配结果
                  </Text>
                  {metadata.processingTime && (
                    <Text fontSize="xs" color="gray.500">
                      处理时间: {metadata.processingTime}ms
                    </Text>
                  )}
                </VStack>
              </HStack>
            </VStack>
          </Box>
        </Fade>

        {/* Results Grid/List */}
        <Box>
          {displayMode === 'grid' ? (
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={4}>
              {results.map((result) => {
                const resultReasoning = getReasoningForResult(result.id);
                return (
                  <Fade in key={result.id}>
                    <AIRecommendationCard
                      data={result}
                      userRole={userRole}
                      reasoning={resultReasoning}
                      onClick={() => onCardClick?.(result.id)}
                      onChatClick={onChatClick}
                    />
                  </Fade>
                );
              })}
            </SimpleGrid>
          ) : (
            <VStack gap={4} align="stretch">
              {results.map((result) => {
                const resultReasoning = getReasoningForResult(result.id);
                return (
                  <Fade in key={result.id}>
                    <AIRecommendationCard
                      data={result}
                      userRole={userRole}
                      reasoning={resultReasoning}
                      onClick={() => onCardClick?.(result.id)}
                      onChatClick={onChatClick}
                      layout="horizontal"
                    />
                  </Fade>
                );
              })}
            </VStack>
          )}
        </Box>

        {/* Results Summary */}
        <Box textAlign="center">
          <Text fontSize="sm" color="gray.500">
            显示 {results.length} 个AI推荐的{userRole === 'parent' ? '专业人员' : '需求'}结果
          </Text>
        </Box>
      </VStack>
    </Box>
  );
};

export { AISearchResults };