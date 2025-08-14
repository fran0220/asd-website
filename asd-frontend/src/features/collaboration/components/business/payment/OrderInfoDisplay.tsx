import {
  Box,
  VStack,
  HStack,
  Text,
  Divider
} from "@chakra-ui/react";
import type { FC } from "react";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";
import type { PendingOrder } from "../types";

interface OrderInfoDisplayProps {
  order: PendingOrder;
}

const OrderInfoDisplay: FC<OrderInfoDisplayProps> = ({ order }) => {
  const isOverdue = new Date() > order.paymentDue;

  return (
    <VStack align="start" gap="6">
      {/* Order Information */}
      <Box w="full">
        <Text fontSize="sm" color="gray.600" fontWeight="medium" mb="3">
          订单信息
        </Text>
        <VStack align="start" gap="3" p="4" bg="gray.50" rounded="md">
          <HStack justify="space-between" w="full">
            <Text fontSize="sm" color="gray.600">课程名称:</Text>
            <Text fontSize="sm" fontWeight="medium" textAlign="right">
              {order.course.title}
            </Text>
          </HStack>
          
          <HStack justify="space-between" w="full">
            <Text fontSize="sm" color="gray.600">讲师:</Text>
            <Text fontSize="sm" color="gray.800">
              {order.course.instructor.name}
            </Text>
          </HStack>
          
          <HStack justify="space-between" w="full">
            <Text fontSize="sm" color="gray.600">课程时长:</Text>
            <Text fontSize="sm" color="gray.800">
              {order.course.duration} 小时
            </Text>
          </HStack>
          
          <HStack justify="space-between" w="full">
            <Text fontSize="sm" color="gray.600">支付到期:</Text>
            <Text 
              fontSize="sm" 
              color={isOverdue ? "red.600" : "gray.800"}
              fontWeight={isOverdue ? "semibold" : "normal"}
            >
              {format(order.paymentDue, 'yyyy-MM-dd HH:mm', { locale: zhCN })}
              {isOverdue && <Text as="span" ml="1" color="red.500">(已逾期)</Text>}
            </Text>
          </HStack>
        </VStack>
      </Box>

      <Divider />

      {/* Payment Amount */}
      <Box w="full">
        <HStack justify="space-between" align="center" w="full">
          <Text fontSize="lg" fontWeight="semibold" color="gray.800">
            支付金额:
          </Text>
          <Text fontSize="2xl" fontWeight="bold" color="red.600">
            ¥{order.amount.toFixed(2)}
          </Text>
        </HStack>
      </Box>

      <Divider />
    </VStack>
  );
};

export { OrderInfoDisplay };