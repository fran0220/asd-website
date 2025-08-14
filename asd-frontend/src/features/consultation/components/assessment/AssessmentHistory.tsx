/**
 * Assessment History Component
 * Timeline view of all assessments for a client
 */

import React, { useState } from 'react';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Card,
  CardBody,
  Badge,
  Button,
  Icon,
  Select,
  SimpleGrid,
  Spinner,
  Alert,
  AlertIcon,
  useColorModeValue,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
} from '@chakra-ui/react';
import { CalendarIcon, FileTextIcon, TrendingUpIcon, EyeIcon } from '@chakra-ui/icons';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import {
  useAssessments,
  useAssessment,
  type Assessment,
} from '../../api/assessment-hooks';
import { ReportViewer } from './ReportViewer';

interface AssessmentHistoryProps {
  consultationId?: string;
  clientUserId?: string;
}

export const AssessmentHistory: React.FC<AssessmentHistoryProps> = ({
  consultationId,
  clientUserId,
}) => {
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<'ALL' | 'INITIAL' | 'PROGRESS' | 'COMPREHENSIVE'>('ALL');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'DRAFT' | 'COMPLETED' | 'REVIEWED'>('ALL');

  const { isOpen, onOpen, onClose } = useDisclosure();

  const cardBg = useColorModeValue('white', 'gray.800');
  const timelineBg = useColorModeValue('gray.100', 'gray.600');

  // 构建查询参数
  const queryParams = {
    ...(consultationId && { consultationId }),
    ...(filterType !== 'ALL' && { assessmentType: filterType }),
    ...(filterStatus !== 'ALL' && { status: filterStatus }),
    limit: 50,
  };

  const { data: assessmentsData, isLoading, error } = useAssessments(queryParams);
  const { data: selectedAssessment } = useAssessment(selectedAssessmentId || '');

  const assessments = assessmentsData?.assessments || [];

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

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'INITIAL':
        return 'blue';
      case 'PROGRESS':
        return 'green';
      case 'COMPREHENSIVE':
        return 'purple';
      default:
        return 'gray';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'green';
      case 'DRAFT':
        return 'yellow';
      case 'REVIEWED':
        return 'blue';
      default:
        return 'gray';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return '已完成';
      case 'DRAFT':
        return '草稿';
      case 'REVIEWED':
        return '已审核';
      default:
        return status;
    }
  };

  const handleViewAssessment = (assessmentId: string) => {
    setSelectedAssessmentId(assessmentId);
    onOpen();
  };

  if (isLoading) {
    return (
      <Card>
        <CardBody>
          <VStack spacing={4}>
            <Spinner size="lg" />
            <Text>加载评估历史中...</Text>
          </VStack>
        </CardBody>
      </Card>
    );
  }

  if (error) {
    return (
      <Alert status="error">
        <AlertIcon />
        加载评估历史失败，请稍后重试
      </Alert>
    );
  }

  return (
    <>
      <VStack spacing={6} align="stretch">
        {/* 头部和筛选器 */}
        <Card bg={cardBg}>
          <CardBody>
            <VStack spacing={4} align="stretch">
              <HStack justify="space-between" align="flex-start">
                <VStack align="flex-start" spacing={1}>
                  <Heading size="md">评估历史</Heading>
                  <Text color="gray.600" fontSize="sm">
                    共 {assessments.length} 次评估记录
                  </Text>
                </VStack>
                <Icon as={CalendarIcon} color="blue.500" boxSize={6} />
              </HStack>

              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                <Box>
                  <Text fontSize="sm" mb={2} fontWeight="medium">
                    评估类型
                  </Text>
                  <Select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value as any)}
                    size="sm"
                  >
                    <option value="ALL">全部类型</option>
                    <option value="INITIAL">初始评估</option>
                    <option value="PROGRESS">进度评估</option>
                    <option value="COMPREHENSIVE">综合评估</option>
                  </Select>
                </Box>

                <Box>
                  <Text fontSize="sm" mb={2} fontWeight="medium">
                    状态
                  </Text>
                  <Select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value as any)}
                    size="sm"
                  >
                    <option value="ALL">全部状态</option>
                    <option value="DRAFT">草稿</option>
                    <option value="COMPLETED">已完成</option>
                    <option value="REVIEWED">已审核</option>
                  </Select>
                </Box>
              </SimpleGrid>
            </VStack>
          </CardBody>
        </Card>

        {/* 评估时间线 */}
        {assessments.length === 0 ? (
          <Alert status="info">
            <AlertIcon />
            暂无评估记录
          </Alert>
        ) : (
          <VStack spacing={4} align="stretch">
            {assessments.map((assessment, index) => (
              <Card key={assessment.id} bg={cardBg} position="relative">
                {/* 时间线连接线 */}
                {index < assessments.length - 1 && (
                  <Box
                    position="absolute"
                    left="24px"
                    top="60px"
                    bottom="-16px"
                    width="2px"
                    bg={timelineBg}
                    zIndex={0}
                  />
                )}
                
                <CardBody>
                  <HStack spacing={4} align="flex-start">
                    {/* 时间线节点 */}
                    <Box
                      w={6}
                      h={6}
                      borderRadius="full"
                      bg={`${getTypeColor(assessment.assessmentType)}.500`}
                      border="3px solid"
                      borderColor={cardBg}
                      flexShrink={0}
                      position="relative"
                      zIndex={1}
                    />

                    {/* 评估信息 */}
                    <VStack flex={1} align="stretch" spacing={3}>
                      <HStack justify="space-between" align="flex-start">
                        <VStack align="flex-start" spacing={1}>
                          <HStack>
                            <Badge 
                              colorScheme={getTypeColor(assessment.assessmentType)}
                              variant="subtle"
                            >
                              {formatAssessmentType(assessment.assessmentType)}
                            </Badge>
                            <Badge 
                              colorScheme={getStatusColor(assessment.status)}
                              variant="outline"
                            >
                              {getStatusText(assessment.status)}
                            </Badge>
                          </HStack>
                          <Text fontSize="sm" color="gray.600">
                            {format(new Date(assessment.createdAt), 'yyyy年MM月dd日 HH:mm', {
                              locale: zhCN,
                            })}
                          </Text>
                        </VStack>

                        <Button
                          size="sm"
                          leftIcon={<EyeIcon />}
                          onClick={() => handleViewAssessment(assessment.id)}
                        >
                          查看详情
                        </Button>
                      </HStack>

                      {/* 评估摘要 */}
                      <Box>
                        {assessment.recommendations && (
                          <Text fontSize="sm" color="gray.600" noOfLines={2}>
                            <Text as="span" fontWeight="medium">
                              建议：
                            </Text>
                            {assessment.recommendations}
                          </Text>
                        )}
                        
                        {assessment.pricingRecommendation && (
                          <Text fontSize="sm" color="green.600" mt={1}>
                            <Text as="span" fontWeight="medium">
                              定价建议：
                            </Text>
                            ¥{assessment.pricingRecommendation.toLocaleString()}
                          </Text>
                        )}
                      </Box>

                      {/* 评估数据摘要 */}
                      <SimpleGrid columns={{ base: 2, md: 4 }} spacing={4}>
                        {assessment.assessmentData.communicationSkills && (
                          <VStack spacing={1}>
                            <Text fontSize="xs" color="gray.500">
                              沟通技能
                            </Text>
                            <Text fontSize="sm" fontWeight="medium">
                              {assessment.assessmentData.communicationSkills}/5
                            </Text>
                          </VStack>
                        )}
                        
                        {assessment.assessmentData.socialInteraction && (
                          <VStack spacing={1}>
                            <Text fontSize="xs" color="gray.500">
                              社交互动
                            </Text>
                            <Text fontSize="sm" fontWeight="medium">
                              {assessment.assessmentData.socialInteraction}/5
                            </Text>
                          </VStack>
                        )}

                        <VStack spacing={1}>
                          <Text fontSize="xs" color="gray.500">
                            评估状态
                          </Text>
                          <Badge 
                            size="sm"
                            colorScheme={getStatusColor(assessment.status)}
                          >
                            {getStatusText(assessment.status)}
                          </Badge>
                        </VStack>

                        <VStack spacing={1}>
                          <Text fontSize="xs" color="gray.500">
                            操作
                          </Text>
                          <Button
                            size="xs"
                            variant="ghost"
                            leftIcon={<FileTextIcon />}
                            onClick={() => handleViewAssessment(assessment.id)}
                          >
                            报告
                          </Button>
                        </VStack>
                      </SimpleGrid>
                    </VStack>
                  </HStack>
                </CardBody>
              </Card>
            ))}
          </VStack>
        )}
      </VStack>

      {/* 评估详情模态框 */}
      <Modal isOpen={isOpen} onClose={onClose} size="6xl">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>评估详情</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            {selectedAssessment ? (
              <ReportViewer assessment={selectedAssessment} showProgressComparison />
            ) : (
              <VStack spacing={4}>
                <Spinner />
                <Text>加载评估详情中...</Text>
              </VStack>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>
    </>
  );
};