import { 
  chakra, 
  Button, 
  VStack, 
  HStack, 
  Card, 
  Text,
  Grid,
  GridItem,
  Badge,
  Progress,
  Tabs,
  Accordion,
  SimpleGrid,
  Stat
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useEffect, useState } from "react";
import { 
  FaArrowLeft, 
  FaDownload, 
  FaShare, 
  FaBrain,
  FaComments,
  FaHandPaper,
  FaExclamationTriangle,
  FaCheckCircle,
  FaEye,
  FaClock
} from "react-icons/fa";
import { useNavigate, useSearchParams } from "react-router-dom";
import { MediaPlayer } from "@/components/features/MediaPlayer";
import type { KeyMoment } from "@/components/features/MediaPlayer";
import { MultimodalAnalysisService } from "@/services/multimodalAnalysisService";
import type { MultimodalAnalysisResult } from "@/services/multimodalAnalysisService";

type MultimodalResultsPageProps = HTMLChakraProps<"div">;

const MultimodalResultsPage: FC<MultimodalResultsPageProps> = (props) => {
  const { ...rest } = props;
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [analysisResult, setAnalysisResult] = useState<MultimodalAnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [selectedKeyMoment, setSelectedKeyMoment] = useState<KeyMoment | null>(null);

  useEffect(() => {
    const analysisId = searchParams.get("id");
    if (analysisId) {
      fetchAnalysisResult(analysisId);
    } else {
      navigate("/features");
    }
  }, [searchParams, navigate]);

  const fetchAnalysisResult = async (analysisId: string) => {
    try {
      setLoading(true);
      const result = await MultimodalAnalysisService.getAnalysisResult(analysisId);
      
      if (result.status !== 'completed' || !result.result) {
        setError('分析尚未完成或结果不可用');
        return;
      }
      
      setAnalysisResult(result);
    } catch (error) {
      console.error('Failed to fetch analysis result:', error);
      setError(error instanceof Error ? error.message : '获取分析结果失败');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate("/features");
  };

  const handleExport = () => {
    if (!analysisResult) return;
    
    const reportData = {
      analysisId: analysisResult.id,
      timestamp: new Date().toISOString(),
      ...analysisResult.result
    };
    
    const blob = new Blob([JSON.stringify(reportData, null, 2)], {
      type: 'application/json'
    });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `multimodal-analysis-${analysisResult.id}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    if (!analysisResult) return;
    
    const shareUrl = `${window.location.origin}/multimodal-results?id=${analysisResult.id}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: '多模态DSM-5分析报告',
          text: '查看详细的行为分析结果',
          url: shareUrl
        });
      } catch (error) {
        console.log('分享被取消');
      }
    } else {
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(shareUrl);
        // Could show toast notification here
        console.log('链接已复制到剪贴板');
      } catch (error) {
        console.error('复制链接失败:', error);
      }
    }
  };

  const convertToKeyMoments = (behaviorAnalysis: any): KeyMoment[] => {
    if (!behaviorAnalysis) return [];
    
    const moments: KeyMoment[] = [];
    
    // Extract key moments from different behavior categories
    ['socialInteraction', 'communication', 'restrictedBehaviors'].forEach(category => {
      const categoryData = behaviorAnalysis[category];
      if (categoryData?.keyMoments) {
        categoryData.keyMoments.forEach((moment: any) => {
          moments.push({
            timestamp: moment.timestamp,
            description: moment.description,
            significance: moment.significance || 'medium',
            category: category
          });
        });
      }
    });
    
    return moments.sort((a, b) => a.timestamp - b.timestamp);
  };

  const getScoreColor = (score: number): string => {
    if (score >= 80) return 'green';
    if (score >= 60) return 'orange';
    return 'red';
  };

  const getCriteriaIcon = (score: number) => {
    if (score >= 80) return <FaCheckCircle color="green" />;
    if (score >= 60) return <FaExclamationTriangle color="orange" />;
    return <FaExclamationTriangle color="red" />;
  };

  if (loading) {
    return (
      <chakra.div
        display="flex"
        flexDirection="column"
        minH="100vh"
        p="8"
        maxW="1400px"
        mx="auto"
        {...rest}
      >
        <Text>加载分析结果中...</Text>
      </chakra.div>
    );
  }

  if (error || !analysisResult?.result) {
    return (
      <chakra.div
        display="flex"
        flexDirection="column"
        minH="100vh"
        p="8"
        maxW="1400px"
        mx="auto"
        {...rest}
      >
        <HStack mb="8">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<FaArrowLeft />}
            onClick={handleBack}
          >
            返回功能页面
          </Button>
        </HStack>
        <Text color="red.600">{error}</Text>
      </chakra.div>
    );
  }

  const { result } = analysisResult;
  const keyMoments = convertToKeyMoments(result.behaviorAnalysis);

  return (
    <chakra.div
      display="flex"
      flexDirection="column"
      minH="100vh"
      p="8"
      maxW="1400px"
      mx="auto"
      {...rest}
    >
      {/* Header */}
      <HStack mb="8" justify="space-between">
        <Button
          variant="ghost"
          size="sm"
          leftIcon={<FaArrowLeft />}
          onClick={handleBack}
        >
          返回功能页面
        </Button>
        
        <HStack spacing="3">
          <Button
            variant="outline"
            leftIcon={<FaShare />}
            onClick={handleShare}
            size="sm"
          >
            分享
          </Button>
          <Button
            colorScheme="blue"
            leftIcon={<FaDownload />}
            onClick={handleExport}
            size="sm"
          >
            导出报告
          </Button>
        </HStack>
      </HStack>

      <Grid templateColumns={{ base: "1fr", lg: "1fr 400px" }} gap="8">
        {/* Main Content */}
        <GridItem>
          <VStack spacing="8" align="stretch">
            {/* Title and Summary */}
            <Card.Root>
              <Card.Header>
                <HStack justify="space-between" align="flex-start">
                  <chakra.div>
                    <Card.Title fontSize="2xl">多模态DSM-5分析报告</Card.Title>
                    <Card.Description>
                      分析ID: {analysisResult.id}
                    </Card.Description>
                  </chakra.div>
                  <Badge 
                    colorScheme={getScoreColor(result.confidence)} 
                    size="lg"
                    p="2"
                  >
                    置信度: {result.confidence}%
                  </Badge>
                </HStack>
              </Card.Header>
              
              <Card.Body>
                <Text lineHeight="1.6">{result.overallAssessment}</Text>
              </Card.Body>
            </Card.Root>

            {/* Media Player */}
            <MediaPlayer
              src="/api/placeholder-video.mp4" // This would be the actual media URL
              mediaType="video"
              keyMoments={keyMoments}
              onKeyMomentClick={setSelectedKeyMoment}
              title="原始媒体文件"
            />

            {/* Selected Key Moment Details */}
            {selectedKeyMoment && (
              <Card.Root bg="blue.50" borderColor="blue.200">
                <Card.Header>
                  <Card.Title color="blue.700">
                    <HStack spacing="2">
                      <FaEye />
                      <Text>关键时刻分析</Text>
                      <Badge colorScheme="blue">{Math.floor(selectedKeyMoment.timestamp)}秒</Badge>
                    </HStack>
                  </Card.Title>
                </Card.Header>
                <Card.Body>
                  <Text>{selectedKeyMoment.description}</Text>
                </Card.Body>
              </Card.Root>
            )}

            {/* Behavior Analysis Tabs */}
            <Tabs.Root defaultValue="social">
              <Tabs.List>
                <Tabs.Trigger value="social">
                  <HStack spacing="2">
                    <FaComments />
                    <Text>社交互动</Text>
                  </HStack>
                </Tabs.Trigger>
                <Tabs.Trigger value="communication">
                  <HStack spacing="2">
                    <FaBrain />
                    <Text>沟通交流</Text>
                  </HStack>
                </Tabs.Trigger>
                <Tabs.Trigger value="restricted">
                  <HStack spacing="2">
                    <FaHandPaper />
                    <Text>限制性行为</Text>
                  </HStack>
                </Tabs.Trigger>
              </Tabs.List>

              <Tabs.Content value="social">
                <Card.Root>
                  <Card.Header>
                    <Card.Title>社交互动分析</Card.Title>
                    <HStack spacing="4">
                      <Stat.Root>
                        <Stat.Label>评分</Stat.Label>
                        <Stat.ValueText color={`${getScoreColor(result.behaviorAnalysis.socialInteraction.score)}.600`}>
                          {result.behaviorAnalysis.socialInteraction.score}
                        </Stat.ValueText>
                      </Stat.Root>
                    </HStack>
                  </Card.Header>
                  <Card.Body>
                    <VStack spacing="4" align="stretch">
                      <chakra.div>
                        <Text fontWeight="medium" mb="2">观察要点:</Text>
                        <VStack spacing="2" align="stretch">
                          {result.behaviorAnalysis.socialInteraction.observations.map((obs: string, index: number) => (
                            <Text key={index} fontSize="sm">• {obs}</Text>
                          ))}
                        </VStack>
                      </chakra.div>
                    </VStack>
                  </Card.Body>
                </Card.Root>
              </Tabs.Content>

              <Tabs.Content value="communication">
                <Card.Root>
                  <Card.Header>
                    <Card.Title>沟通交流分析</Card.Title>
                    <HStack spacing="4">
                      <Stat.Root>
                        <Stat.Label>评分</Stat.Label>
                        <Stat.ValueText color={`${getScoreColor(result.behaviorAnalysis.communication.score)}.600`}>
                          {result.behaviorAnalysis.communication.score}
                        </Stat.ValueText>
                      </Stat.Root>
                    </HStack>
                  </Card.Header>
                  <Card.Body>
                    <VStack spacing="4" align="stretch">
                      <chakra.div>
                        <Text fontWeight="medium" mb="2">观察要点:</Text>
                        <VStack spacing="2" align="stretch">
                          {result.behaviorAnalysis.communication.observations.map((obs: string, index: number) => (
                            <Text key={index} fontSize="sm">• {obs}</Text>
                          ))}
                        </VStack>
                      </chakra.div>
                    </VStack>
                  </Card.Body>
                </Card.Root>
              </Tabs.Content>

              <Tabs.Content value="restricted">
                <Card.Root>
                  <Card.Header>
                    <Card.Title>限制性行为分析</Card.Title>
                    <HStack spacing="4">
                      <Stat.Root>
                        <Stat.Label>评分</Stat.Label>
                        <Stat.ValueText color={`${getScoreColor(result.behaviorAnalysis.restrictedBehaviors.score)}.600`}>
                          {result.behaviorAnalysis.restrictedBehaviors.score}
                        </Stat.ValueText>
                      </Stat.Root>
                    </HStack>
                  </Card.Header>
                  <Card.Body>
                    <VStack spacing="4" align="stretch">
                      <chakra.div>
                        <Text fontWeight="medium" mb="2">观察要点:</Text>
                        <VStack spacing="2" align="stretch">
                          {result.behaviorAnalysis.restrictedBehaviors.observations.map((obs: string, index: number) => (
                            <Text key={index} fontSize="sm">• {obs}</Text>
                          ))}
                        </VStack>
                      </chakra.div>
                    </VStack>
                  </Card.Body>
                </Card.Root>
              </Tabs.Content>
            </Tabs.Root>
          </VStack>
        </GridItem>

        {/* Sidebar */}
        <GridItem>
          <VStack spacing="6" align="stretch">
            {/* DSM-5 Criteria */}
            <Card.Root>
              <Card.Header>
                <Card.Title fontSize="lg">DSM-5标准评估</Card.Title>
              </Card.Header>
              <Card.Body>
                <VStack spacing="3" align="stretch">
                  {result.dsmCriteria.map((criterion, index) => (
                    <chakra.div key={index} p="3" border="1px solid" borderColor="gray.200" borderRadius="md">
                      <HStack justify="space-between" mb="2">
                        <HStack spacing="2">
                          {getCriteriaIcon(criterion.score)}
                          <Text fontSize="sm" fontWeight="medium">
                            {criterion.criterion}
                          </Text>
                        </HStack>
                        <Badge colorScheme={getScoreColor(criterion.score)}>
                          {criterion.score}
                        </Badge>
                      </HStack>
                      <Progress 
                        value={criterion.score} 
                        size="sm" 
                        colorScheme={getScoreColor(criterion.score)}
                        mb="2"
                      />
                      <Text fontSize="xs" color="gray.600">
                        置信度: {criterion.confidence}%
                      </Text>
                    </chakra.div>
                  ))}
                </VStack>
              </Card.Body>
            </Card.Root>

            {/* Key Moments Timeline */}
            <Card.Root>
              <Card.Header>
                <Card.Title fontSize="lg">关键时刻</Card.Title>
              </Card.Header>
              <Card.Body>
                <VStack spacing="3" align="stretch" maxH="400px" overflowY="auto">
                  {keyMoments.map((moment, index) => (
                    <chakra.div
                      key={index}
                      p="3"
                      border="1px solid"
                      borderColor="gray.200"
                      borderRadius="md"
                      cursor="pointer"
                      _hover={{ bg: "gray.50" }}
                      onClick={() => setSelectedKeyMoment(moment)}
                    >
                      <HStack justify="space-between" mb="2">
                        <HStack spacing="2">
                          <FaClock size="12" />
                          <Text fontSize="sm" fontWeight="medium">
                            {Math.floor(moment.timestamp / 60)}:{(moment.timestamp % 60).toFixed(0).padStart(2, '0')}
                          </Text>
                        </HStack>
                        <Badge 
                          colorScheme={moment.significance === 'high' ? 'red' : 
                                     moment.significance === 'medium' ? 'orange' : 'blue'}
                          size="sm"
                        >
                          {moment.significance === 'high' ? '高' : 
                           moment.significance === 'medium' ? '中' : '低'}
                        </Badge>
                      </HStack>
                      <Text fontSize="xs" color="gray.600">
                        {moment.description}
                      </Text>
                    </chakra.div>
                  ))}
                </VStack>
              </Card.Body>
            </Card.Root>

            {/* Recommendations */}
            <Card.Root>
              <Card.Header>
                <Card.Title fontSize="lg">建议事项</Card.Title>
              </Card.Header>
              <Card.Body>
                <VStack spacing="2" align="stretch">
                  {result.recommendations.map((rec, index) => (
                    <Text key={index} fontSize="sm">
                      {index + 1}. {rec}
                    </Text>
                  ))}
                </VStack>
              </Card.Body>
            </Card.Root>

            {/* Next Steps */}
            <Card.Root>
              <Card.Header>
                <Card.Title fontSize="lg">后续步骤</Card.Title>
              </Card.Header>
              <Card.Body>
                <VStack spacing="2" align="stretch">
                  {result.nextSteps.map((step, index) => (
                    <Text key={index} fontSize="sm">
                      {index + 1}. {step}
                    </Text>
                  ))}
                </VStack>
              </Card.Body>
            </Card.Root>
          </VStack>
        </GridItem>
      </Grid>
    </chakra.div>
  );
};

export { MultimodalResultsPage };