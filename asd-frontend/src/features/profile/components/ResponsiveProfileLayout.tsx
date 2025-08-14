import { 
  Container, VStack, HStack, Box, Spinner, Text, Alert, Badge,
  SimpleGrid, Stack, Progress
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC, ReactNode } from "react";
import { FiWifi, FiWifiOff } from "react-icons/fi";
import { useResponsiveBreakpoints, useNetworkStatus } from "../hooks/useUXEnhancements";

interface ResponsiveProfileLayoutProps extends HTMLChakraProps<"div"> {
  children: ReactNode;
  isLoading?: boolean;
  error?: string | null;
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  showNetworkStatus?: boolean;
  loadingProgress?: number;
  loadingMessage?: string;
}

const ResponsiveProfileLayout: FC<ResponsiveProfileLayoutProps> = ({
  children,
  isLoading = false,
  error = null,
  title = "个人资料",
  subtitle = "管理您的个人信息、专业资质和儿童档案",
  actions,
  showNetworkStatus = true,
  loadingProgress,
  loadingMessage = "加载中...",
  ...rest
}) => {
  const { isMobile, isTablet } = useResponsiveBreakpoints();
  const { isOnline } = useNetworkStatus();

  // Responsive container width
  const containerMaxW = isMobile ? "full" : isTablet ? "4xl" : "6xl";
  const containerPx = isMobile ? "4" : "8";
  const containerPy = isMobile ? "4" : "8";

  // Loading state with progress
  if (isLoading) {
    return (
      <Container maxW={containerMaxW} px={containerPx} py={containerPy} {...rest}>
        <VStack gap="6" align="center" py="12">
          <VStack gap="4" align="center">
            <Spinner size={isMobile ? "lg" : "xl"} />
            <Text color="fg.muted" fontSize={isMobile ? "sm" : "md"}>
              {loadingMessage}
            </Text>
          </VStack>
          
          {loadingProgress !== undefined && (
            <VStack gap="2" w="full" maxW="sm">
              <Progress.Root value={loadingProgress} w="full" size="sm">
                <Progress.Track>
                  <Progress.Range />
                </Progress.Track>
              </Progress.Root>
              <Text fontSize="xs" color="fg.muted">
                {Math.round(loadingProgress)}% 完成
              </Text>
            </VStack>
          )}
        </VStack>
      </Container>
    );
  }

  // Error state
  if (error) {
    return (
      <Container maxW={containerMaxW} px={containerPx} py={containerPy} {...rest}>
        <Alert.Root status="error" rounded="md">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>加载失败</Alert.Title>
            <Alert.Description>{error}</Alert.Description>
          </Alert.Content>
        </Alert.Root>
      </Container>
    );
  }

  return (
    <Container maxW={containerMaxW} px={containerPx} py={containerPy} {...rest}>
      <VStack gap={isMobile ? "6" : "8"} align="stretch">
        {/* Header Section */}
        <Box>
          <Stack 
            direction={isMobile ? "column" : "row"}
            justify="space-between" 
            align={isMobile ? "stretch" : "flex-start"}
            gap="4"
          >
            <VStack align={isMobile ? "center" : "start"} gap="2">
              <HStack gap="3" align="center">
                <Text 
                  fontSize={isMobile ? "2xl" : "3xl"} 
                  fontWeight="bold"
                  textAlign={isMobile ? "center" : "left"}
                >
                  {title}
                </Text>
                
                {/* Network Status Indicator */}
                {showNetworkStatus && !isOnline && (
                  <Badge colorPalette="red" variant="subtle" gap="1">
                    <FiWifiOff size="12" />
                    离线
                  </Badge>
                )}
                {showNetworkStatus && isOnline && !isMobile && (
                  <Badge colorPalette="green" variant="subtle" gap="1">
                    <FiWifi size="12" />
                    在线
                  </Badge>
                )}
              </HStack>
              
              <Text 
                color="fg.muted"
                textAlign={isMobile ? "center" : "left"}
                fontSize={isMobile ? "sm" : "md"}
              >
                {subtitle}
              </Text>
            </VStack>
            
            {/* Actions */}
            {actions && (
              <Box flexShrink={0}>
                {actions}
              </Box>
            )}
          </Stack>
        </Box>

        {/* Offline Warning */}
        {!isOnline && (
          <Alert.Root status="warning" rounded="md">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>网络连接中断</Alert.Title>
              <Alert.Description>
                您当前处于离线状态，部分功能可能无法使用。数据将在网络恢复后自动同步。
              </Alert.Description>
            </Alert.Content>
          </Alert.Root>
        )}

        {/* Main Content with Responsive Grid */}
        <Box>
          {isMobile ? (
            // Mobile: Stack vertically
            <VStack gap="6" align="stretch">
              {children}
            </VStack>
          ) : isTablet ? (
            // Tablet: 1 column with more spacing
            <VStack gap="8" align="stretch">
              {children}
            </VStack>
          ) : (
            // Desktop: Keep existing layout
            <VStack gap="8" align="stretch">
              {children}
            </VStack>
          )}
        </Box>
      </VStack>
    </Container>
  );
};

// Enhanced Grid Layout for responsive card arrangements
export const ResponsiveProfileGrid: FC<{
  children: ReactNode;
  minChildWidth?: string;
  gap?: string;
}> = ({ 
  children, 
  minChildWidth = "300px", 
  gap = "6" 
}) => {
  const { isMobile } = useResponsiveBreakpoints();
  
  if (isMobile) {
    // Mobile: Single column stack
    return (
      <VStack gap={gap} align="stretch" w="full">
        {children}
      </VStack>
    );
  }
  
  // Tablet and Desktop: Responsive grid
  return (
    <SimpleGrid 
      minChildWidth={minChildWidth}
      gap={gap}
      w="full"
    >
      {children}
    </SimpleGrid>
  );
};

// Responsive Stack Component
export const ResponsiveStack: FC<{
  children: ReactNode;
  direction?: "row" | "column" | "responsive";
  gap?: string;
  align?: "start" | "center" | "end";
  justify?: "start" | "center" | "end" | "space-between";
}> = ({
  children,
  direction = "responsive", 
  gap = "4",
  align = "start",
  justify = "start"
}) => {
  const { isMobile } = useResponsiveBreakpoints();
  
  const stackDirection = direction === "responsive" 
    ? (isMobile ? "column" : "row")
    : direction;
  
  return (
    <Stack
      direction={stackDirection}
      gap={gap}
      align={align}
      justify={justify}
      w="full"
    >
      {children}
    </Stack>
  );
};

export default ResponsiveProfileLayout;