import {
  chakra,
  Card,
  CardBody,
  CardFooter,
  VStack,
  HStack,
  Text,
  Button,
  Badge
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";
import type { PendingOrder } from "../types";
import { OrderStatusBadge } from "./OrderStatusBadge";

interface OrderCardProps extends HTMLChakraProps<"div"> {
  order: PendingOrder;
  userRole: 'parent' | 'professional';
  currentUserId: string;
  onPayment: (orderId: string) => void;
  onViewDetails: (orderId: string) => void;
}

const OrderCard: FC<OrderCardProps> = (props) => {
  const { 
    order, 
    userRole, 
    currentUserId, 
    onPayment, 
    onViewDetails,
    ...rest 
  } = props;

  const isParentOrder = order.parentId === currentUserId;
  const isOverdue = new Date() > order.paymentDue;

  return (
    <chakra.div {...rest}>
      <Card variant="outline" size="sm">
        <CardBody>
          <VStack align="start" gap="3">
            {/* Order Header */}
            <HStack justify="space-between" w="full">
              <VStack align="start" gap="1">
                <Text fontWeight="bold" fontSize="lg" color="gray.800">
                  {order.course.title}
                </Text>
                <Text fontSize="sm" color="gray.600">
                  讲师: {order.course.instructor.name}
                </Text>
              </VStack>
              <OrderStatusBadge status={order.status} />
            </HStack>

            {/* Price and Due Date */}
            <HStack justify="space-between" w="full" align="center">
              <VStack align="start" gap="0">
                <Text fontWeight="semibold" color="red.600" fontSize="xl">
                  ¥{order.amount.toFixed(2)}
                </Text>
                <Text fontSize="xs" color="gray.500">
                  订单金额
                </Text>
              </VStack>
              
              <VStack align="end" gap="0">
                <Text 
                  fontSize="sm" 
                  color={isOverdue ? "red.600" : "gray.600"}
                  fontWeight={isOverdue ? "semibold" : "normal"}
                >
                  {format(order.paymentDue, 'yyyy-MM-dd', { locale: zhCN })}
                </Text>
                <Text fontSize="xs" color={isOverdue ? "red.500" : "gray.500"}>
                  {isOverdue ? "已过期" : "到期日"}
                </Text>
              </VStack>
            </HStack>

            {/* Course Duration */}
            <HStack gap="2" align="center">
              <Badge variant="subtle" size="xs" colorPalette="blue">
                {order.course.duration}小时课程
              </Badge>
              {isOverdue && (
                <Badge variant="subtle" size="xs" colorPalette="red">
                  支付逾期
                </Badge>
              )}
            </HStack>

            {/* Parent Information (for professional view) */}
            {userRole === 'professional' && (
              <VStack align="start" gap="1" w="full" p="2" bg="gray.50" rounded="md">
                <Text fontSize="xs" color="gray.600" fontWeight="medium">
                  学员信息
                </Text>
                <Text fontSize="sm" color="gray.800">
                  {order.parent.name} ({order.parent.email})
                </Text>
              </VStack>
            )}
          </VStack>
        </CardBody>

        <CardFooter pt="0">
          <HStack gap="2" w="full">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => onViewDetails(order.id)}
              flex={1}
            >
              查看详情
            </Button>
            
            {userRole === 'parent' && isParentOrder && (
              <Button 
                colorPalette="blue" 
                size="sm" 
                onClick={() => onPayment(order.id)}
                flex={1}
                isDisabled={isOverdue}
                variant={isOverdue ? "ghost" : "solid"}
              >
                {isOverdue ? '已过期' : '立即支付'}
              </Button>
            )}
          </HStack>
        </CardFooter>
      </Card>
    </chakra.div>
  );
};

export { OrderCard };