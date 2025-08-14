import { 
  chakra, 
  Button, 
  VStack, 
  HStack, 
  Text,
  Badge,
  Popover,
  PopoverContent,
  PopoverTrigger,
  PopoverHeader,
  PopoverBody,
  PopoverFooter,
  PopoverArrow,
  ScrollArea
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FaBell, FaCheck, FaTimes, FaWifi, FaWifiSlash } from "react-icons/fa";
import { useNotifications } from "@/hooks/useNotifications";
import { useNavigate } from "react-router-dom";
import type { AnalysisNotification } from "@/services/notificationService";

interface NotificationBadgeProps extends HTMLChakraProps<"div"> {
  userId?: string;
}

const NotificationBadge: FC<NotificationBadgeProps> = (props) => {
  const { userId, ...rest } = props;
  const navigate = useNavigate();

  const { 
    notifications, 
    unreadCount, 
    isConnected, 
    connectionStatus,
    markAsRead, 
    clearNotifications 
  } = useNotifications({ userId });

  const handleNotificationClick = (notification: AnalysisNotification) => {
    markAsRead([notification.analysisId]);
    
    // Navigate to appropriate page based on notification type
    if (notification.type === 'analysis_completed') {
      if (notification.data?.resultUrl) {
        navigate(notification.data.resultUrl);
      } else {
        navigate(`/multimodal-results?id=${notification.analysisId}`);
      }
    } else if (notification.type === 'analysis_failed') {
      navigate(`/multimodal-analysis/progress?id=${notification.analysisId}`);
    }
  };

  const formatTimestamp = (timestamp: string): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return '刚刚';
    if (diffMins < 60) return `${diffMins} 分钟前`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} 小时前`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} 天前`;
  };

  const getNotificationIcon = (type: AnalysisNotification['type']) => {
    switch (type) {
      case 'analysis_completed':
        return <FaCheck color="green" size="16" />;
      case 'analysis_failed':
        return <FaTimes color="red" size="16" />;
      default:
        return <FaBell size="16" />;
    }
  };

  const getNotificationColor = (type: AnalysisNotification['type']) => {
    switch (type) {
      case 'analysis_completed':
        return 'green';
      case 'analysis_failed':
        return 'red';
      default:
        return 'blue';
    }
  };

  return (
    <chakra.div position="relative" {...rest}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            position="relative"
            p="2"
          >
            <FaBell size="20" />
            
            {/* Connection Status Indicator */}
            <chakra.div 
              position="absolute"
              top="0"
              left="0"
              w="3"
              h="3"
              borderRadius="full"
              bg={isConnected ? "green.400" : "red.400"}
              title={isConnected ? "已连接" : "连接中断"}
            />
            
            {/* Unread Count Badge */}
            {unreadCount > 0 && (
              <Badge
                position="absolute"
                top="-1"
                right="-1"
                colorScheme="red"
                borderRadius="full"
                fontSize="xs"
                minW="5"
                h="5"
                display="flex"
                alignItems="center"
                justifyContent="center"
              >
                {unreadCount > 99 ? '99+' : unreadCount}
              </Badge>
            )}
          </Button>
        </PopoverTrigger>
        
        <PopoverContent maxW="400px" w="400px">
          <PopoverArrow />
          <PopoverHeader>
            <HStack justify="space-between">
              <Text fontWeight="semibold">分析通知</Text>
              <HStack spacing="2">
                {isConnected ? (
                  <HStack spacing="1">
                    <FaWifi color="green" size="12" />
                    <Text fontSize="xs" color="green.600">已连接</Text>
                  </HStack>
                ) : (
                  <HStack spacing="1">
                    <FaWifiSlash color="red" size="12" />
                    <Text fontSize="xs" color="red.600">
                      {connectionStatus.reconnectAttempts > 0 
                        ? `重连中 (${connectionStatus.reconnectAttempts})` 
                        : '未连接'}
                    </Text>
                  </HStack>
                )}
              </HStack>
            </HStack>
          </PopoverHeader>
          
          <PopoverBody p="0">
            {notifications.length === 0 ? (
              <VStack spacing="4" p="6" textAlign="center">
                <FaBell size="32" color="gray" />
                <Text color="gray.600" fontSize="sm">
                  暂无通知
                </Text>
              </VStack>
            ) : (
              <ScrollArea.Root maxH="400px">
                <ScrollArea.Viewport>
                  <VStack spacing="0" align="stretch">
                    {notifications.map((notification, index) => (
                      <chakra.div
                        key={`${notification.analysisId}-${index}`}
                        p="3"
                        borderBottom="1px solid"
                        borderColor="gray.100"
                        cursor="pointer"
                        _hover={{ bg: "gray.50" }}
                        _last={{ borderBottom: "none" }}
                        onClick={() => handleNotificationClick(notification)}
                      >
                        <HStack spacing="3" align="flex-start">
                          <chakra.div pt="1">
                            {getNotificationIcon(notification.type)}
                          </chakra.div>
                          
                          <VStack spacing="1" align="stretch" flex="1">
                            <Text fontSize="sm" fontWeight="medium">
                              {notification.title}
                            </Text>
                            <Text fontSize="xs" color="gray.600">
                              {notification.message}
                            </Text>
                            <HStack justify="space-between">
                              <Text fontSize="xs" color="gray.500">
                                {formatTimestamp(notification.timestamp)}
                              </Text>
                              <Badge 
                                size="xs" 
                                colorScheme={getNotificationColor(notification.type)}
                              >
                                {notification.type === 'analysis_completed' ? '已完成' :
                                 notification.type === 'analysis_failed' ? '失败' : '进行中'}
                              </Badge>
                            </HStack>
                          </VStack>
                        </HStack>
                      </chakra.div>
                    ))}
                  </VStack>
                </ScrollArea.Viewport>
                <ScrollArea.Scrollbar />
              </ScrollArea.Root>
            )}
          </PopoverBody>
          
          {notifications.length > 0 && (
            <PopoverFooter>
              <HStack spacing="2">
                {unreadCount > 0 && (
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() => markAsRead()}
                    flex="1"
                  >
                    标记全部已读
                  </Button>
                )}
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={clearNotifications}
                  flex="1"
                >
                  清空通知
                </Button>
              </HStack>
            </PopoverFooter>
          )}
        </PopoverContent>
      </Popover>
    </chakra.div>
  );
};

export { NotificationBadge };