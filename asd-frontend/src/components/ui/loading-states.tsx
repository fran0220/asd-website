import React from 'react';
import {
  Box,
  Center,
  Spinner,
  VStack,
  HStack,
  Text,
  Stack,
  Skeleton,
  SkeletonCircle,
  SkeletonText,
  Card,
  Progress,
} from '@chakra-ui/react';

// =================== BASIC LOADING COMPONENTS ===================

export interface LoadingSpinnerProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  color?: string;
  text?: string;
  centered?: boolean;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  color = 'blue.500',
  text,
  centered = false,
}) => {
  const content = (
    <VStack spacing={3} color={color}>
      <Spinner size={size} color={color} />
      {text && <Text fontSize="sm" color="gray.600">{text}</Text>}
    </VStack>
  );

  return centered ? <Center h="200px">{content}</Center> : content;
};

export interface LoadingOverlayProps {
  isLoading: boolean;
  text?: string;
  children: React.ReactNode;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  isLoading,
  text = 'Loading...',
  children,
}) => {
  return (
    <Box position="relative" aria-busy={isLoading} userSelect={isLoading ? 'none' : 'auto'}>
      {children}
      {isLoading && (
        <Box
          position="absolute"
          inset={0}
          bg="rgba(255, 255, 255, 0.8)"
          zIndex={10}
          backdropFilter="blur(2px)"
        >
          <Center h="full">
            <VStack spacing={3}>
              <Spinner size="lg" color="blue.500" />
              <Text fontSize="sm" color="gray.600" fontWeight="medium">
                {text}
              </Text>
            </VStack>
          </Center>
        </Box>
      )}
    </Box>
  );
};

// =================== SKELETON LOADING COMPONENTS ===================

export interface SkeletonCardProps {
  hasAvatar?: boolean;
  hasImage?: boolean;
  lines?: number;
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({
  hasAvatar = false,
  hasImage = false,
  lines = 3,
}) => {
  return (
    <Card p={6}>
      <VStack spacing={4} align="stretch">
        {hasAvatar && (
          <HStack spacing={4}>
            <SkeletonCircle size="12" />
            <VStack align="start" flex={1} spacing={2}>
              <Skeleton height="4" width="120px" />
              <Skeleton height="3" width="80px" />
            </VStack>
          </HStack>
        )}
        
        {hasImage && <Skeleton height="200px" borderRadius="md" />}
        
        <SkeletonText noOfLines={lines} spacing="2" />
        
        <HStack spacing={3}>
          <Skeleton height="8" width="80px" borderRadius="md" />
          <Skeleton height="8" width="60px" borderRadius="md" />
        </HStack>
      </VStack>
    </Card>
  );
};

export interface SkeletonListProps {
  count?: number;
  hasAvatar?: boolean;
  spacing?: number;
}

export const SkeletonList: React.FC<SkeletonListProps> = ({
  count = 5,
  hasAvatar = true,
  spacing = 4,
}) => {
  return (
    <Stack spacing={spacing}>
      {Array.from({ length: count }).map((_, index) => (
        <Card key={index} p={4}>
          <HStack spacing={4}>
            {hasAvatar && <SkeletonCircle size="10" />}
            <VStack align="start" flex={1} spacing={2}>
              <Skeleton height="4" width={`${Math.random() * 40 + 60}%`} />
              <Skeleton height="3" width={`${Math.random() * 30 + 50}%`} />
            </VStack>
            <Skeleton height="8" width="60px" borderRadius="md" />
          </HStack>
        </Card>
      ))}
    </Stack>
  );
};

export interface SkeletonTableProps {
  rows?: number;
  columns?: number;
  hasHeader?: boolean;
}

export const SkeletonTable: React.FC<SkeletonTableProps> = ({
  rows = 5,
  columns = 4,
  hasHeader = true,
}) => {
  return (
    <Card>
      <Stack spacing={0}>
        {hasHeader && (
          <Box p={4} borderBottom="1px" borderColor="gray.200">
            <HStack spacing={4}>
              {Array.from({ length: columns }).map((_, colIndex) => (
                <Skeleton
                  key={colIndex}
                  height="4"
                  width={`${Math.random() * 30 + 70}px`}
                  flex={colIndex === 0 ? 2 : 1}
                />
              ))}
            </HStack>
          </Box>
        )}
        
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <Box key={rowIndex} p={4} borderBottom="1px" borderColor="gray.100">
            <HStack spacing={4}>
              {Array.from({ length: columns }).map((_, colIndex) => (
                <Skeleton
                  key={colIndex}
                  height="3"
                  width={`${Math.random() * 40 + 40}px`}
                  flex={colIndex === 0 ? 2 : 1}
                />
              ))}
            </HStack>
          </Box>
        ))}
      </Stack>
    </Card>
  );
};

// =================== PROGRESS LOADING COMPONENTS ===================

export interface ProgressLoaderProps {
  value?: number;
  isIndeterminate?: boolean;
  label?: string;
  helperText?: string;
  colorScheme?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const ProgressLoader: React.FC<ProgressLoaderProps> = ({
  value = 0,
  isIndeterminate = false,
  label,
  helperText,
  colorScheme = 'blue',
  size = 'md',
}) => {
  return (
    <Box width="full" maxW="400px">
      <Progress.Root
        value={isIndeterminate ? null : value}
        size={size}
        colorPalette={colorScheme}
      >
        {label && (
          <HStack justify="space-between" mb={2}>
            <Progress.Label fontSize="sm" fontWeight="medium">
              {label}
            </Progress.Label>
            {!isIndeterminate && (
              <Progress.ValueText fontSize="sm" color="gray.600" />
            )}
          </HStack>
        )}
        
        <Progress.Track>
          <Progress.Range />
        </Progress.Track>
        
        {helperText && (
          <Text fontSize="xs" color="gray.500" mt={1}>
            {helperText}
          </Text>
        )}
      </Progress.Root>
    </Box>
  );
};

export interface FileUploadProgressProps {
  fileName: string;
  progress: number;
  speed?: string;
  timeRemaining?: string;
  onCancel?: () => void;
}

export const FileUploadProgress: React.FC<FileUploadProgressProps> = ({
  fileName,
  progress,
  speed,
  timeRemaining,
  onCancel,
}) => {
  return (
    <Card p={4}>
      <VStack spacing={3} align="stretch">
        <HStack justify="space-between" align="start">
          <VStack align="start" spacing={1} flex={1}>
            <Text fontSize="sm" fontWeight="medium" noOfLines={1}>
              {fileName}
            </Text>
            <HStack spacing={4} fontSize="xs" color="gray.500">
              {speed && <Text>{speed}</Text>}
              {timeRemaining && <Text>{timeRemaining} remaining</Text>}
            </HStack>
          </VStack>
          
          {onCancel && (
            <Text
              fontSize="xs"
              color="gray.500"
              cursor="pointer"
              _hover={{ color: 'red.500' }}
              onClick={onCancel}
            >
              Cancel
            </Text>
          )}
        </HStack>
        
        <Progress.Root value={progress} size="sm" colorPalette="blue">
          <Progress.Track>
            <Progress.Range />
          </Progress.Track>
        </Progress.Root>
        
        <HStack justify="space-between" fontSize="xs" color="gray.600">
          <Text>{Math.round(progress)}% complete</Text>
        </HStack>
      </VStack>
    </Card>
  );
};

// =================== CONTENT-SPECIFIC LOADING COMPONENTS ===================

export const CourseListSkeleton: React.FC = () => {
  return (
    <Stack spacing={6}>
      {Array.from({ length: 3 }).map((_, index) => (
        <Card key={index} p={6}>
          <HStack spacing={6} align="start">
            <Skeleton height="120px" width="160px" borderRadius="md" />
            <VStack align="start" flex={1} spacing={3}>
              <Skeleton height="6" width="70%" />
              <SkeletonText noOfLines={2} spacing="2" />
              <HStack spacing={4}>
                <Skeleton height="4" width="80px" />
                <Skeleton height="4" width="60px" />
                <Skeleton height="4" width="100px" />
              </HStack>
              <HStack spacing={3} mt={4}>
                <Skeleton height="8" width="100px" borderRadius="md" />
                <Skeleton height="8" width="80px" borderRadius="md" />
              </HStack>
            </VStack>
          </HStack>
        </Card>
      ))}
    </Stack>
  );
};

export const AnalysisResultSkeleton: React.FC = () => {
  return (
    <Card p={6}>
      <VStack spacing={6} align="stretch">
        <HStack spacing={4}>
          <SkeletonCircle size="16" />
          <VStack align="start" flex={1} spacing={2}>
            <Skeleton height="5" width="60%" />
            <Skeleton height="4" width="40%" />
            <HStack spacing={3}>
              <Skeleton height="6" width="80px" borderRadius="full" />
              <Skeleton height="6" width="60px" borderRadius="full" />
            </HStack>
          </VStack>
        </HStack>
        
        <Box>
          <Skeleton height="4" width="30%" mb={3} />
          <SkeletonText noOfLines={4} spacing="3" />
        </Box>
        
        <Box>
          <Skeleton height="4" width="25%" mb={3} />
          <Stack spacing={2}>
            {Array.from({ length: 3 }).map((_, index) => (
              <HStack key={index} spacing={3}>
                <Skeleton height="3" width="3" borderRadius="full" />
                <Skeleton height="3" flex={1} />
              </HStack>
            ))}
          </Stack>
        </Box>
        
        <HStack spacing={3} justify="end">
          <Skeleton height="10" width="100px" borderRadius="md" />
          <Skeleton height="10" width="120px" borderRadius="md" />
        </HStack>
      </VStack>
    </Card>
  );
};

export const ChatMessageSkeleton: React.FC = () => {
  return (
    <VStack spacing={4} align="stretch">
      {Array.from({ length: 4 }).map((_, index) => (
        <HStack key={index} spacing={3} align="start">
          <SkeletonCircle size="8" />
          <VStack align="start" flex={1} spacing={2}>
            <Skeleton height="3" width="100px" />
            <Card p={3} maxW="70%">
              <SkeletonText
                noOfLines={Math.floor(Math.random() * 3) + 1}
                spacing="2"
              />
            </Card>
          </VStack>
        </HStack>
      ))}
    </VStack>
  );
};

// =================== LOADING STATE WRAPPER ===================

export interface LoadingStateProps {
  isLoading: boolean;
  error?: Error | null;
  loadingComponent?: React.ReactNode;
  errorComponent?: React.ReactNode;
  children: React.ReactNode;
  retryAction?: () => void;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  isLoading,
  error,
  loadingComponent,
  errorComponent,
  children,
  retryAction,
}) => {
  if (error) {
    return (
      errorComponent || (
        <Center p={8}>
          <VStack spacing={4}>
            <Text color="red.500" fontWeight="medium">
              Error: {error.message}
            </Text>
            {retryAction && (
              <Text
                color="blue.500"
                cursor="pointer"
                textDecoration="underline"
                onClick={retryAction}
              >
                Try again
              </Text>
            )}
          </VStack>
        </Center>
      )
    );
  }

  if (isLoading) {
    return <>{loadingComponent || <LoadingSpinner centered text="Loading..." />}</>;
  }

  return <>{children}</>;
};