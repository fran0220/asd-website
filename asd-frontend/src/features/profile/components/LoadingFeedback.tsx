import { 
  Box, HStack, VStack, Text, Spinner, Progress, Button,
  Alert, Badge, Skeleton
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC, ReactNode } from "react";
import { FiCheck, FiX, FiRefreshCw, FiWifi } from "react-icons/fi";
import { useResponsiveBreakpoints } from "../hooks/useUXEnhancements";

// CSS animations as strings for Chakra UI
const pulseAnimation = "pulse 1.5s infinite";
const bounceAnimation = "bounce 0.5s ease-in-out";

// Loading States Component
interface LoadingStatesProps extends HTMLChakraProps<"div"> {
  isLoading: boolean;
  loadingText?: string;
  progress?: number;
  steps?: string[];
  currentStep?: number;
  compact?: boolean;
}

export const LoadingStates: FC<LoadingStatesProps> = ({
  isLoading,
  loadingText = "处理中...",
  progress,
  steps,
  currentStep,
  compact = false,
  ...rest
}) => {
  const { isMobile } = useResponsiveBreakpoints();

  if (!isLoading) return null;

  return (
    <Box {...rest}>
      <VStack gap={compact ? "2" : "4"} align="center">
        {/* Spinner and Text */}
        <HStack gap="3">
          <Spinner 
            size={compact ? "sm" : isMobile ? "md" : "lg"} 
            color="blue.500"
          />
          <Text 
            color="fg.muted" 
            fontSize={compact ? "sm" : isMobile ? "sm" : "md"}
          >
            {loadingText}
          </Text>
        </HStack>

        {/* Progress Bar */}
        {progress !== undefined && (
          <VStack gap="1" w="full" maxW={compact ? "200px" : "300px"}>
            <Progress.Root value={progress} w="full" size="sm">
              <Progress.Track>
                <Progress.Range />
              </Progress.Track>
            </Progress.Root>
            <Text fontSize="xs" color="fg.muted">
              {Math.round(progress)}%
            </Text>
          </VStack>
        )}

        {/* Step Indicator */}
        {steps && currentStep !== undefined && (
          <VStack gap="2" align="start" w="full" maxW="300px">
            {steps.map((step, index) => (
              <HStack key={index} gap="3" w="full">
                <Box
                  w="20px"
                  h="20px"
                  borderRadius="full"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  bg={
                    index < currentStep ? "green.500" :
                    index === currentStep ? "blue.500" : "gray.200"
                  }
                  color={index <= currentStep ? "white" : "gray.500"}
                  fontSize="xs"
                >
                  {index < currentStep ? (
                    <FiCheck size="12" />
                  ) : (
                    index + 1
                  )}
                </Box>
                <Text 
                  fontSize="sm" 
                  color={index <= currentStep ? "fg" : "fg.muted"}
                  fontWeight={index === currentStep ? "medium" : "normal"}
                >
                  {step}
                </Text>
              </HStack>
            ))}
          </VStack>
        )}
      </VStack>
    </Box>
  );
};

// Success Feedback Component
interface SuccessFeedbackProps extends HTMLChakraProps<"div"> {
  show: boolean;
  message: string;
  onClose?: () => void;
  autoHide?: boolean;
  duration?: number;
}

export const SuccessFeedback: FC<SuccessFeedbackProps> = ({
  show,
  message,
  onClose,
  autoHide = true,
  duration = 3000,
  ...rest
}) => {
  if (!show) return null;

  return (
    <Alert.Root 
      status="success" 
      rounded="md"
      {...rest}
    >
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Description>{message}</Alert.Description>
      </Alert.Content>
      {onClose && (
        <Button
          size="sm"
          variant="ghost"
          onClick={onClose}
          ml="auto"
        >
          <FiX />
        </Button>
      )}
    </Alert.Root>
  );
};

// Error Feedback with Retry
interface ErrorFeedbackProps extends HTMLChakraProps<"div"> {
  show: boolean;
  message: string;
  onRetry?: () => void;
  onClose?: () => void;
  retryText?: string;
}

export const ErrorFeedback: FC<ErrorFeedbackProps> = ({
  show,
  message,
  onRetry,
  onClose,
  retryText = "重试",
  ...rest
}) => {
  if (!show) return null;

  return (
    <Alert.Root status="error" rounded="md" {...rest}>
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Description>{message}</Alert.Description>
      </Alert.Content>
      <HStack ml="auto" gap="2">
        {onRetry && (
          <Button
            size="sm"
            variant="outline"
            colorPalette="red"
            onClick={onRetry}
          >
            {retryText}
          </Button>
        )}
        {onClose && (
          <Button
            size="sm"
            variant="ghost"
            onClick={onClose}
          >
            <FiX />
          </Button>
        )}
      </HStack>
    </Alert.Root>
  );
};

// Skeleton Loading for Cards
interface SkeletonCardProps extends HTMLChakraProps<"div"> {
  lines?: number;
  showAvatar?: boolean;
  showActions?: boolean;
}

export const SkeletonCard: FC<SkeletonCardProps> = ({
  lines = 3,
  showAvatar = false,
  showActions = false,
  ...rest
}) => {
  return (
    <Box p="6" border="1px solid" borderColor="border" rounded="md" {...rest}>
      <VStack gap="4" align="start">
        {/* Header with optional avatar */}
        <HStack gap="3" w="full">
          {showAvatar && (
            <Skeleton boxSize="12" borderRadius="full" />
          )}
          <VStack align="start" gap="1" flex="1">
            <Skeleton height="4" w="60%" />
            <Skeleton height="4" w="40%" />
          </VStack>
          {showActions && (
            <Skeleton height="8" w="80px" />
          )}
        </HStack>

        {/* Content lines */}
        <VStack gap="2" w="full" align="start">
          {Array.from({ length: lines }, (_, index) => (
            <Skeleton 
              key={index} 
              height="4" 
              w={index === lines - 1 ? "70%" : "100%"} 
            />
          ))}
        </VStack>
      </VStack>
    </Box>
  );
};

// Connection Status Indicator
interface ConnectionStatusProps extends HTMLChakraProps<"div"> {
  isOnline: boolean;
  compact?: boolean;
}

export const ConnectionStatus: FC<ConnectionStatusProps> = ({
  isOnline,
  compact = false,
  ...rest
}) => {
  const { isMobile } = useResponsiveBreakpoints();

  if (compact || isMobile) {
    return (
      <Badge
        colorPalette={isOnline ? "green" : "red"}
        variant="subtle"
        gap="1"
        {...rest}
      >
        <FiWifi size="12" />
        {isOnline ? "在线" : "离线"}
      </Badge>
    );
  }

  return (
    <HStack 
      gap="2" 
      p="2" 
      bg={isOnline ? "green.50" : "red.50"}
      color={isOnline ? "green.700" : "red.700"}
      rounded="md"
      fontSize="sm"
      {...rest}
    >
      <FiWifi size="16" />
      <Text fontWeight="medium">
        {isOnline ? "网络连接正常" : "网络连接中断"}
      </Text>
    </HStack>
  );
};

// Auto-save Indicator
interface AutoSaveIndicatorProps extends HTMLChakraProps<"div"> {
  isSaving: boolean;
  lastSaved?: Date | null;
  hasUnsavedChanges: boolean;
}

export const AutoSaveIndicator: FC<AutoSaveIndicatorProps> = ({
  isSaving,
  lastSaved,
  hasUnsavedChanges,
  ...rest
}) => {
  const getStatusText = () => {
    if (isSaving) return "正在保存...";
    if (hasUnsavedChanges) return "有未保存更改";
    if (lastSaved) {
      const timeAgo = Math.floor((Date.now() - lastSaved.getTime()) / 1000);
      if (timeAgo < 60) return "刚刚已保存";
      if (timeAgo < 3600) return `${Math.floor(timeAgo / 60)} 分钟前保存`;
      return "已保存";
    }
    return "未保存";
  };

  const getStatusColor = () => {
    if (isSaving) return "blue";
    if (hasUnsavedChanges) return "orange"; 
    return "green";
  };

  return (
    <HStack gap="2" fontSize="xs" color="fg.muted" {...rest}>
      {isSaving && (
        <Spinner size="xs" />
      )}
      <Text color={`${getStatusColor()}.600`}>
        {getStatusText()}
      </Text>
    </HStack>
  );
};

// Enhanced Button with Loading States  
interface LoadingButtonProps extends HTMLChakraProps<"button"> {
  children: ReactNode;
  isLoading?: boolean;
  loadingText?: string;
  successText?: string;
  showSuccess?: boolean;
  onSuccess?: () => void;
  onClick?: () => void | Promise<void>;
}

export const LoadingButton: FC<LoadingButtonProps> = ({
  children,
  isLoading = false,
  loadingText,
  successText,
  showSuccess = false,
  onSuccess,
  onClick,
  ...rest
}) => {
  return (
    <Button
      onClick={onClick}
      loading={isLoading}
      {...rest}
    >
      {showSuccess && successText ? (
        <HStack gap="2">
          <FiCheck />
          <Text>{successText}</Text>
        </HStack>
      ) : isLoading && loadingText ? (
        loadingText
      ) : (
        children
      )}
    </Button>
  );
};