import {
  chakra,
  VStack,
  HStack,
  Text,
  Box,
  Progress,
  Stepper,
  Step,
  StepIndicator,
  StepSeparator,
  StepStatus,
  StepIcon,
  StepNumber,
  StepTitle,
  StepDescription,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Button,
  Spinner,
  Circle,
  useToast
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useState, useEffect, useCallback } from "react";
import { FiCheck, FiX, FiClock, FiAlertTriangle } from "react-icons/fi";

export interface PaymentStep {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'active' | 'completed' | 'error';
  error?: string;
  estimatedTime?: number; // in seconds
}

export interface PaymentProgressTrackerProps extends HTMLChakraProps<"div"> {
  orderId: string;
  steps: PaymentStep[];
  currentStepIndex: number;
  overallStatus: 'idle' | 'processing' | 'success' | 'error' | 'cancelled';
  onCancel?: () => void;
  onRetry?: () => void;
  showProgressBar?: boolean;
  showTimeEstimate?: boolean;
}

const PaymentProgressTracker: FC<PaymentProgressTrackerProps> = (props) => {
  const {
    orderId,
    steps,
    currentStepIndex,
    overallStatus,
    onCancel,
    onRetry,
    showProgressBar = true,
    showTimeEstimate = true,
    ...rest
  } = props;

  const toast = useToast();
  const [elapsedTime, setElapsedTime] = useState(0);
  const [estimatedCompletion, setEstimatedCompletion] = useState(0);

  // Calculate progress percentage
  const progressPercentage = Math.round((currentStepIndex / Math.max(steps.length - 1, 1)) * 100);
  
  // Calculate time estimates
  useEffect(() => {
    if (overallStatus !== 'processing') return;

    const interval = setInterval(() => {
      setElapsedTime(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [overallStatus]);

  useEffect(() => {
    const remainingSteps = steps.slice(currentStepIndex + 1);
    const totalEstimatedTime = remainingSteps.reduce((total, step) => 
      total + (step.estimatedTime || 3), 0
    );
    setEstimatedCompletion(totalEstimatedTime);
  }, [steps, currentStepIndex]);

  const getStepIcon = useCallback((step: PaymentStep, index: number) => {
    if (step.status === 'completed') {
      return <FiCheck size="16" color="white" />;
    }
    if (step.status === 'error') {
      return <FiX size="16" color="white" />;
    }
    if (step.status === 'active') {
      return <Spinner size="sm" color="white" />;
    }
    return <Text fontSize="sm" color="gray.400">{index + 1}</Text>;
  }, []);

  const getStepIndicatorBg = useCallback((step: PaymentStep) => {
    switch (step.status) {
      case 'completed': return 'green.500';
      case 'active': return 'blue.500';
      case 'error': return 'red.500';
      default: return 'gray.200';
    }
  }, []);

  const handleTimeout = useCallback(() => {
    toast({
      title: "操作超时",
      description: "支付处理时间过长，请重试或联系客服",
      status: "warning",
      duration: 8000,
      isClosable: true,
    });
  }, [toast]);

  // Auto-timeout after 5 minutes
  useEffect(() => {
    if (overallStatus !== 'processing') return;

    const timeout = setTimeout(() => {
      handleTimeout();
    }, 5 * 60 * 1000);

    return () => clearTimeout(timeout);
  }, [overallStatus, handleTimeout]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <chakra.div {...rest}>
      <VStack align="start" gap="6" w="full">
        {/* Header */}
        <VStack align="start" gap="2" w="full">
          <Text fontSize="lg" fontWeight="semibold">
            支付进度跟踪
          </Text>
          <Text fontSize="sm" color="gray.600">
            订单: {orderId}
          </Text>
        </VStack>

        {/* Progress Bar */}
        {showProgressBar && (
          <VStack align="start" gap="2" w="full">
            <HStack justify="space-between" w="full">
              <Text fontSize="sm" color="gray.600">
                整体进度
              </Text>
              <Text fontSize="sm" fontWeight="medium">
                {progressPercentage}%
              </Text>
            </HStack>
            <Progress 
              value={progressPercentage} 
              colorPalette="blue"
              size="sm"
              w="full"
              hasStripe={overallStatus === 'processing'}
              isAnimated={overallStatus === 'processing'}
            />
          </VStack>
        )}

        {/* Time Information */}
        {showTimeEstimate && overallStatus === 'processing' && (
          <HStack gap="6" w="full" p="3" bg="blue.50" rounded="md">
            <VStack align="start" gap="1">
              <Text fontSize="xs" color="blue.600" fontWeight="medium">
                已用时间
              </Text>
              <Text fontSize="sm" fontFamily="mono">
                {formatTime(elapsedTime)}
              </Text>
            </VStack>
            <VStack align="start" gap="1">
              <Text fontSize="xs" color="blue.600" fontWeight="medium">
                预计剩余
              </Text>
              <Text fontSize="sm" fontFamily="mono">
                {formatTime(estimatedCompletion)}
              </Text>
            </VStack>
          </HStack>
        )}

        {/* Progress Steps */}
        <Box w="full">
          <Stepper index={currentStepIndex} orientation="vertical" gap="0" w="full">
            {steps.map((step, index) => (
              <Step key={step.id}>
                <StepIndicator bg={getStepIndicatorBg(step)} color="white">
                  <StepStatus
                    complete={getStepIcon(step, index)}
                    incomplete={getStepIcon(step, index)}
                    active={getStepIcon(step, index)}
                  />
                </StepIndicator>

                <Box flexShrink="0">
                  <StepTitle fontSize="sm" fontWeight="medium">
                    <HStack gap="2">
                      <Text>{step.title}</Text>
                      {step.status === 'active' && (
                        <Spinner size="xs" color="blue.500" />
                      )}
                      {step.status === 'error' && (
                        <FiAlertTriangle size="14" color="var(--chakra-colors-red-500)" />
                      )}
                    </HStack>
                  </StepTitle>
                  <StepDescription fontSize="xs" color="gray.600">
                    {step.description}
                    {step.estimatedTime && step.status === 'pending' && (
                      <Text as="span" ml="2" color="gray.500">
                        (~{step.estimatedTime}秒)
                      </Text>
                    )}
                  </StepDescription>
                  
                  {/* Error Details */}
                  {step.status === 'error' && step.error && (
                    <Alert status="error" variant="subtle" size="sm" mt="2" rounded="md">
                      <AlertIcon boxSize="12px" />
                      <AlertDescription fontSize="xs">
                        {step.error}
                      </AlertDescription>
                    </Alert>
                  )}
                </Box>

                <StepSeparator />
              </Step>
            ))}
          </Stepper>
        </Box>

        {/* Overall Status Messages */}
        {overallStatus === 'success' && (
          <Alert status="success" variant="subtle" rounded="md">
            <AlertIcon />
            <VStack align="start" gap="1">
              <AlertTitle fontSize="sm">支付成功!</AlertTitle>
              <AlertDescription fontSize="xs">
                所有支付步骤已完成，您的订单处理已开始。
              </AlertDescription>
            </VStack>
          </Alert>
        )}

        {overallStatus === 'error' && (
          <Alert status="error" variant="subtle" rounded="md">
            <AlertIcon />
            <VStack align="start" gap="1">
              <AlertTitle fontSize="sm">支付失败</AlertTitle>
              <AlertDescription fontSize="xs">
                支付过程中发生错误，请重试或联系客服。
              </AlertDescription>
            </VStack>
          </Alert>
        )}

        {overallStatus === 'cancelled' && (
          <Alert status="warning" variant="subtle" rounded="md">
            <AlertIcon />
            <VStack align="start" gap="1">
              <AlertTitle fontSize="sm">支付已取消</AlertTitle>
              <AlertDescription fontSize="xs">
                您已取消此次支付操作。
              </AlertDescription>
            </VStack>
          </Alert>
        )}

        {/* Action Buttons */}
        <HStack gap="3" w="full" justify="end">
          {overallStatus === 'processing' && onCancel && (
            <Button variant="ghost" size="sm" onClick={onCancel}>
              取消支付
            </Button>
          )}
          
          {overallStatus === 'error' && onRetry && (
            <Button colorPalette="red" variant="outline" size="sm" onClick={onRetry}>
              重试支付
            </Button>
          )}
          
          {overallStatus === 'success' && (
            <Button colorPalette="green" size="sm">
              查看订单
            </Button>
          )}
        </HStack>

        {/* Processing Animation */}
        {overallStatus === 'processing' && (
          <Box w="full" textAlign="center" py="4">
            <HStack justify="center" gap="2">
              <Spinner size="sm" color="blue.500" />
              <Text fontSize="sm" color="gray.600">
                正在处理支付请求，请稍等...
              </Text>
            </HStack>
          </Box>
        )}
      </VStack>
    </chakra.div>
  );
};

export { PaymentProgressTracker };