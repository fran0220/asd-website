import {
  chakra,
  VStack,
  HStack,
  Text,
  Spinner,
  Alert,
  AlertIcon,
  AlertDescription,
  SimpleGrid,
  Box,
  Button,
  Badge
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FiRefreshCw, FiAlertCircle } from "react-icons/fi";
import type { PendingOrder } from "../types";
import { OrderCard } from "./OrderCard";

interface PendingOrdersListProps extends HTMLChakraProps<"div"> {
  orders: PendingOrder[];
  userRole: 'parent' | 'professional';
  currentUserId: string;
  isLoading?: boolean;
  error?: Error | null;
  onPayment: (orderId: string) => void;
  onViewDetails: (orderId: string) => void;
  onRefresh?: () => void;
}

const PendingOrdersList: FC<PendingOrdersListProps> = (props) => {
  const { 
    orders, 
    userRole, 
    currentUserId, 
    isLoading = false, 
    error = null,
    onPayment,
    onViewDetails,
    onRefresh,
    ...rest 
  } = props;

  // Filter orders based on user role
  const filteredOrders = userRole === 'parent' 
    ? orders.filter(order => order.parentId === currentUserId)
    : orders; // Professionals can see all orders in their organization

  // Separate overdue orders
  const now = new Date();
  const activeOrders = filteredOrders.filter(order => order.paymentDue > now);
  const overdueOrders = filteredOrders.filter(order => order.paymentDue <= now);

  // Loading state
  if (isLoading) {
    return (
      <chakra.div {...rest}>
        <Box textAlign="center" py="8">
          <VStack gap="3">
            <Spinner size="lg" color="blue.500" />
            <Text color="gray.500">加载待支付订单...</Text>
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
              {error.message || '无法加载待支付订单，请稍后重试'}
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
  if (filteredOrders.length === 0) {
    return (
      <chakra.div {...rest}>
        <Box textAlign="center" py="12">
          <VStack gap="4">
            <FiAlertCircle size="48" color="var(--chakra-colors-gray-400)" />
            <VStack gap="2">
              <Text fontWeight="600" fontSize="lg" color="gray.600">
                暂无待支付订单
              </Text>
              <Text color="gray.500" fontSize="sm">
                {userRole === 'parent' 
                  ? '您目前没有待支付的课程订单'
                  : '组织内暂无待支付订单'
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

  return (
    <chakra.div {...rest}>
      <VStack align="start" gap="6" w="full">
        {/* Header */}
        <HStack justify="space-between" align="center" w="full">
          <HStack gap="3">
            <Text fontSize="xl" fontWeight="600" color="gray.800">
              待支付订单
            </Text>
            <Badge variant="subtle" colorPalette="orange" size="sm">
              {filteredOrders.length} 个订单
            </Badge>
          </HStack>
          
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

        {/* Overdue Orders Warning */}
        {overdueOrders.length > 0 && (
          <Alert status="warning" variant="subtle" rounded="md">
            <AlertIcon />
            <VStack align="start" gap="1">
              <Text fontWeight="semibold">
                有 {overdueOrders.length} 个订单已逾期
              </Text>
              <Text fontSize="sm">
                请尽快联系相关方处理逾期订单
              </Text>
            </VStack>
          </Alert>
        )}

        {/* Overdue Orders Section */}
        {overdueOrders.length > 0 && (
          <VStack align="start" gap="4" w="full">
            <HStack gap="2">
              <Text fontSize="lg" fontWeight="semibold" color="red.600">
                逾期订单
              </Text>
              <Badge variant="subtle" colorPalette="red" size="sm">
                {overdueOrders.length} 个
              </Badge>
            </HStack>
            
            <SimpleGrid columns={{ base: 1, md: 2 }} gap="4" w="full">
              {overdueOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  userRole={userRole}
                  currentUserId={currentUserId}
                  onPayment={onPayment}
                  onViewDetails={onViewDetails}
                />
              ))}
            </SimpleGrid>
          </VStack>
        )}

        {/* Active Orders Section */}
        {activeOrders.length > 0 && (
          <VStack align="start" gap="4" w="full">
            <HStack gap="2">
              <Text fontSize="lg" fontWeight="semibold" color="gray.800">
                待支付订单
              </Text>
              <Badge variant="subtle" colorPalette="blue" size="sm">
                {activeOrders.length} 个
              </Badge>
            </HStack>
            
            <SimpleGrid columns={{ base: 1, md: 2 }} gap="4" w="full">
              {activeOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  userRole={userRole}
                  currentUserId={currentUserId}
                  onPayment={onPayment}
                  onViewDetails={onViewDetails}
                />
              ))}
            </SimpleGrid>
          </VStack>
        )}
      </VStack>
    </chakra.div>
  );
};

export { PendingOrdersList };