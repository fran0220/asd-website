/**
 * Report Viewer Component
 * Component for viewing and downloading assessment reports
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
  Button,
  Badge,
  Divider,
  SimpleGrid,
  Progress,
  Icon,
  Alert,
  AlertIcon,
  Switch,
  FormControl,
  FormLabel,
  useColorModeValue,
} from '@chakra-ui/react';
import { DownloadIcon, FileTextIcon, TrendingUpIcon, AlertTriangleIcon } from '@chakra-ui/icons';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import {
  useGenerateAssessmentReport,
  type Assessment,
} from '../../api/assessment-hooks';

interface ReportViewerProps {
  assessment: Assessment;
  showProgressComparison?: boolean;
}

export const ReportViewer: React.FC<ReportViewerProps> = ({
  assessment,
  showProgressComparison = false,
}) => {
  const [includeComparison, setIncludeComparison] = useState(showProgressComparison);
  const [includeProfessionalInsights, setIncludeProfessionalInsights] = useState(true);

  const generateReportMutation = useGenerateAssessmentReport();

  const cardBg = useColorModeValue('white', 'gray.800');
  const sectionBg = useColorModeValue('gray.50', 'gray.700');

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

  const calculateOverallScore = (assessmentData: any): number => {
    const numericValues = Object.values(assessmentData)
      .filter((value): value is number => typeof value === 'number');
    
    if (numericValues.length === 0) return 0;
    
    return numericValues.reduce((sum, value) => sum + value, 0) / numericValues.length;
  };

  const getScoreColor = (score: number) => {
    if (score >= 4) return 'green';
    if (score >= 3) return 'yellow';
    if (score >= 2) return 'orange';
    return 'red';
  };

  const handleDownloadPDF = async () => {
    try {
      await generateReportMutation.mutateAsync({
        assessmentId: assessment.id,
        format: 'pdf',
        includeComparison,
        includeProfessionalInsights,
      });
    } catch (error) {
      console.error('下载报告失败:', error);
    }
  };

  const handleGenerateHTML = async () => {
    try {
      const reportData = await generateReportMutation.mutateAsync({
        assessmentId: assessment.id,
        format: 'html',
        includeComparison,
        includeProfessionalInsights,
      });
      console.log('HTML报告数据:', reportData);
      // 可以在这里处理HTML格式的报告数据
    } catch (error) {
      console.error('生成HTML报告失败:', error);
    }
  };

  const overallScore = calculateOverallScore(assessment.assessmentData);

  return (
    <VStack spacing={6} align="stretch">
      {/* 报告头部信息 */}
      <Card bg={cardBg}>
        <CardBody>
          <VStack spacing={4} align="stretch">
            <HStack justify="space-between" align="flex-start">
              <VStack align="flex-start" spacing={2}>
                <HStack>
                  <Icon as={FileTextIcon} color="blue.500" />
                  <Heading size="md">评估报告</Heading>
                  <Badge colorScheme={getStatusColor(assessment.status)}>
                    {getStatusText(assessment.status)}
                  </Badge>
                </HStack>
                <Text color="gray.600">
                  {formatAssessmentType(assessment.assessmentType)} • 
                  创建于 {format(new Date(assessment.createdAt), 'yyyy年MM月dd日 HH:mm', {
                    locale: zhCN,
                  })}
                </Text>
              </VStack>
              
              <VStack spacing={2}>
                <Text fontSize="lg" fontWeight="bold" color={getScoreColor(overallScore)}>
                  总体评分: {overallScore.toFixed(1)}
                </Text>
                <Progress 
                  value={overallScore * 20} 
                  colorScheme={getScoreColor(overallScore)}
                  size="sm"
                  w="100px"
                />
              </VStack>
            </HStack>

            {/* 报告生成选项 */}
            <Box bg={sectionBg} p={4} borderRadius="md">
              <VStack spacing={3} align="stretch">
                <Heading size="sm">报告生成选项</Heading>
                
                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                  <FormControl display="flex" alignItems="center">
                    <FormLabel htmlFor="include-comparison" mb="0" fontSize="sm">
                      包含进度对比
                    </FormLabel>
                    <Switch
                      id="include-comparison"
                      isChecked={includeComparison}
                      onChange={(e) => setIncludeComparison(e.target.checked)}
                    />
                  </FormControl>
                  
                  <FormControl display="flex" alignItems="center">
                    <FormLabel htmlFor="include-insights" mb="0" fontSize="sm">
                      包含专业见解
                    </FormLabel>
                    <Switch
                      id="include-insights"
                      isChecked={includeProfessionalInsights}
                      onChange={(e) => setIncludeProfessionalInsights(e.target.checked)}
                    />
                  </FormControl>
                </SimpleGrid>

                <HStack spacing={3}>
                  <Button
                    leftIcon={<DownloadIcon />}
                    colorScheme="blue"
                    size="sm"
                    onClick={handleDownloadPDF}
                    isLoading={generateReportMutation.isPending}
                    loadingText="生成中..."
                  >
                    下载 PDF 报告
                  </Button>
                  <Button
                    leftIcon={<FileTextIcon />}
                    variant="outline"
                    size="sm"
                    onClick={handleGenerateHTML}
                    isLoading={generateReportMutation.isPending}
                  >
                    查看在线报告
                  </Button>
                </HStack>
              </VStack>
            </Box>
          </VStack>
        </CardBody>
      </Card>

      {/* 评估详情 */}
      <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={6}>
        {/* 评估数据 */}
        <Card bg={cardBg}>
          <CardBody>
            <VStack spacing={4} align="stretch">
              <Heading size="sm">评估数据</Heading>
              
              <VStack spacing={3} align="stretch">
                {assessment.assessmentData.communicationSkills && (
                  <HStack justify="space-between">
                    <Text fontSize="sm">沟通技能</Text>
                    <HStack>
                      <Text fontSize="sm" fontWeight="medium">
                        {assessment.assessmentData.communicationSkills}/5
                      </Text>
                      <Progress
                        value={assessment.assessmentData.communicationSkills * 20}
                        colorScheme={getScoreColor(assessment.assessmentData.communicationSkills)}
                        size="sm"
                        w="60px"
                      />
                    </HStack>
                  </HStack>
                )}

                {assessment.assessmentData.socialInteraction && (
                  <HStack justify="space-between">
                    <Text fontSize="sm">社交互动</Text>
                    <HStack>
                      <Text fontSize="sm" fontWeight="medium">
                        {assessment.assessmentData.socialInteraction}/5
                      </Text>
                      <Progress
                        value={assessment.assessmentData.socialInteraction * 20}
                        colorScheme={getScoreColor(assessment.assessmentData.socialInteraction)}
                        size="sm"
                        w="60px"
                      />
                    </HStack>
                  </HStack>
                )}

                {assessment.assessmentData.behavioralObservations && (
                  <Box>
                    <Text fontSize="sm" fontWeight="medium" mb={1}>
                      行为观察
                    </Text>
                    <Text fontSize="sm" color="gray.600">
                      {assessment.assessmentData.behavioralObservations}
                    </Text>
                  </Box>
                )}

                {assessment.assessmentData.sensoryResponses && (
                  <Box>
                    <Text fontSize="sm" fontWeight="medium" mb={1}>
                      感官反应
                    </Text>
                    <Text fontSize="sm" color="gray.600">
                      {assessment.assessmentData.sensoryResponses}
                    </Text>
                  </Box>
                )}

                {assessment.assessmentData.additionalNotes && (
                  <Box>
                    <Text fontSize="sm" fontWeight="medium" mb={1}>
                      其他备注
                    </Text>
                    <Text fontSize="sm" color="gray.600">
                      {assessment.assessmentData.additionalNotes}
                    </Text>
                  </Box>
                )}
              </VStack>
            </VStack>
          </CardBody>
        </Card>

        {/* 专业建议 */}
        <Card bg={cardBg}>
          <CardBody>
            <VStack spacing={4} align="stretch">
              <Heading size="sm">专业建议</Heading>
              
              {assessment.recommendations ? (
                <Box>
                  <Text fontSize="sm" color="gray.600">
                    {assessment.recommendations}
                  </Text>
                </Box>
              ) : (
                <Alert status="info" size="sm">
                  <AlertIcon />
                  暂无专业建议
                </Alert>
              )}

              {assessment.pricingRecommendation && (
                <>
                  <Divider />
                  <Box>
                    <Text fontSize="sm" fontWeight="medium" mb={1}>
                      定价建议
                    </Text>
                    <Text fontSize="lg" fontWeight="bold" color="green.500">
                      ¥{assessment.pricingRecommendation.toLocaleString()}
                    </Text>
                  </Box>
                </>
              )}
            </VStack>
          </CardBody>
        </Card>
      </SimpleGrid>

      {/* 生成状态提示 */}
      {generateReportMutation.isPending && (
        <Alert status="info">
          <AlertIcon />
          正在生成报告，请稍候...
        </Alert>
      )}
    </VStack>
  );
};