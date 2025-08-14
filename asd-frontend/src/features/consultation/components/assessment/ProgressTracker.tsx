/**
 * Progress Tracker Component
 * Dashboard for tracking assessment progress over time
 */

import React from 'react';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Card,
  CardBody,
  Badge,
  Progress,
  SimpleGrid,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  StatArrow,
  Icon,
  Alert,
  AlertIcon,
  Spinner,
  useColorModeValue,
} from '@chakra-ui/react';
import { TrendingUpIcon, TrendingDownIcon, AlertTriangleIcon } from '@chakra-ui/icons';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { useAssessmentProgress, type ProgressComparison } from '../../api/assessment-hooks';

interface ProgressTrackerProps {
  consultationId: string;
}

export const ProgressTracker: React.FC<ProgressTrackerProps> = ({
  consultationId,
}) => {
  const { data: progressData, isLoading, error } = useAssessmentProgress(consultationId);

  const cardBg = useColorModeValue('white', 'gray.800');
  const improvementColor = useColorModeValue('green.500', 'green.300');
  const concernColor = useColorModeValue('red.500', 'red.300');
  const neutralColor = useColorModeValue('gray.500', 'gray.400');

  if (isLoading) {
    return (
      <Card>
        <CardBody>
          <VStack spacing={4}>
            <Spinner size="lg" />
            <Text>加载进度数据中...</Text>
          </VStack>
        </CardBody>
      </Card>
    );
  }

  if (error) {
    return (
      <Alert status="error">
        <AlertIcon />
        加载进度数据失败，请稍后重试
      </Alert>
    );
  }

  if (!progressData) {
    return (
      <Alert status="info">
        <AlertIcon />
        暂无进度数据，请先完成评估
      </Alert>
    );
  }

  const { currentAssessment, previousAssessments, progressMetrics } = progressData;

  const formatAssessmentType = (type: string) => {
    switch (type) {
      case 'INITIAL':
        return '初始评估';
      case 'PROGRESS':
        return '进度评估';
      case 'COMPREHENSIVE':
        return '综合评估';
      default:
        return type;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 4) return 'green';
    if (score >= 3) return 'yellow';
    if (score >= 2) return 'orange';
    return 'red';
  };

  const getChangeIcon = (change: number) => {
    if (change > 0) return TrendingUpIcon;
    if (change < 0) return TrendingDownIcon;
    return undefined;
  };

  const getChangeColor = (change: number) => {
    if (change > 0) return improvementColor;
    if (change < 0) return concernColor;
    return neutralColor;
  };

  return (
    <VStack spacing={6} align="stretch">
      {/* 概览统计 */}
      <Card bg={cardBg}>
        <CardBody>
          <VStack spacing={4} align="stretch">
            <Heading size="md">进度概览</Heading>
            
            <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={4}>
              <Stat>
                <StatLabel>总体评分</StatLabel>
                <StatNumber color={getScoreColor(progressMetrics.overallScore)}>
                  {progressMetrics.overallScore.toFixed(1)}
                </StatNumber>
                <StatHelpText>
                  {progressMetrics.scoreChange !== 0 && (
                    <HStack spacing={1}>
                      <StatArrow
                        type={progressMetrics.scoreChange > 0 ? 'increase' : 'decrease'}
                      />
                      <Text>{Math.abs(progressMetrics.scoreChange).toFixed(1)}</Text>
                    </HStack>
                  )}
                </StatHelpText>
              </Stat>

              <Stat>
                <StatLabel>改善领域</StatLabel>
                <StatNumber color={improvementColor}>
                  {progressMetrics.improvementAreas.length}
                </StatNumber>
                <StatHelpText>项能力提升</StatHelpText>
              </Stat>

              <Stat>
                <StatLabel>关注领域</StatLabel>
                <StatNumber color={concernColor}>
                  {progressMetrics.concernAreas.length}
                </StatNumber>
                <StatHelpText>项需要关注</StatHelpText>
              </Stat>

              <Stat>
                <StatLabel>评估次数</StatLabel>
                <StatNumber>{previousAssessments.length + 1}</StatNumber>
                <StatHelpText>累计评估</StatHelpText>
              </Stat>
            </SimpleGrid>
          </VStack>
        </CardBody>
      </Card>

      {/* 详细进度分析 */}
      <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={6}>
        {/* 改善领域 */}
        <Card bg={cardBg}>
          <CardBody>
            <VStack spacing={4} align="stretch">
              <HStack>
                <Icon as={TrendingUpIcon} color={improvementColor} />
                <Heading size="sm" color={improvementColor}>
                  改善领域 ({progressMetrics.improvementAreas.length})
                </Heading>
              </HStack>
              
              {progressMetrics.improvementAreas.length > 0 ? (
                <VStack spacing={2} align="stretch">
                  {progressMetrics.improvementAreas.map((area, index) => (
                    <HStack key={index} justify="space-between">
                      <Text fontSize="sm">{area}</Text>
                      <Badge colorScheme="green" size="sm">
                        改善
                      </Badge>
                    </HStack>
                  ))}
                </VStack>
              ) : (
                <Text fontSize="sm" color="gray.500">
                  暂无显著改善领域
                </Text>
              )}
            </VStack>
          </CardBody>
        </Card>

        {/* 关注领域 */}
        <Card bg={cardBg}>
          <CardBody>
            <VStack spacing={4} align="stretch">
              <HStack>
                <Icon as={AlertTriangleIcon} color={concernColor} />
                <Heading size="sm" color={concernColor}>
                  关注领域 ({progressMetrics.concernAreas.length})
                </Heading>
              </HStack>
              
              {progressMetrics.concernAreas.length > 0 ? (
                <VStack spacing={2} align="stretch">
                  {progressMetrics.concernAreas.map((area, index) => (
                    <HStack key={index} justify="space-between">
                      <Text fontSize="sm">{area}</Text>
                      <Badge colorScheme="red" size="sm">
                        需关注
                      </Badge>
                    </HStack>
                  ))}
                </VStack>
              ) : (
                <Text fontSize="sm" color="gray.500">
                  暂无需要特别关注的领域
                </Text>
              )}
            </VStack>
          </CardBody>
        </Card>
      </SimpleGrid>

      {/* 评估历史 */}
      <Card bg={cardBg}>
        <CardBody>
          <VStack spacing={4} align="stretch">
            <Heading size="md">评估历史</Heading>
            
            <VStack spacing={3} align="stretch">
              {/* 当前评估 */}
              <Card variant="outline" borderColor="blue.200">
                <CardBody>
                  <HStack justify="space-between" align="flex-start">
                    <VStack align="flex-start" spacing={1}>
                      <HStack>
                        <Badge colorScheme="blue">当前</Badge>
                        <Text fontWeight="medium">
                          {formatAssessmentType(currentAssessment.assessmentType)}
                        </Text>
                      </HStack>
                      <Text fontSize="sm" color="gray.600">
                        {format(new Date(currentAssessment.createdAt), 'yyyy年MM月dd日', {
                          locale: zhCN,
                        })}
                      </Text>
                      {currentAssessment.recommendations && (
                        <Text fontSize="sm" noOfLines={2}>
                          {currentAssessment.recommendations}
                        </Text>
                      )}
                    </VStack>
                    <VStack align="flex-end" spacing={1}>
                      <Text fontSize="lg" fontWeight="bold" color="blue.500">
                        {progressMetrics.overallScore.toFixed(1)}
                      </Text>
                      <Text fontSize="xs" color="gray.500">
                        总体评分
                      </Text>
                    </VStack>
                  </HStack>
                </CardBody>
              </Card>

              {/* 历史评估 */}
              {previousAssessments.map((assessment, index) => (
                <Card key={assessment.id} variant="outline">
                  <CardBody>
                    <HStack justify="space-between" align="flex-start">
                      <VStack align="flex-start" spacing={1}>
                        <HStack>
                          <Badge variant="outline">
                            {previousAssessments.length - index}
                          </Badge>
                          <Text fontSize="sm">
                            {formatAssessmentType(assessment.assessmentType)}
                          </Text>
                        </HStack>
                        <Text fontSize="sm" color="gray.600">
                          {format(new Date(assessment.createdAt), 'yyyy年MM月dd日', {
                            locale: zhCN,
                          })}
                        </Text>
                        {assessment.recommendations && (
                          <Text fontSize="sm" color="gray.600" noOfLines={1}>
                            {assessment.recommendations}
                          </Text>
                        )}
                      </VStack>
                      <VStack align="flex-end" spacing={1}>
                        <Text fontSize="sm" fontWeight="medium">
                          评分记录
                        </Text>
                        <Text fontSize="xs" color="gray.500">
                          历史数据
                        </Text>
                      </VStack>
                    </HStack>
                  </CardBody>
                </Card>
              ))}
            </VStack>
          </VStack>
        </CardBody>
      </Card>
    </VStack>
  );
};