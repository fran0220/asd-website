import {
  chakra,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  VStack,
  HStack,
  Text,
  Button,
  Badge,
  Box,
  Divider,
  useToast
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useCallback } from "react";
import { FiCheckCircle, FiXCircle, FiClock, FiRefreshCw } from "react-icons/fi";
import type { PaymentRecord, PendingOrder } from "../types";

interface PaymentStatusNotificationProps extends HTMLChakraProps<"div"> {
  type: 'success' | 'failed' | 'processing' | 'pending';
  orderId?: string;
  transactionId?: string;
  amount?: number;
  paymentMethod?: string;
  error?: string;
  order?: PendingOrder;
  payment?: PaymentRecord;
  onRetry?: () => void;
  onViewDetails?: () => void;
  onClose?: () => void;
}

const PaymentStatusNotification: FC<PaymentStatusNotificationProps> = (props) => {
  const {
    type,
    orderId,
    transactionId,
    amount,
    paymentMethod,
    error,
    order,
    payment,
    onRetry,
    onViewDetails,
    onClose,
    ...rest
  } = props;

  const toast = useToast();

  const getStatusConfig = () => {
    switch (type) {
      case 'success':
        return {
          status: 'success' as const,
          icon: <FiCheckCircle size="20" />,
          title: '支付成功',
          description: '您的支付已处理完成',
          color: 'green'
        };
      case 'failed':
        return {
          status: 'error' as const,
          icon: <FiXCircle size="20" />,
          title: '支付失败',
          description: '支付过程中发生错误',
          color: 'red'
        };
      case 'processing':
        return {
          status: 'info' as const,
          icon: <FiClock size="20" />,
          title: '支付处理中',
          description: '正在处理您的支付请求',
          color: 'blue'
        };
      case 'pending':
        return {
          status: 'warning' as const,
          icon: <FiRefreshCw size="20" />,
          title: '等待支付',
          description: '请完成支付操作',
          color: 'orange'
        };
    }
  };

  const statusConfig = getStatusConfig();

  const handleCopyTransactionId = useCallback(() => {
    if (transactionId) {
      navigator.clipboard.writeText(transactionId);
      toast({
        title: "已复制",
        description: "交易ID已复制到剪贴板",
        status: "success",
        duration: 2000,
        isClosable: true,
      });
    }
  }, [transactionId, toast]);

  const getPaymentMethodDisplay = (method?: string) => {
    switch (method) {
      case 'wechat':
        return '微信支付';
      case 'alipay':
        return '支付宝';
      case 'card':
        return '银行卡';
      default:
        return method || '未知';
    }
  };

  return (
    <chakra.div {...rest}>
      <Alert 
        status={statusConfig.status}
        variant="subtle"
        rounded="lg"
        p="4"
        flexDirection="column"
        alignItems="start"
      >
        <HStack gap="3" w="full" mb="3">
          <Box color={`${statusConfig.color}.600`}>
            {statusConfig.icon}
          </Box>
          <VStack align="start" gap="1" flex="1">
            <AlertTitle fontSize="md" fontWeight="semibold">
              {statusConfig.title}
            </AlertTitle>
            <AlertDescription fontSize="sm" color="gray.600">
              {statusConfig.description}
            </AlertDescription>
          </VStack>
          {onClose && (
            <Button variant="ghost" size="sm" onClick={onClose}>
              ×
            </Button>
          )}
        </HStack>

        {/* Payment Details */}
        <VStack align="start" gap="3" w="full">
          {/* Order Information */}
          {order && (
            <Box w="full">
              <Text fontSize="sm" fontWeight="medium" color="gray.700" mb="2">
                订单信息
              </Text>
              <VStack align="start" gap="2" p="3" bg="gray.50" rounded="md" w="full">
                <HStack justify="space-between" w="full">
                  <Text fontSize="xs" color="gray.600">课程:</Text>
                  <Text fontSize="xs" fontWeight="medium" textAlign="right" flex="1" ml="2">
                    {order.course.title}
                  </Text>
                </HStack>
                <HStack justify="space-between" w="full">
                  <Text fontSize="xs" color="gray.600">订单号:</Text>
                  <Text fontSize="xs" fontFamily="mono" textAlign="right">
                    {orderId}
                  </Text>
                </HStack>
              </VStack>
            </Box>
          )}

          {/* Payment Information */}
          {(amount || paymentMethod) && (
            <Box w="full">
              <Text fontSize="sm" fontWeight="medium" color="gray.700" mb="2">
                支付信息
              </Text>
              <VStack align="start" gap="2" p="3" bg="gray.50" rounded="md" w="full">
                {amount && (
                  <HStack justify="space-between" w="full">
                    <Text fontSize="xs" color="gray.600">金额:</Text>
                    <Text fontSize="sm" fontWeight="bold" color="red.600">
                      ¥{amount.toFixed(2)}
                    </Text>
                  </HStack>
                )}
                {paymentMethod && (
                  <HStack justify="space-between" w="full">
                    <Text fontSize="xs" color="gray.600">支付方式:</Text>
                    <Text fontSize="xs">
                      {getPaymentMethodDisplay(paymentMethod)}
                    </Text>
                  </HStack>
                )}
              </VStack>
            </Box>
          )}

          {/* Transaction Information */}
          {transactionId && type === 'success' && (
            <Box w="full">
              <Text fontSize="sm" fontWeight="medium" color="gray.700" mb="2">
                交易信息
              </Text>
              <VStack align="start" gap="2" p="3" bg="gray.50" rounded="md" w="full">
                <HStack justify="space-between" w="full">
                  <Text fontSize="xs" color="gray.600">交易号:</Text>
                  <HStack>
                    <Text fontSize="xs" fontFamily="mono">
                      {transactionId}
                    </Text>
                    <Button 
                      size="xs" 
                      variant="ghost" 
                      onClick={handleCopyTransactionId}
                      title="复制交易号"
                    >
                      复制
                    </Button>
                  </HStack>
                </HStack>
                <HStack justify="space-between" w="full">
                  <Text fontSize="xs" color="gray.600">状态:</Text>
                  <Badge variant="subtle" colorPalette="green" size="xs">
                    支付成功
                  </Badge>
                </HStack>
              </VStack>
            </Box>
          )}

          {/* Error Information */}
          {type === 'failed' && error && (
            <Box w="full">
              <Text fontSize="sm" fontWeight="medium" color="red.600" mb="2">
                错误详情
              </Text>
              <Box p="3" bg="red.50" border="1px solid" borderColor="red.200" rounded="md">
                <Text fontSize="xs" color="red.700">
                  {error}
                </Text>
              </Box>
            </Box>
          )}

          {/* Processing Information */}
          {type === 'processing' && (
            <Box w="full">
              <Alert status="info" variant="subtle" size="sm" rounded="md">
                <AlertIcon />
                <VStack align="start" gap="1">
                  <AlertTitle fontSize="xs">处理中</AlertTitle>
                  <AlertDescription fontSize="xs">
                    支付正在处理中，请稍等片刻。处理完成后将自动更新状态。
                  </AlertDescription>
                </VStack>
              </Alert>
            </Box>
          )}

          <Divider />

          {/* Action Buttons */}
          <HStack gap="2" w="full" justify="end">
            {onViewDetails && (
              <Button variant="ghost" size="sm" onClick={onViewDetails}>
                查看详情
              </Button>
            )}
            
            {type === 'failed' && onRetry && (
              <Button 
                colorPalette="red" 
                variant="outline" 
                size="sm" 
                onClick={onRetry}
                leftIcon={<FiRefreshCw />}
              >
                重试支付
              </Button>
            )}
            
            {type === 'success' && (
              <Button colorPalette="green" variant="outline" size="sm">
                支付完成
              </Button>
            )}
          </HStack>
        </VStack>
      </Alert>
    </chakra.div>
  );
};

export { PaymentStatusNotification };