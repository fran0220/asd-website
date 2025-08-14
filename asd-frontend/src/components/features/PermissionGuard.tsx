import { 
  chakra, 
  Button, 
  VStack, 
  HStack, 
  Text,
  Card,
  Alert,
  Spinner,
  Badge
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC, ReactNode } from "react";
import { 
  FaCamera, 
  FaMicrophone, 
  FaExclamationTriangle, 
  FaCheckCircle,
  FaDesktop,
  FaMobile,
  FaTablet,
  FaRefresh
} from "react-icons/fa";
import { useDevicePermissions } from "@/hooks/useDevicePermissions";

interface PermissionGuardProps extends HTMLChakraProps<"div"> {
  children: ReactNode;
  requiredPermissions: {
    camera?: boolean;
    microphone?: boolean;
  };
  fallback?: ReactNode;
  showCapabilities?: boolean;
  onPermissionsGranted?: () => void;
}

const PermissionGuard: FC<PermissionGuardProps> = (props) => {
  const { 
    children, 
    requiredPermissions, 
    fallback,
    showCapabilities = false,
    onPermissionsGranted,
    ...rest 
  } = props;

  const {
    capabilities,
    permissions,
    isLoading,
    error,
    detectCapabilities,
    requestPermissions,
    hasRequiredPermissions,
    canUseCamera,
    canUseMicrophone,
    isMobileDevice,
    getPermissionMessage,
  } = useDevicePermissions({
    onPermissionChange: (perms) => {
      const hasPerms = 
        (!requiredPermissions.camera || perms.camera === 'granted') &&
        (!requiredPermissions.microphone || perms.microphone === 'granted');
      
      if (hasPerms && onPermissionsGranted) {
        onPermissionsGranted();
      }
    },
  });

  const handleRequestPermissions = async () => {
    await requestPermissions(requiredPermissions);
  };

  const handleRetry = () => {
    detectCapabilities();
  };

  // Loading state
  if (isLoading && !capabilities) {
    return (
      <chakra.div {...rest}>
        <Card.Root>
          <Card.Body>
            <VStack spacing="4" py="8" textAlign="center">
              <Spinner size="lg" color="blue.500" />
              <Text>检测设备功能中...</Text>
            </VStack>
          </Card.Body>
        </Card.Root>
      </chakra.div>
    );
  }

  // Error state
  if (error && !capabilities) {
    return (
      <chakra.div {...rest}>
        <Card.Root>
          <Card.Body>
            <VStack spacing="4" textAlign="center">
              <FaExclamationTriangle size="48" color="red" />
              <Text fontSize="lg" fontWeight="medium">设备检测失败</Text>
              <Text color="red.600" fontSize="sm">{error}</Text>
              <Button 
                leftIcon={<FaRefresh />}
                onClick={handleRetry}
                colorScheme="blue"
                size="sm"
              >
                重新检测
              </Button>
            </VStack>
          </Card.Body>
        </Card.Root>
      </chakra.div>
    );
  }

  // Check if device has required capabilities
  const hasCameraCapability = !requiredPermissions.camera || capabilities?.hasCamera;
  const hasMicrophoneCapability = !requiredPermissions.microphone || capabilities?.hasMicrophone;

  if (!hasCameraCapability || !hasMicrophoneCapability) {
    return (
      <chakra.div {...rest}>
        <Card.Root>
          <Card.Body>
            <VStack spacing="4" textAlign="center">
              <FaExclamationTriangle size="48" color="orange" />
              <Text fontSize="lg" fontWeight="medium">设备不支持</Text>
              <VStack spacing="2">
                {!hasCameraCapability && (
                  <Text fontSize="sm" color="gray.600">
                    • 未检测到摄像头设备
                  </Text>
                )}
                {!hasMicrophoneCapability && (
                  <Text fontSize="sm" color="gray.600">
                    • 未检测到麦克风设备
                  </Text>
                )}
              </VStack>
              <Text fontSize="sm" color="gray.500">
                请确认设备已正确连接并重新加载页面
              </Text>
              {fallback}
            </VStack>
          </Card.Body>
        </Card.Root>
      </chakra.div>
    );
  }

  // Check permissions
  const hasPermissions = hasRequiredPermissions(requiredPermissions);

  if (!hasPermissions) {
    return (
      <chakra.div {...rest}>
        <VStack spacing="6">
          {/* Permission Request Card */}
          <Card.Root w="full">
            <Card.Header>
              <Card.Title display="flex" alignItems="center" gap="2">
                <FaExclamationTriangle color="orange" />
                需要设备权限
              </Card.Title>
              <Card.Description>
                为了使用此功能，我们需要访问您的设备
              </Card.Description>
            </Card.Header>
            
            <Card.Body>
              <VStack spacing="4">
                {/* Required permissions list */}
                <VStack spacing="3" align="stretch" w="full">
                  {requiredPermissions.camera && (
                    <HStack justify="space-between" p="3" border="1px solid" borderColor="gray.200" borderRadius="md">
                      <HStack spacing="3">
                        <FaCamera color={canUseCamera ? "green" : "gray"} />
                        <VStack align="start" spacing="1">
                          <Text fontSize="sm" fontWeight="medium">摄像头访问</Text>
                          <Text fontSize="xs" color="gray.600">
                            {getPermissionMessage('camera')}
                          </Text>
                        </VStack>
                      </HStack>
                      {canUseCamera ? (
                        <Badge colorScheme="green" size="sm">已授权</Badge>
                      ) : (
                        <Badge colorScheme="orange" size="sm">待授权</Badge>
                      )}
                    </HStack>
                  )}
                  
                  {requiredPermissions.microphone && (
                    <HStack justify="space-between" p="3" border="1px solid" borderColor="gray.200" borderRadius="md">
                      <HStack spacing="3">
                        <FaMicrophone color={canUseMicrophone ? "green" : "gray"} />
                        <VStack align="start" spacing="1">
                          <Text fontSize="sm" fontWeight="medium">麦克风访问</Text>
                          <Text fontSize="xs" color="gray.600">
                            {getPermissionMessage('microphone')}
                          </Text>
                        </VStack>
                      </HStack>
                      {canUseMicrophone ? (
                        <Badge colorScheme="green" size="sm">已授权</Badge>
                      ) : (
                        <Badge colorScheme="orange" size="sm">待授权</Badge>
                      )}
                    </HStack>
                  )}
                </VStack>

                {/* Request button */}
                <Button
                  colorScheme="blue"
                  size="lg"
                  onClick={handleRequestPermissions}
                  isLoading={isLoading}
                  loadingText="请求权限中..."
                  w="full"
                >
                  授权设备访问
                </Button>

                {/* Help text */}
                <Alert status="info">
                  <Alert.Icon />
                  <VStack align="start" spacing="1">
                    <Text fontSize="sm" fontWeight="medium">权限说明</Text>
                    <Text fontSize="xs">
                      • 我们需要这些权限来记录和分析行为数据
                      <br />
                      • 数据仅在您的设备上处理，不会被上传
                      <br />
                      • 您可以随时在浏览器设置中撤销权限
                    </Text>
                  </VStack>
                </Alert>
              </VStack>
            </Card.Body>
          </Card.Root>

          {/* Device Capabilities (if enabled) */}
          {showCapabilities && capabilities && (
            <Card.Root w="full">
              <Card.Header>
                <Card.Title display="flex" alignItems="center" gap="2">
                  {isMobileDevice ? <FaMobile /> : <FaDesktop />}
                  设备信息
                </Card.Title>
              </Card.Header>
              
              <Card.Body>
                <VStack spacing="3" align="stretch">
                  <HStack justify="space-between">
                    <Text fontSize="sm">设备类型:</Text>
                    <Badge>
                      {capabilities.isMobile ? '移动设备' : 
                       capabilities.isTablet ? '平板设备' : '桌面设备'}
                    </Badge>
                  </HStack>
                  
                  <HStack justify="space-between">
                    <Text fontSize="sm">摄像头:</Text>
                    <Badge colorScheme={capabilities.hasCamera ? "green" : "red"}>
                      {capabilities.hasCamera ? `${capabilities.cameras.length} 个` : '无'}
                    </Badge>
                  </HStack>
                  
                  <HStack justify="space-between">
                    <Text fontSize="sm">麦克风:</Text>
                    <Badge colorScheme={capabilities.hasMicrophone ? "green" : "red"}>
                      {capabilities.hasMicrophone ? `${capabilities.microphones.length} 个` : '无'}
                    </Badge>
                  </HStack>
                </VStack>
              </Card.Body>
            </Card.Root>
          )}
        </VStack>
      </chakra.div>
    );
  }

  // All permissions granted, render children
  return (
    <chakra.div {...rest}>
      {children}
    </chakra.div>
  );
};

export { PermissionGuard };