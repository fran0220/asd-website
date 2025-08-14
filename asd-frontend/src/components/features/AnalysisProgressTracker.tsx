import { 
  chakra, 
  Button, 
  VStack, 
  HStack, 
  Card, 
  Text,
  Progress,
  Steps
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useState, useEffect, useCallback } from "react";
import { 
  FaUpload, 
  FaClock, 
  FaBrain, 
  FaCheckCircle, 
  FaTimesCircle,
  FaSpinner,
  FaEye
} from "react-icons/fa";
import { MultimodalAnalysisService } from "@/services/multimodalAnalysisService";
import type { MultimodalAnalysisResult } from "@/services/multimodalAnalysisService";

interface AnalysisProgressTrackerProps extends HTMLChakraProps<"div"> {
  analysisId: string;
  onAnalysisComplete?: (result: MultimodalAnalysisResult) => void;
  onAnalysisFailed?: (error: string) => void;
  estimatedDurationMinutes?: number;
  autoRefresh?: boolean;
  refreshIntervalMs?: number;
}

type ProgressStep = {
  id: string;
  title: string;
  description: string;
  icon: React.ReactElement;
  status: 'completed' | 'current' | 'pending' | 'error';
};

const AnalysisProgressTracker: FC<AnalysisProgressTrackerProps> = (props) => {
  const {
    analysisId,
    onAnalysisComplete,
    onAnalysisFailed,
    estimatedDurationMinutes = 5,
    autoRefresh = true,
    refreshIntervalMs = 10000, // 10 seconds
    ...rest
  } = props;

  const [analysisResult, setAnalysisResult] = useState<MultimodalAnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [elapsedTime, setElapsedTime] = useState(0);
  const [startTime] = useState(Date.now());
  const [progressSteps, setProgressSteps] = useState<ProgressStep[]>([]);

  const initializeSteps = useCallback((): ProgressStep[] => {
    return [
      {
        id: 'upload',
        title: '文件处理',
        description: '正在处理上传的媒体文件',
        icon: <FaUpload size="20" />,
        status: 'completed'
      },
      {
        id: 'queue',
        title: '排队等待',
        description: '任务已加入分析队列',
        icon: <FaClock size="20" />,
        status: 'current'
      },
      {
        id: 'analysis',
        title: 'AI分析中',
        description: '基于DSM-5标准进行多模态行为分析',
        icon: <FaBrain size="20" />,
        status: 'pending'
      },
      {
        id: 'complete',
        title: '分析完成',
        description: '生成综合评估报告',
        icon: <FaCheckCircle size="20" />,
        status: 'pending'
      }
    ];
  }, []);

  const updateStepsBasedOnStatus = useCallback((status: MultimodalAnalysisResult['status']) => {
    setProgressSteps(prevSteps => {
      const newSteps = [...prevSteps];
      
      switch (status) {
        case 'pending':
          newSteps[0].status = 'completed';
          newSteps[1].status = 'current';
          newSteps[2].status = 'pending';
          newSteps[3].status = 'pending';
          break;
        case 'processing':
          newSteps[0].status = 'completed';
          newSteps[1].status = 'completed';
          newSteps[2].status = 'current';
          newSteps[3].status = 'pending';
          break;
        case 'completed':
          newSteps[0].status = 'completed';
          newSteps[1].status = 'completed';
          newSteps[2].status = 'completed';
          newSteps[3].status = 'completed';
          break;
        case 'failed':
          newSteps.forEach(step => {
            if (step.status === 'current') {
              step.status = 'error';
            }
          });
          break;
      }
      
      return newSteps;
    });
  }, []);

  const fetchAnalysisResult = useCallback(async () => {
    if (!analysisId) return;

    try {
      setLoading(true);
      const result = await MultimodalAnalysisService.getAnalysisResult(analysisId);
      setAnalysisResult(result);
      setError("");
      
      updateStepsBasedOnStatus(result.status);

      if (result.status === 'completed' && onAnalysisComplete) {
        onAnalysisComplete(result);
      } else if (result.status === 'failed' && onAnalysisFailed) {
        const errorMessage = result.error || '分析过程中发生未知错误';
        setError(errorMessage);
        onAnalysisFailed(errorMessage);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取分析状态失败';
      setError(errorMessage);
      console.error('Failed to fetch analysis result:', error);
      
      if (onAnalysisFailed) {
        onAnalysisFailed(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  }, [analysisId, onAnalysisComplete, onAnalysisFailed, updateStepsBasedOnStatus]);

  // Initialize steps and fetch initial status
  useEffect(() => {
    setProgressSteps(initializeSteps());
    fetchAnalysisResult();
  }, [initializeSteps, fetchAnalysisResult]);

  // Auto-refresh timer
  useEffect(() => {
    if (!autoRefresh || !analysisResult || analysisResult.status === 'completed' || analysisResult.status === 'failed') {
      return;
    }

    const interval = setInterval(fetchAnalysisResult, refreshIntervalMs);
    return () => clearInterval(interval);
  }, [autoRefresh, analysisResult, fetchAnalysisResult, refreshIntervalMs]);

  // Elapsed time timer
  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, [startTime]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = (): number => {
    if (!analysisResult) return 0;
    
    switch (analysisResult.status) {
      case 'pending': return 25;
      case 'processing': return 65;
      case 'completed': return 100;
      case 'failed': return 0;
      default: return 0;
    }
  };

  const getStatusColor = () => {
    if (error) return 'red';
    if (!analysisResult) return 'blue';
    
    switch (analysisResult.status) {
      case 'pending': return 'blue';
      case 'processing': return 'orange';
      case 'completed': return 'green';
      case 'failed': return 'red';
      default: return 'gray';
    }
  };

  const getStatusIcon = () => {
    if (error) return <FaTimesCircle size="24" />;
    if (!analysisResult) return <FaSpinner size="24" className="animate-spin" />;
    
    switch (analysisResult.status) {
      case 'pending': return <FaClock size="24" />;
      case 'processing': return <FaSpinner size="24" className="animate-spin" />;
      case 'completed': return <FaCheckCircle size="24" />;
      case 'failed': return <FaTimesCircle size="24" />;
      default: return <FaSpinner size="24" />;
    }
  };

  const isAnalysisActive = analysisResult && ['pending', 'processing'].includes(analysisResult.status);

  return (
    <Card.Root w="full" {...rest}>
      <Card.Header>
        <HStack spacing="3">
          <chakra.div 
            w="12" 
            h="12" 
            bg={`${getStatusColor()}.100`}
            borderRadius="full" 
            display="flex"
            alignItems="center"
            justifyContent="center"
            color={`${getStatusColor()}.600`}
          >
            {getStatusIcon()}
          </chakra.div>
          <chakra.div flex="1">
            <Card.Title fontSize="lg">
              {error ? '分析失败' : 
               analysisResult ? MultimodalAnalysisService.formatAnalysisStatus(analysisResult.status) : 
               '获取分析状态中...'}
            </Card.Title>
            <Card.Description>
              分析ID: {analysisId}
            </Card.Description>
          </chakra.div>
          <chakra.div textAlign="right">
            <Text fontSize="sm" color="gray.600">
              已用时: {formatTime(elapsedTime)}
            </Text>
            {isAnalysisActive && (
              <Text fontSize="xs" color="gray.500">
                预计总时长: {estimatedDurationMinutes} 分钟
              </Text>
            )}
          </chakra.div>
        </HStack>
      </Card.Header>

      <Card.Body>
        <VStack spacing="6" align="stretch">
          {/* Progress Bar */}
          <chakra.div>
            <HStack justify="space-between" mb="2">
              <Text fontSize="sm" color="gray.600">整体进度</Text>
              <Text fontSize="sm" color="gray.600">{getProgressPercentage()}%</Text>
            </HStack>
            <Progress 
              value={getProgressPercentage()} 
              size="lg" 
              colorScheme={getStatusColor()}
              bg="gray.100"
            />
          </chakra.div>

          {/* Progress Steps */}
          <chakra.div>
            <Steps.Root 
              orientation="vertical"
              size="sm"
              colorPalette={getStatusColor()}
              value={progressSteps.findIndex(step => step.status === 'current')}
            >
              {progressSteps.map((step, index) => (
                <Steps.Item key={step.id} index={index}>
                  <Steps.Indicator>
                    {step.status === 'error' ? (
                      <FaTimesCircle />
                    ) : step.status === 'current' && isAnalysisActive ? (
                      <FaSpinner className="animate-spin" />
                    ) : (
                      step.icon
                    )}
                  </Steps.Indicator>
                  <Steps.Content>
                    <Steps.Title>{step.title}</Steps.Title>
                    <Steps.Description>{step.description}</Steps.Description>
                  </Steps.Content>
                </Steps.Item>
              ))}
            </Steps.Root>
          </chakra.div>

          {/* Error Display */}
          {error && (
            <chakra.div 
              bg="red.50" 
              border="1px solid"
              borderColor="red.200" 
              borderRadius="md" 
              p="4"
            >
              <Text fontSize="sm" color="red.800">
                <strong>错误信息：</strong> {error}
              </Text>
            </chakra.div>
          )}

          {/* Status Information */}
          {analysisResult && (
            <chakra.div 
              bg="gray.50" 
              borderRadius="md" 
              p="4"
            >
              <VStack align="stretch" spacing="2">
                <HStack justify="space-between">
                  <Text fontSize="sm" fontWeight="medium">创建时间</Text>
                  <Text fontSize="sm" color="gray.600">
                    {new Date(analysisResult.createdAt).toLocaleString()}
                  </Text>
                </HStack>
                {analysisResult.completedAt && (
                  <HStack justify="space-between">
                    <Text fontSize="sm" fontWeight="medium">完成时间</Text>
                    <Text fontSize="sm" color="gray.600">
                      {new Date(analysisResult.completedAt).toLocaleString()}
                    </Text>
                  </HStack>
                )}
                <HStack justify="space-between">
                  <Text fontSize="sm" fontWeight="medium">当前状态</Text>
                  <Text fontSize="sm" color={`${getStatusColor()}.600`} fontWeight="medium">
                    {MultimodalAnalysisService.formatAnalysisStatus(analysisResult.status)}
                  </Text>
                </HStack>
              </VStack>
            </chakra.div>
          )}
        </VStack>
      </Card.Body>

      {/* Action Buttons */}
      <Card.Footer>
        <HStack spacing="3" w="full">
          <Button
            variant="outline"
            leftIcon={<FaSpinner />}
            onClick={fetchAnalysisResult}
            disabled={loading}
            size="sm"
            flex="1"
          >
            {loading ? "刷新中..." : "刷新状态"}
          </Button>
          
          {analysisResult?.status === 'completed' && (
            <Button
              colorScheme="green"
              leftIcon={<FaEye />}
              size="sm"
              flex="1"
            >
              查看结果
            </Button>
          )}
        </HStack>
      </Card.Footer>
    </Card.Root>
  );
};

export { AnalysisProgressTracker };