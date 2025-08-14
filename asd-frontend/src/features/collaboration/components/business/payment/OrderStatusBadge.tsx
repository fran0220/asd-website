import {
  chakra,
  Badge,
  HStack,
  Text,
  Tooltip,
  Box,
  keyframes
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useMemo } from "react";
import { FiClock, FiCheckCircle, FiXCircle, FiAlertTriangle, FiRefreshCw, FiDollarSign } from "react-icons/fi";

interface OrderStatusBadgeProps extends HTMLChakraProps<"span"> {
  status: 'pending_payment' | 'paid' | 'cancelled' | 'completed' | 'processing' | 'expired' | 'refunded';
  showIcon?: boolean;
  size?: 'xs' | 'sm' | 'md';
  showTooltip?: boolean;
  isAnimated?: boolean;
  paymentDue?: Date;
}

const pulse = keyframes`
  0% { opacity: 1 }
  50% { opacity: 0.5 }
  100% { opacity: 1 }
`;

const OrderStatusBadge: FC<OrderStatusBadgeProps> = (props) => {
  const { 
    status, 
    showIcon = true, 
    size = 'sm', 
    showTooltip = true,
    isAnimated = false,
    paymentDue,
    ...rest 
  } = props;

  const isOverdue = useMemo(() => {
    if (!paymentDue || status !== 'pending_payment') return false;
    return new Date() > paymentDue;
  }, [paymentDue, status]);

  const getStatusConfig = () => {
    switch (status) {
      case 'pending_payment':
        return {
          colorPalette: isOverdue ? 'red' : 'orange',
          label: isOverdue ? '已逾期' : '待支付',
          icon: <FiClock size="12" />,
          tooltip: isOverdue ? '支付已逾期，请尽快完成支付' : '等待支付确认'
        };
      case 'processing':
        return {
          colorPalette: 'blue',
          label: '处理中',
          icon: <FiRefreshCw size="12" />,
          tooltip: '支付正在处理中，请稍等'
        };
      case 'paid':
        return {
          colorPalette: 'blue',
          label: '已支付',
          icon: <FiDollarSign size="12" />,
          tooltip: '支付已完成，等待订单处理'
        };
      case 'completed':
        return {
          colorPalette: 'green',
          label: '已完成',
          icon: <FiCheckCircle size="12" />,
          tooltip: '订单已完成，课程可以开始'
        };
      case 'cancelled':
        return {
          colorPalette: 'gray',
          label: '已取消',
          icon: <FiXCircle size="12" />,
          tooltip: '订单已被取消'
        };
      case 'expired':
        return {
          colorPalette: 'red',
          label: '已过期',
          icon: <FiAlertTriangle size="12" />,
          tooltip: '订单支付期限已过，需要重新下单'
        };
      case 'refunded':
        return {
          colorPalette: 'purple',
          label: '已退款',
          icon: <FiRefreshCw size="12" />,
          tooltip: '订单已退款，金额将返回原支付方式'
        };
      default:
        return {
          colorPalette: 'gray',
          label: '未知状态',
          icon: <FiAlertTriangle size="12" />,
          tooltip: '订单状态未知'
        };
    }
  };

  const config = getStatusConfig();

  const badgeContent = (
    <Badge
      variant="subtle"
      size={size}
      colorPalette={config.colorPalette}
      animation={isAnimated && status === 'processing' ? `${pulse} 2s infinite` : undefined}
    >
      <HStack gap={showIcon ? "1" : "0"} align="center">
        {showIcon && (
          <Box 
            as="span"
            animation={status === 'processing' ? `${pulse} 1.5s infinite` : undefined}
          >
            {config.icon}
          </Box>
        )}
        <Text as="span" fontSize={size === 'xs' ? 'xs' : 'sm'}>
          {config.label}
        </Text>
      </HStack>
    </Badge>
  );

  if (showTooltip) {
    return (
      <chakra.span {...rest}>
        <Tooltip label={config.tooltip} placement="top" hasArrow>
          {badgeContent}
        </Tooltip>
      </chakra.span>
    );
  }

  return (
    <chakra.span {...rest}>
      {badgeContent}
    </chakra.span>
  );
};

export { OrderStatusBadge };