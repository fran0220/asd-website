import {
  VStack,
  HStack,
  Heading,
  Text,
  Card,
  Button,
  Badge,
  Icon,
  Divider,
  Tooltip
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { 
  FiBookOpen, 
  FiCalendar, 
  FiMessageCircle, 
  FiTarget, 
  FiStar,
  FiClock,
  FiArrowRight,
  FiTrendingUp
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import type { ActionableRecommendation } from "../types";

interface ActionableSuggestionsProps extends HTMLChakraProps<"div"> {
  recommendations: ActionableRecommendation[];
  onActionClick?: (recommendation: ActionableRecommendation) => void;
  maxVisible?: number;
}

const ActionableSuggestions: FC<ActionableSuggestionsProps> = (props) => {
  const { recommendations, onActionClick, maxVisible, ...rest } = props;
  const navigate = useNavigate();

  const getRecommendationIcon = (type: string) => {
    switch (type) {
      case 'create-course':
        return FiBookOpen;
      case 'schedule-meeting':
        return FiCalendar;
      case 'send-message':
        return FiMessageCircle;
      case 'update-goal':
        return FiTarget;
      case 'request-feedback':
        return FiStar;
      default:
        return FiTarget;
    }
  };

  const getRecommendationTypeText = (type: string) => {
    switch (type) {
      case 'create-course':
        return '课程创建';
      case 'schedule-meeting':
        return '会议安排';
      case 'send-message':
        return '消息沟通';
      case 'update-goal':
        return '目标更新';
      case 'request-feedback':
        return '反馈收集';
      default:
        return '其他操作';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'red';
      case 'medium':
        return 'orange';
      case 'low':
        return 'green';
      default:
        return 'gray';
    }
  };

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'high':
        return '高优先级';
      case 'medium':
        return '中优先级';
      case 'low':
        return '低优先级';
      default:
        return '未知优先级';
    }
  };

  const handleActionClick = (recommendation: ActionableRecommendation) => {
    // Call custom handler first
    onActionClick?.(recommendation);

    // Handle navigation if actionUrl is provided
    if (recommendation.actionUrl) {
      if (recommendation.actionUrl.startsWith('/')) {
        // Internal navigation
        navigate(recommendation.actionUrl);
      } else {
        // External link
        window.open(recommendation.actionUrl, '_blank', 'noopener,noreferrer');
      }
    } else {
      // Default actions based on type
      switch (recommendation.type) {
        case 'create-course':
          navigate('/app/courses/create');
          break;
        case 'schedule-meeting':
          // TODO: Open meeting scheduler
          console.log('Opening meeting scheduler...');
          break;
        case 'send-message':
          // TODO: Open message composer
          console.log('Opening message composer...');
          break;
        case 'update-goal':
          // TODO: Open goal editor
          console.log('Opening goal editor...');
          break;
        case 'request-feedback':
          // TODO: Open feedback form
          console.log('Opening feedback form...');
          break;
        default:
          console.log('Unknown action type:', recommendation.type);
      }
    }
  };

  const displayRecommendations = maxVisible ? recommendations.slice(0, maxVisible) : recommendations;
  const hasMore = maxVisible && recommendations.length > maxVisible;

  if (recommendations.length === 0) {
    return (
      <Card p={6} {...rest}>
        <VStack gap={4}>
          <Icon as={FiTrendingUp} boxSize={12} color="gray.400" />
          <VStack gap={2}>
            <Text fontWeight="medium" color="gray.600">暂无建议</Text>
            <Text fontSize="sm" color="gray.500" textAlign="center">
              当前协作状态良好，暂无需要特别关注的建议操作
            </Text>
          </VStack>
        </VStack>
      </Card>
    );
  }

  return (
    <VStack align="stretch" gap={4} {...rest}>
      <HStack justify="space-between" align="center">
        <Heading size="md">建议操作</Heading>
        {recommendations.length > 0 && (
          <Badge colorScheme="blue" variant="subtle" px={2} py={1} borderRadius="full">
            {recommendations.length} 项建议
          </Badge>
        )}
      </HStack>

      <VStack align="stretch" gap={3}>
        {displayRecommendations.map((recommendation, index) => (
          <Card 
            key={recommendation.id}
            variant="outline" 
            p={4}
            cursor="pointer"
            _hover={{ 
              shadow: 'md',
              borderColor: 'blue.300'
            }}
            transition="all 0.2s"
            onClick={() => handleActionClick(recommendation)}
          >
            <VStack align="stretch" gap={3}>
              {/* Header */}
              <HStack justify="space-between" align="start">
                <HStack gap={3} flex={1}>
                  <Icon 
                    as={getRecommendationIcon(recommendation.type)}
                    boxSize={5}
                    color="blue.500"
                  />
                  <VStack align="start" gap={1} flex={1}>
                    <Text fontWeight="bold" fontSize="md" lineHeight="1.2">
                      {recommendation.title}
                    </Text>
                    <Badge 
                      size="sm"
                      colorScheme="blue"
                      variant="subtle"
                    >
                      {getRecommendationTypeText(recommendation.type)}
                    </Badge>
                  </VStack>
                </HStack>
                
                <VStack align="end" gap={1}>
                  <Badge 
                    colorScheme={getPriorityColor(recommendation.priority)}
                    variant="solid"
                    size="sm"
                  >
                    {getPriorityText(recommendation.priority)}
                  </Badge>
                  {recommendation.dueDate && (
                    <HStack gap={1}>
                      <Icon as={FiClock} boxSize={3} color="gray.500" />
                      <Text fontSize="xs" color="gray.500">
                        {recommendation.dueDate.toLocaleDateString('zh-CN')}
                      </Text>
                    </HStack>
                  )}
                </VStack>
              </HStack>

              {/* Description */}
              <Text fontSize="sm" color="gray.600" lineHeight="1.5">
                {recommendation.description}
              </Text>

              {/* Impact */}
              {recommendation.estimatedImpact && (
                <>
                  <Divider />
                  <HStack gap={2}>
                    <Icon as={FiTrendingUp} boxSize={4} color="green.500" />
                    <Text fontSize="sm" color="green.600" fontWeight="medium">
                      预期效果：{recommendation.estimatedImpact}
                    </Text>
                  </HStack>
                </>
              )}

              {/* Action Button */}
              <HStack justify="end" pt={2}>
                <Button
                  size="sm"
                  colorScheme="blue"
                  variant="ghost"
                  rightIcon={<FiArrowRight />}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleActionClick(recommendation);
                  }}
                >
                  立即执行
                </Button>
              </HStack>
            </VStack>
          </Card>
        ))}
      </VStack>

      {/* Show More Indicator */}
      {hasMore && (
        <Card variant="outline" p={4}>
          <HStack justify="center">
            <Text fontSize="sm" color="gray.500">
              还有 {recommendations.length - maxVisible!} 项建议未显示
            </Text>
          </HStack>
        </Card>
      )}
    </VStack>
  );
};

export { ActionableSuggestions };