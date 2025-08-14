import React from 'react';
import {
  Box,
  Center,
  VStack,
  HStack,
  Text,
  Button,
  Alert,
  Card,
  Stack,
  Badge,
  Icon,
  Heading,
  Link,
  Collapse,
  useDisclosure,
} from '@chakra-ui/react';
import { 
  ExclamationTriangleIcon, 
  ExclamationCircleIcon, 
  InformationCircleIcon,
  ArrowPathIcon,
  ClipboardDocumentIcon,
} from '@heroicons/react/24/outline';

// =================== ERROR TYPES ===================

export type ErrorType = 
  | 'network' 
  | 'validation' 
  | 'permission' 
  | 'notFound' 
  | 'server' 
  | 'timeout'
  | 'unknown';

export type ErrorSeverity = 'low' | 'medium' | 'high' | 'critical';

export interface AppError extends Error {
  type?: ErrorType;
  severity?: ErrorSeverity;
  code?: string;
  statusCode?: number;
  details?: Record<string, any>;
  timestamp?: Date;
  retryable?: boolean;
  userMessage?: string;
}

// =================== ERROR UTILITIES ===================

export const getErrorType = (error: Error | unknown): ErrorType => {
  if (!error) return 'unknown';
  
  const err = error as AppError;
  if (err.type) return err.type;
  
  const message = err.message?.toLowerCase() || '';
  
  if (message.includes('network') || message.includes('fetch')) return 'network';
  if (message.includes('unauthorized') || message.includes('forbidden')) return 'permission';
  if (message.includes('not found') || message.includes('404')) return 'notFound';
  if (message.includes('timeout')) return 'timeout';
  if (message.includes('validation') || message.includes('invalid')) return 'validation';
  if (err.statusCode && err.statusCode >= 500) return 'server';
  
  return 'unknown';
};

export const getErrorSeverity = (error: Error | unknown): ErrorSeverity => {
  const err = error as AppError;
  if (err.severity) return err.severity;
  
  const type = getErrorType(error);
  switch (type) {
    case 'server':
    case 'network':
      return 'high';
    case 'permission':
    case 'notFound':
      return 'medium';
    case 'validation':
    case 'timeout':
      return 'low';
    default:
      return 'medium';
  }
};

export const isRetryableError = (error: Error | unknown): boolean => {
  const err = error as AppError;
  if (err.retryable !== undefined) return err.retryable;
  
  const type = getErrorType(error);
  return ['network', 'server', 'timeout'].includes(type);
};

export const getErrorIcon = (type: ErrorType) => {
  switch (type) {
    case 'validation':
      return InformationCircleIcon;
    case 'permission':
    case 'notFound':
      return ExclamationCircleIcon;
    case 'network':
    case 'server':
    case 'timeout':
      return ExclamationTriangleIcon;
    default:
      return ExclamationCircleIcon;
  }
};

export const getErrorColor = (severity: ErrorSeverity) => {
  switch (severity) {
    case 'low':
      return 'blue';
    case 'medium':
      return 'orange';
    case 'high':
      return 'red';
    case 'critical':
      return 'red';
    default:
      return 'gray';
  }
};

export const getUserFriendlyMessage = (error: Error | unknown): string => {
  const err = error as AppError;
  if (err.userMessage) return err.userMessage;
  
  const type = getErrorType(error);
  switch (type) {
    case 'network':
      return 'Please check your internet connection and try again.';
    case 'permission':
      return 'You do not have permission to perform this action.';
    case 'notFound':
      return 'The requested resource could not be found.';
    case 'server':
      return 'We are experiencing technical difficulties. Please try again later.';
    case 'timeout':
      return 'The request took too long to complete. Please try again.';
    case 'validation':
      return 'Please check your input and try again.';
    default:
      return 'An unexpected error occurred. Please try again.';
  }
};

// =================== ERROR BOUNDARY COMPONENT ===================

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorInfo?: React.ErrorInfo;
}

export interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<{ error: Error; retry: () => void }>;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.setState({ errorInfo });
    this.props.onError?.(error, errorInfo);
    
    // Log error to monitoring service
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  retry = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  render() {
    if (this.state.hasError && this.state.error) {
      if (this.props.fallback) {
        const FallbackComponent = this.props.fallback;
        return <FallbackComponent error={this.state.error} retry={this.retry} />;
      }

      return <ErrorFallback error={this.state.error} onRetry={this.retry} />;
    }

    return this.props.children;
  }
}

// =================== ERROR DISPLAY COMPONENTS ===================

export interface ErrorAlertProps {
  error: Error | unknown;
  onRetry?: () => void;
  onDismiss?: () => void;
  showDetails?: boolean;
  variant?: 'inline' | 'banner' | 'toast';
}

export const ErrorAlert: React.FC<ErrorAlertProps> = ({
  error,
  onRetry,
  onDismiss,
  showDetails = false,
  variant = 'inline',
}) => {
  const { isOpen, onToggle } = useDisclosure();
  const type = getErrorType(error);
  const severity = getErrorSeverity(error);
  const color = getErrorColor(severity);
  const userMessage = getUserFriendlyMessage(error);
  const isRetryable = isRetryableError(error);
  const ErrorIcon = getErrorIcon(type);

  const copyErrorDetails = () => {
    const details = {
      message: (error as Error)?.message,
      type,
      severity,
      timestamp: new Date().toISOString(),
      stack: (error as Error)?.stack,
    };
    navigator.clipboard.writeText(JSON.stringify(details, null, 2));
  };

  if (variant === 'banner') {
    return (
      <Alert status="error" colorScheme={color}>
        <Icon as={ErrorIcon} boxSize={5} />
        <Box flex="1" ml={3}>
          <Text fontWeight="medium">{userMessage}</Text>
          {showDetails && (error as Error)?.message && (
            <Text fontSize="sm" color="gray.600" mt={1}>
              {(error as Error).message}
            </Text>
          )}
        </Box>
        {(isRetryable && onRetry) && (
          <Button size="sm" onClick={onRetry} leftIcon={<Icon as={ArrowPathIcon} />}>
            Retry
          </Button>
        )}
        {onDismiss && (
          <Button size="sm" variant="ghost" onClick={onDismiss}>
            Dismiss
          </Button>
        )}
      </Alert>
    );
  }

  return (
    <Card p={4} borderColor={`${color}.200`} borderWidth="1px">
      <VStack spacing={3} align="stretch">
        <HStack spacing={3}>
          <Icon as={ErrorIcon} boxSize={5} color={`${color}.500`} />
          <VStack align="start" flex={1} spacing={1}>
            <Text fontWeight="medium" color={`${color}.700`}>
              {userMessage}
            </Text>
            <HStack spacing={2}>
              <Badge colorScheme={color} size="sm">
                {type}
              </Badge>
              <Badge colorScheme={color} variant="outline" size="sm">
                {severity}
              </Badge>
            </HStack>
          </VStack>
        </HStack>

        {showDetails && (error as Error)?.message && (
          <Box>
            <Button
              size="sm"
              variant="ghost"
              onClick={onToggle}
              rightIcon={<Icon as={InformationCircleIcon} />}
            >
              {isOpen ? 'Hide' : 'Show'} Details
            </Button>
            <Collapse in={isOpen}>
              <Box mt={2} p={3} bg="gray.50" borderRadius="md" fontSize="sm">
                <Text fontFamily="mono" whiteSpace="pre-wrap">
                  {(error as Error).message}
                </Text>
                <Button
                  size="xs"
                  mt={2}
                  variant="ghost"
                  leftIcon={<Icon as={ClipboardDocumentIcon} />}
                  onClick={copyErrorDetails}
                >
                  Copy Details
                </Button>
              </Box>
            </Collapse>
          </Box>
        )}

        <HStack spacing={2} justify="flex-end">
          {isRetryable && onRetry && (
            <Button
              size="sm"
              colorScheme={color}
              leftIcon={<Icon as={ArrowPathIcon} />}
              onClick={onRetry}
            >
              Try Again
            </Button>
          )}
          {onDismiss && (
            <Button size="sm" variant="ghost" onClick={onDismiss}>
              Dismiss
            </Button>
          )}
        </HStack>
      </VStack>
    </Card>
  );
};

export interface ErrorFallbackProps {
  error: Error;
  onRetry?: () => void;
  title?: string;
  description?: string;
}

export const ErrorFallback: React.FC<ErrorFallbackProps> = ({
  error,
  onRetry,
  title = 'Something went wrong',
  description,
}) => {
  const type = getErrorType(error);
  const severity = getErrorSeverity(error);
  const userMessage = getUserFriendlyMessage(error);
  const isRetryable = isRetryableError(error);

  return (
    <Center p={8} minH="400px">
      <VStack spacing={6} textAlign="center" maxW="md">
        <Icon 
          as={getErrorIcon(type)} 
          boxSize={16} 
          color={`${getErrorColor(severity)}.500`} 
        />
        
        <VStack spacing={2}>
          <Heading size="lg" color="gray.700">
            {title}
          </Heading>
          <Text color="gray.600">
            {description || userMessage}
          </Text>
        </VStack>

        <VStack spacing={3}>
          {isRetryable && onRetry && (
            <Button
              colorScheme={getErrorColor(severity)}
              leftIcon={<Icon as={ArrowPathIcon} />}
              onClick={onRetry}
            >
              Try Again
            </Button>
          )}
          
          <Text fontSize="sm" color="gray.500">
            If the problem persists, please{' '}
            <Link color="blue.500" href="mailto:support@example.com">
              contact support
            </Link>
          </Text>
        </VStack>

        <Collapse in={process.env.NODE_ENV === 'development'}>
          <Box p={4} bg="gray.100" borderRadius="md" fontSize="sm" textAlign="left">
            <Text fontWeight="medium" mb={2}>Development Details:</Text>
            <Text fontFamily="mono" fontSize="xs" color="gray.600">
              {error.message}
            </Text>
          </Box>
        </Collapse>
      </VStack>
    </Center>
  );
};

// =================== NETWORK ERROR COMPONENT ===================

export interface NetworkErrorProps {
  onRetry?: () => void;
  onOfflineHelp?: () => void;
}

export const NetworkError: React.FC<NetworkErrorProps> = ({
  onRetry,
  onOfflineHelp,
}) => {
  const isOnline = navigator.onLine;

  return (
    <Center p={8}>
      <VStack spacing={6} textAlign="center" maxW="md">
        <Icon as={ExclamationTriangleIcon} boxSize={16} color="orange.500" />
        
        <VStack spacing={2}>
          <Heading size="lg" color="gray.700">
            {isOnline ? 'Connection Problem' : 'You\'re Offline'}
          </Heading>
          <Text color="gray.600">
            {isOnline 
              ? 'We\'re having trouble connecting to our servers.'
              : 'Please check your internet connection and try again.'
            }
          </Text>
        </VStack>

        <VStack spacing={3}>
          {onRetry && (
            <Button
              colorScheme="orange"
              leftIcon={<Icon as={ArrowPathIcon} />}
              onClick={onRetry}
            >
              Try Again
            </Button>
          )}
          
          {!isOnline && onOfflineHelp && (
            <Button variant="ghost" onClick={onOfflineHelp}>
              Learn about offline features
            </Button>
          )}
        </VStack>
      </VStack>
    </Center>
  );
};

// =================== NOT FOUND ERROR COMPONENT ===================

export interface NotFoundErrorProps {
  resource?: string;
  onGoHome?: () => void;
  onGoBack?: () => void;
}

export const NotFoundError: React.FC<NotFoundErrorProps> = ({
  resource = 'page',
  onGoHome,
  onGoBack,
}) => {
  return (
    <Center p={8} minH="400px">
      <VStack spacing={6} textAlign="center" maxW="md">
        <Icon as={ExclamationCircleIcon} boxSize={16} color="gray.400" />
        
        <VStack spacing={2}>
          <Heading size="lg" color="gray.700">
            {resource} Not Found
          </Heading>
          <Text color="gray.600">
            The {resource} you're looking for doesn't exist or has been moved.
          </Text>
        </VStack>

        <HStack spacing={3}>
          {onGoBack && (
            <Button variant="ghost" onClick={onGoBack}>
              Go Back
            </Button>
          )}
          {onGoHome && (
            <Button colorScheme="blue" onClick={onGoHome}>
              Go Home
            </Button>
          )}
        </HStack>
      </VStack>
    </Center>
  );
};

// =================== PERMISSION ERROR COMPONENT ===================

export interface PermissionErrorProps {
  action?: string;
  onLogin?: () => void;
  onRequestAccess?: () => void;
}

export const PermissionError: React.FC<PermissionErrorProps> = ({
  action = 'access this resource',
  onLogin,
  onRequestAccess,
}) => {
  return (
    <Center p={8} minH="400px">
      <VStack spacing={6} textAlign="center" maxW="md">
        <Icon as={ExclamationCircleIcon} boxSize={16} color="orange.500" />
        
        <VStack spacing={2}>
          <Heading size="lg" color="gray.700">
            Access Denied
          </Heading>
          <Text color="gray.600">
            You don't have permission to {action}.
          </Text>
        </VStack>

        <HStack spacing={3}>
          {onLogin && (
            <Button colorScheme="blue" onClick={onLogin}>
              Sign In
            </Button>
          )}
          {onRequestAccess && (
            <Button variant="ghost" onClick={onRequestAccess}>
              Request Access
            </Button>
          )}
        </HStack>
      </VStack>
    </Center>
  );
};