import {
  chakra,
  Card,
  CardBody,
  VStack,
  HStack,
  Text,
  Button,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Badge,
  Box,
  Divider,
  IconButton,
  Collapse,
  useDisclosure
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useState, useEffect } from "react";
import { FiX, FiChevronDown, FiChevronUp, FiBell, FiCheckCircle, FiAlertCircle } from "react-icons/fi";
import { OrderStatusBadge } from "./OrderStatusBadge";
import type { PendingOrder, PaymentRecord } from "../types";

export interface PaymentNotification {
  id: string;
  type: 'payment_due' | 'payment_success' | 'payment_failed' | 'order_update' | 'payment_reminder';
  title: string;
  message: string;
  orderId?: string;
  order?: PendingOrder;
  payment?: PaymentRecord;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  timestamp: Date;
  isRead: boolean;
  actionRequired?: boolean;
  expiresAt?: Date;
}

interface PaymentNotificationCardProps extends HTMLChakraProps<"div"> {
  notification: PaymentNotification;
  onMarkAsRead?: (notificationId: string) => void;
  onDismiss?: (notificationId: string) => void;
  onTakeAction?: (notificationId: string, action: string) => void;
  showActions?: boolean;
  isCompact?: boolean;
}

const PaymentNotificationCard: FC<PaymentNotificationCardProps> = (props) => {
  const {
    notification,
    onMarkAsRead,
    onDismiss,
    onTakeAction,
    showActions = true,
    isCompact = false,
    ...rest
  } = props;

  const { isOpen, onToggle } = useDisclosure();
  const [timeLeft, setTimeLeft] = useState<string>("");

  // Calculate time remaining for expiration
  useEffect(() => {
    if (!notification.expiresAt) return;

    const updateTimeLeft = () => {
      const now = new Date();
      const expiry = new Date(notification.expiresAt!);
      const diff = expiry.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeLeft("已过期");
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      
      if (hours > 0) {
        setTimeLeft(`${hours}小时${minutes}分钟后过期`);
      } else {
        setTimeLeft(`${minutes}分钟后过期`);
      }
    };

    updateTimeLeft();
    const interval = setInterval(updateTimeLeft, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [notification.expiresAt]);

  const getPriorityConfig = () => {
    switch (notification.priority) {
      case 'urgent':
        return {
          colorPalette: 'red',
          borderColor: 'red.200',
          bgColor: 'red.50',
          label: '紧急'
        };
      case 'high':
        return {
          colorPalette: 'orange',
          borderColor: 'orange.200',
          bgColor: 'orange.50',
          label: '高'
        };
      case 'medium':
        return {
          colorPalette: 'yellow',
          borderColor: 'yellow.200',
          bgColor: 'yellow.50',
          label: '中'
        };
      case 'low':
        return {
          colorPalette: 'gray',
          borderColor: 'gray.200',
          bgColor: 'gray.50',
          label: '低'
        };
    }
  };

  const getTypeConfig = () => {
    switch (notification.type) {
      case 'payment_due':
        return {
          icon: <FiBell size="16" />,
          color: 'orange.600',
          status: 'warning' as const
        };
      case 'payment_success':
        return {
          icon: <FiCheckCircle size="16" />,
          color: 'green.600',
          status: 'success' as const
        };
      case 'payment_failed':
        return {
          icon: <FiAlertCircle size="16" />,
          color: 'red.600',
          status: 'error' as const
        };
      case 'order_update':
        return {
          icon: <FiBell size="16" />,
          color: 'blue.600',
          status: 'info' as const
        };
      case 'payment_reminder':
        return {
          icon: <FiBell size="16" />,
          color: 'purple.600',
          status: 'warning' as const
        };
    }
  };

  const priorityConfig = getPriorityConfig();
  const typeConfig = getTypeConfig();

  const formatRelativeTime = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days > 0) return `${days}天前`;
    if (hours > 0) return `${hours}小时前`;
    if (minutes > 0) return `${minutes}分钟前`;
    return '刚刚';
  };

  const handleMarkAsRead = () => {
    if (onMarkAsRead && !notification.isRead) {
      onMarkAsRead(notification.id);
    }
  };

  const handleAction = (action: string) => {
    if (onTakeAction) {
      onTakeAction(notification.id, action);
    }
  };

  return (
    <chakra.div {...rest}>
      <Card
        variant="outline"
        size="sm"
        border="1px solid"
        borderColor={notification.isRead ? 'gray.200' : priorityConfig.borderColor}
        bg={notification.isRead ? 'white' : priorityConfig.bgColor}
        opacity={notification.isRead ? 0.8 : 1}
      >
        <CardBody p="4">
          <VStack align="start" gap="3" w="full">
            {/* Header */}
            <HStack justify="space-between" w="full" align="start">
              <HStack gap="3" flex="1">
                <Box color={typeConfig.color}>
                  {typeConfig.icon}
                </Box>
                
                <VStack align="start" gap="1" flex="1">
                  <HStack gap="2" align="center" flexWrap="wrap">
                    <Text fontSize="sm" fontWeight="semibold" lineHeight="shorter">
                      {notification.title}
                    </Text>
                    
                    {!notification.isRead && (
                      <Badge variant="solid" colorPalette="blue" size="xs">
                        新
                      </Badge>
                    )}
                    
                    <Badge variant="subtle" colorPalette={priorityConfig.colorPalette} size="xs">
                      {priorityConfig.label}
                    </Badge>
                    
                    {notification.actionRequired && (
                      <Badge variant="solid" colorPalette="red" size="xs">
                        需处理
                      </Badge>
                    )}
                  </HStack>
                  
                  <Text fontSize="xs" color="gray.500">
                    {formatRelativeTime(notification.timestamp)}
                    {notification.expiresAt && timeLeft && (
                      <Text as="span" ml="2" color="orange.600">
                        • {timeLeft}
                      </Text>
                    )}
                  </Text>
                </VStack>
              </HStack>

              <HStack gap="1">
                {!isCompact && (
                  <IconButton
                    aria-label="展开详情"
                    icon={isOpen ? <FiChevronUp /> : <FiChevronDown />}
                    variant="ghost"
                    size="xs"
                    onClick={onToggle}
                  />
                )}
                
                {onDismiss && (
                  <IconButton
                    aria-label="关闭通知"
                    icon={<FiX />}
                    variant="ghost"
                    size="xs"
                    onClick={() => onDismiss(notification.id)}
                  />
                )}
              </HStack>
            </HStack>

            {/* Message */}
            <Text fontSize="sm" color="gray.700" lineHeight="base">
              {notification.message}
            </Text>

            {/* Order Information */}
            {notification.order && (
              <HStack gap="3" w="full" p="3" bg="gray.50" rounded="md">
                <VStack align="start" gap="1" flex="1">
                  <Text fontSize="xs" color="gray.600">订单</Text>
                  <Text fontSize="xs" fontWeight="medium" noOfLines={1}>
                    {notification.order.course.title}
                  </Text>
                </VStack>
                <VStack align="end" gap="1">
                  <Text fontSize="xs" color="gray.600">状态</Text>
                  <OrderStatusBadge 
                    status={notification.order.status}
                    size="xs"
                    paymentDue={notification.order.paymentDue}
                  />
                </VStack>
              </HStack>
            )}

            {/* Expandable Details */}
            {!isCompact && (
              <Collapse in={isOpen} animateOpacity>
                <VStack align="start" gap="3" w="full" pt="2">
                  <Divider />
                  
                  {/* Detailed Information */}
                  <Alert status={typeConfig.status} variant="subtle" size="sm" rounded="md">
                    <AlertIcon />
                    <VStack align="start" gap="1">
                      <AlertTitle fontSize="xs">详细信息</AlertTitle>
                      <AlertDescription fontSize="xs">
                        通知ID: {notification.id}
                        {notification.orderId && (
                          <Text as="span" ml="2">
                            • 订单ID: {notification.orderId}
                          </Text>
                        )}
                      </AlertDescription>
                    </VStack>
                  </Alert>

                  {/* Payment Information */}
                  {notification.payment && (
                    <Box w="full" p="3" bg="gray.50" rounded="md">
                      <Text fontSize="xs" color="gray.600" mb="2">支付详情</Text>
                      <VStack align="start" gap="2" fontSize="xs">
                        <HStack justify="space-between" w="full">
                          <Text color="gray.600">金额:</Text>
                          <Text fontWeight="medium">¥{notification.payment.amount.toFixed(2)}</Text>
                        </HStack>
                        <HStack justify="space-between" w="full">
                          <Text color="gray.600">方式:</Text>
                          <Text>{notification.payment.paymentMethod}</Text>
                        </HStack>
                        <HStack justify="space-between" w="full">
                          <Text color="gray.600">交易号:</Text>
                          <Text fontFamily="mono">{notification.payment.transactionId}</Text>
                        </HStack>
                      </VStack>
                    </Box>
                  )}
                </VStack>
              </Collapse>
            )}

            {/* Actions */}
            {showActions && (
              <HStack gap="2" w="full" justify="end">
                {!notification.isRead && (
                  <Button variant="ghost" size="xs" onClick={handleMarkAsRead}>
                    标记已读
                  </Button>
                )}
                
                {notification.type === 'payment_due' && notification.actionRequired && (
                  <Button 
                    colorPalette="orange" 
                    size="xs"
                    onClick={() => handleAction('pay')}
                  >
                    立即支付
                  </Button>
                )}
                
                {notification.type === 'payment_failed' && notification.actionRequired && (
                  <Button 
                    colorPalette="red" 
                    variant="outline" 
                    size="xs"
                    onClick={() => handleAction('retry')}
                  >
                    重试支付
                  </Button>
                )}
                
                {notification.type === 'order_update' && (
                  <Button 
                    colorPalette="blue" 
                    variant="outline" 
                    size="xs"
                    onClick={() => handleAction('view')}
                  >
                    查看详情
                  </Button>
                )}
              </HStack>
            )}
          </VStack>
        </CardBody>
      </Card>
    </chakra.div>
  );
};

export { PaymentNotificationCard };