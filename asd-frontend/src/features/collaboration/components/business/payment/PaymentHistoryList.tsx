import {
  chakra,
  VStack,
  HStack,
  Text,
  Spinner,
  Alert,
  AlertIcon,
  AlertDescription,
  Box,
  Button,
  Badge,
  Card,
  CardBody,
  Table,
  Tbody,
  Tr,
  Td,
  Thead,
  Th
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";
import { FiRefreshCw, FiFileText, FiDownload } from "react-icons/fi";
import type { PaymentRecord } from "../types";

interface PaymentHistoryListProps extends HTMLChakraProps<"div"> {
  payments: PaymentRecord[];
  userRole: 'parent' | 'professional';
  currentUserId: string;
  isLoading?: boolean;
  error?: Error | null;
  onRefresh?: () => void;
  onExportPayments?: () => void;
  onViewPaymentDetails?: (paymentId: string) => void;
}

const PaymentHistoryList: FC<PaymentHistoryListProps> = (props) => {
  const { 
    payments, 
    userRole, 
    currentUserId, 
    isLoading = false, 
    error = null,
    onRefresh,
    onExportPayments,
    onViewPaymentDetails,
    ...rest 
  } = props;

  // Loading state
  if (isLoading) {
    return (
      <chakra.div {...rest}>
        <Box textAlign="center" py="8">
          <VStack gap="3">
            <Spinner size="lg" color="blue.500" />
            <Text color="gray.500">加载支付记录...</Text>
          </VStack>
        </Box>
      </chakra.div>
    );
  }

  // Error state
  if (error) {
    return (
      <chakra.div {...rest}>
        <Alert status="error" variant="subtle" rounded="md">
          <AlertIcon />
          <VStack align="start" gap="1" flex="1">
            <AlertDescription>
              {error.message || '无法加载支付记录，请稍后重试'}
            </AlertDescription>
            {onRefresh && (
              <Button
                size="sm"
                variant="outline"
                leftIcon={<FiRefreshCw />}
                onClick={onRefresh}
                mt="2"
              >
                重试
              </Button>
            )}
          </VStack>
        </Alert>
      </chakra.div>
    );
  }

  // Empty state
  if (payments.length === 0) {
    return (
      <chakra.div {...rest}>
        <Box textAlign="center" py="12">
          <VStack gap="4">
            <FiFileText size="48" color="var(--chakra-colors-gray-400)" />
            <VStack gap="2">
              <Text fontWeight="600" fontSize="lg" color="gray.600">
                暂无支付记录
              </Text>
              <Text color="gray.500" fontSize="sm">
                {userRole === 'parent' 
                  ? '您还没有完成任何支付'
                  : '组织内还没有支付记录'
                }
              </Text>
            </VStack>
            {onRefresh && (
              <Button
                variant="outline"
                leftIcon={<FiRefreshCw />}
                onClick={onRefresh}
                size="sm"
              >
                刷新
              </Button>
            )}
          </VStack>
        </Box>
      </chakra.div>
    );
  }

  const getPaymentMethodText = (method: string) => {
    switch (method) {
      case 'wechat':
        return '微信支付';
      case 'alipay':
        return '支付宝';
      case 'card':
        return '银行卡';
      default:
        return method;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success':
        return <Badge colorPalette="green" variant="subtle" size="sm">支付成功</Badge>;
      case 'failed':
        return <Badge colorPalette="red" variant="subtle" size="sm">支付失败</Badge>;
      case 'refunded':
        return <Badge colorPalette="orange" variant="subtle" size="sm">已退款</Badge>;
      default:
        return <Badge colorPalette="gray" variant="subtle" size="sm">{status}</Badge>;
    }
  };

  return (
    <chakra.div {...rest}>
      <VStack align="start" gap="6" w="full">
        {/* Header */}
        <HStack justify="space-between" align="center" w="full">
          <HStack gap="3">
            <Text fontSize="xl" fontWeight="600" color="gray.800">
              支付记录
            </Text>
            <Badge variant="subtle" colorPalette="blue" size="sm">
              {payments.length} 条记录
            </Badge>
          </HStack>
          
          <HStack gap="2">
            {onExportPayments && (
              <Button
                size="sm"
                variant="outline"
                leftIcon={<FiDownload />}
                onClick={onExportPayments}
              >
                导出记录
              </Button>
            )}
            
            {onRefresh && (
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<FiRefreshCw />}
                onClick={onRefresh}
              >
                刷新
              </Button>
            )}
          </HStack>
        </HStack>

        {/* Payment History Table */}
        <Card variant="outline" w="full">
          <CardBody p="0">
            <Box overflowX="auto">
              <Table variant="simple" size="sm">
                <Thead>
                  <Tr bg="gray.50">
                    <Th>课程信息</Th>
                    <Th>讲师</Th>
                    <Th isNumeric>支付金额</Th>
                    <Th>支付方式</Th>
                    <Th>状态</Th>
                    <Th>支付时间</Th>
                    <Th>操作</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {payments.map((payment) => (
                    <Tr 
                      key={payment.id}
                      _hover={{ bg: "gray.50" }}
                      cursor="pointer"
                    >
                      <Td>
                        <VStack align="start" gap="1">
                          <Text fontWeight="medium" fontSize="sm" noOfLines={1}>
                            {payment.course.title}
                          </Text>
                          <Text fontSize="xs" color="gray.500">
                            订单 #{payment.orderId.slice(0, 8)}
                          </Text>
                        </VStack>
                      </Td>
                      
                      <Td>
                        <Text fontSize="sm" color="gray.700">
                          {payment.course.instructor.name}
                        </Text>
                      </Td>
                      
                      <Td isNumeric>
                        <Text fontWeight="semibold" color="gray.800">
                          ¥{payment.amount.toFixed(2)}
                        </Text>
                      </Td>
                      
                      <Td>
                        <Text fontSize="sm" color="gray.600">
                          {getPaymentMethodText(payment.paymentMethod)}
                        </Text>
                      </Td>
                      
                      <Td>
                        {getStatusBadge(payment.status)}
                      </Td>
                      
                      <Td>
                        <Text fontSize="sm" color="gray.600">
                          {format(payment.paidAt, 'yyyy-MM-dd HH:mm', { locale: zhCN })}
                        </Text>
                      </Td>
                      
                      <Td>
                        {onViewPaymentDetails && (
                          <Button
                            size="xs"
                            variant="ghost"
                            onClick={() => onViewPaymentDetails(payment.id)}
                          >
                            详情
                          </Button>
                        )}
                      </Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            </Box>
          </CardBody>
        </Card>

        {/* Summary Stats */}
        <Card variant="subtle" bg="blue.50" borderColor="blue.200" w="full">
          <CardBody>
            <HStack gap="8">
              <VStack align="start" gap="1">
                <Text fontSize="sm" color="blue.700" fontWeight="medium">
                  总支付次数
                </Text>
                <Text fontSize="2xl" fontWeight="bold" color="blue.800">
                  {payments.length}
                </Text>
              </VStack>
              
              <VStack align="start" gap="1">
                <Text fontSize="sm" color="blue.700" fontWeight="medium">
                  成功支付金额
                </Text>
                <Text fontSize="2xl" fontWeight="bold" color="blue.800">
                  ¥{payments
                    .filter(p => p.status === 'success')
                    .reduce((total, p) => total + p.amount, 0)
                    .toFixed(2)}
                </Text>
              </VStack>
              
              <VStack align="start" gap="1">
                <Text fontSize="sm" color="blue.700" fontWeight="medium">
                  成功率
                </Text>
                <Text fontSize="2xl" fontWeight="bold" color="blue.800">
                  {payments.length > 0 
                    ? Math.round((payments.filter(p => p.status === 'success').length / payments.length) * 100)
                    : 0
                  }%
                </Text>
              </VStack>
            </HStack>
          </CardBody>
        </Card>
      </VStack>
    </chakra.div>
  );
};

export { PaymentHistoryList };