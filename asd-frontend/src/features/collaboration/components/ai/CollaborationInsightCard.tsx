import {
  VStack,
  HStack,
  Heading,
  Text,
  Card,
  Badge,
  Wrap,
  WrapItem,
  Progress,
  Divider
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FiTrendingUp, FiTrendingDown, FiMinus, FiActivity } from "react-icons/fi";
import type { AICollaborationInsight } from "../types";

interface CollaborationInsightCardProps extends HTMLChakraProps<"div"> {
  insight: AICollaborationInsight;
  showDetails?: boolean;
}

const CollaborationInsightCard: FC<CollaborationInsightCardProps> = (props) => {
  const { insight, showDetails = true, ...rest } = props;

  const getHealthColor = (score: number) => {
    if (score >= 80) return 'green';
    if (score >= 60) return 'yellow';
    return 'red';
  };

  const getProgressStatusColor = (status: string) => {
    switch (status) {
      case 'on-track':
        return 'green';
      case 'at-risk':
        return 'orange';
      case 'blocked':
        return 'red';
      case 'completed':
        return 'blue';
      default:
        return 'gray';
    }
  };

  const getProgressStatusText = (status: string) => {
    switch (status) {
      case 'on-track':
        return '进展顺利';
      case 'at-risk':
        return '存在风险';
      case 'blocked':
        return '遇到阻碍';
      case 'completed':
        return '已完成';
      default:
        return '未知状态';
    }
  };

  const getTrendIcon = (trend: string, size = 16) => {
    switch (trend) {
      case 'increasing':
      case 'improving':
      case 'ahead':
        return <FiTrendingUp size={size} color="green" />;
      case 'decreasing':
      case 'declining':
      case 'behind':
        return <FiTrendingDown size={size} color="red" />;
      case 'stable':
      case 'on-time':
        return <FiMinus size={size} color="gray" />;
      default:
        return <FiActivity size={size} color="gray" />;
    }
  };

  const getTrendText = (trend: string) => {
    switch (trend) {
      case 'increasing': return '上升';
      case 'decreasing': return '下降';
      case 'stable': return '稳定';
      case 'improving': return '改善中';
      case 'declining': return '下降';
      case 'ahead': return '超前';
      case 'on-time': return '按时';
      case 'behind': return '滞后';
      default: return '未知';
    }
  };

  return (
    <VStack align="stretch" gap={6} {...rest}>
      {/* 协作状态总览 */}
      <Card p={6}>
        <VStack align="stretch" gap={4}>
          <HStack justify="space-between" align="center">
            <Heading size="lg">协作洞察概览</Heading>
            <Badge 
              colorScheme={getProgressStatusColor(insight.progressStatus)} 
              fontSize="sm"
              px={3}
              py={1}
              borderRadius="full"
            >
              {getProgressStatusText(insight.progressStatus)}
            </Badge>
          </HStack>
          
          <Text color="gray.600" fontSize="md" lineHeight="1.6">
            {insight.summary}
          </Text>

          {showDetails && (
            <>
              <Divider />
              
              {/* 协作健康度指标 */}
              <VStack align="stretch" gap={4}>
                <Heading size="md">健康度指标</Heading>
                
                <VStack align="stretch" gap={3}>
                  {/* 沟通质量 */}
                  <HStack justify="space-between">
                    <Text fontSize="sm" fontWeight="medium">沟通质量</Text>
                    <HStack gap={2}>
                      <Progress 
                        value={insight.collaborationHealth.communicationScore}
                        colorScheme={getHealthColor(insight.collaborationHealth.communicationScore)}
                        size="sm"
                        width="100px"
                        borderRadius="full"
                      />
                      <Text fontSize="sm" fontWeight="bold" minW="40px">
                        {insight.collaborationHealth.communicationScore}%
                      </Text>
                    </HStack>
                  </HStack>

                  {/* 参与度 */}
                  <HStack justify="space-between">
                    <Text fontSize="sm" fontWeight="medium">成员参与度</Text>
                    <HStack gap={2}>
                      <Progress 
                        value={insight.collaborationHealth.engagementLevel}
                        colorScheme={getHealthColor(insight.collaborationHealth.engagementLevel)}
                        size="sm"
                        width="100px"
                        borderRadius="full"
                      />
                      <Text fontSize="sm" fontWeight="bold" minW="40px">
                        {insight.collaborationHealth.engagementLevel}%
                      </Text>
                    </HStack>
                  </HStack>

                  {/* 目标一致性 */}
                  <HStack justify="space-between">
                    <Text fontSize="sm" fontWeight="medium">目标一致性</Text>
                    <HStack gap={2}>
                      <Progress 
                        value={insight.collaborationHealth.goalAlignment}
                        colorScheme={getHealthColor(insight.collaborationHealth.goalAlignment)}
                        size="sm"
                        width="100px"
                        borderRadius="full"
                      />
                      <Text fontSize="sm" fontWeight="bold" minW="40px">
                        {insight.collaborationHealth.goalAlignment}%
                      </Text>
                    </HStack>
                  </HStack>

                  {/* 整体健康度 */}
                  <HStack justify="space-between" pt={2} borderTop="1px" borderColor="gray.200">
                    <Text fontSize="md" fontWeight="bold">整体健康度</Text>
                    <HStack gap={2}>
                      <Progress 
                        value={insight.collaborationHealth.overallHealth}
                        colorScheme={getHealthColor(insight.collaborationHealth.overallHealth)}
                        size="md"
                        width="120px"
                        borderRadius="full"
                      />
                      <Text fontSize="md" fontWeight="bold" minW="40px">
                        {insight.collaborationHealth.overallHealth}%
                      </Text>
                    </HStack>
                  </HStack>
                </VStack>
              </VStack>
            </>
          )}
        </VStack>
      </Card>

      {/* 关键发现 */}
      <Card p={6}>
        <VStack align="stretch" gap={4}>
          <Heading size="md">关键发现</Heading>
          <VStack align="stretch" gap={3}>
            {insight.keyFindings.map((finding, index) => (
              <HStack key={index} align="start" gap={3}>
                <Badge colorScheme="blue" borderRadius="full" p={2}>
                  {index + 1}
                </Badge>
                <Text fontSize="md" lineHeight="1.6" flex={1}>
                  {finding}
                </Text>
              </HStack>
            ))}
          </VStack>
        </VStack>
      </Card>

      {/* 趋势分析 */}
      {showDetails && (
        <Card p={6}>
          <VStack align="stretch" gap={4}>
            <Heading size="md">趋势分析</Heading>
            
            <Wrap gap={6}>
              {/* 活动趋势 */}
              <WrapItem>
                <VStack align="center" gap={2} p={4} borderRadius="lg" bg="gray.50" minW="120px">
                  {getTrendIcon(insight.trends.activityTrend, 24)}
                  <VStack gap={0}>
                    <Text fontSize="sm" fontWeight="bold">活动趋势</Text>
                    <Text fontSize="xs" color="gray.600">
                      {getTrendText(insight.trends.activityTrend)}
                    </Text>
                  </VStack>
                </VStack>
              </WrapItem>

              {/* 参与趋势 */}
              <WrapItem>
                <VStack align="center" gap={2} p={4} borderRadius="lg" bg="gray.50" minW="120px">
                  {getTrendIcon(insight.trends.engagementTrend, 24)}
                  <VStack gap={0}>
                    <Text fontSize="sm" fontWeight="bold">参与趋势</Text>
                    <Text fontSize="xs" color="gray.600">
                      {getTrendText(insight.trends.engagementTrend)}
                    </Text>
                  </VStack>
                </VStack>
              </WrapItem>

              {/* 完成趋势 */}
              <WrapItem>
                <VStack align="center" gap={2} p={4} borderRadius="lg" bg="gray.50" minW="120px">
                  {getTrendIcon(insight.trends.completionTrend, 24)}
                  <VStack gap={0}>
                    <Text fontSize="sm" fontWeight="bold">完成趋势</Text>
                    <Text fontSize="xs" color="gray.600">
                      {getTrendText(insight.trends.completionTrend)}
                    </Text>
                  </VStack>
                </VStack>
              </WrapItem>
            </Wrap>
          </VStack>
        </Card>
      )}
    </VStack>
  );
};

export { CollaborationInsightCard };