import {
  Box,
  VStack,
  HStack,
  Text,
  RadioGroup,
  Radio
} from "@chakra-ui/react";
import type { FC } from "react";
import { FiCreditCard, FiSmartphone, FiDollarSign } from "react-icons/fi";

interface PaymentMethod {
  value: 'wechat' | 'alipay' | 'card';
  label: string;
  description: string;
  icon: JSX.Element;
  disabled: boolean;
}

interface PaymentMethodSelectorProps {
  selectedMethod: 'wechat' | 'alipay' | 'card';
  onMethodChange: (method: 'wechat' | 'alipay' | 'card') => void;
}

const PaymentMethodSelector: FC<PaymentMethodSelectorProps> = ({ 
  selectedMethod, 
  onMethodChange 
}) => {
  const paymentMethods: PaymentMethod[] = [
    {
      value: 'wechat',
      label: '微信支付',
      description: '使用微信扫码支付',
      icon: <FiSmartphone size="20" />,
      disabled: false
    },
    {
      value: 'alipay',
      label: '支付宝',
      description: '使用支付宝扫码支付',
      icon: <FiDollarSign size="20" />,
      disabled: false
    },
    {
      value: 'card',
      label: '银行卡支付',
      description: '使用银行卡在线支付',
      icon: <FiCreditCard size="20" />,
      disabled: false
    }
  ];

  return (
    <Box w="full">
      <Text fontSize="sm" color="gray.600" fontWeight="medium" mb="4">
        选择支付方式
      </Text>
      
      <RadioGroup 
        value={selectedMethod} 
        onChange={(value) => onMethodChange(value as typeof selectedMethod)}
      >
        <VStack align="start" gap="3">
          {paymentMethods.map((method) => (
            <Box 
              key={method.value}
              w="full"
              p="3"
              border="1px solid"
              borderColor={selectedMethod === method.value ? "blue.300" : "gray.200"}
              rounded="md"
              bg={selectedMethod === method.value ? "blue.50" : "white"}
              cursor={method.disabled ? "not-allowed" : "pointer"}
              opacity={method.disabled ? 0.5 : 1}
              onClick={() => !method.disabled && onMethodChange(method.value)}
            >
              <HStack gap="3" w="full">
                <Radio 
                  value={method.value} 
                  isDisabled={method.disabled}
                  colorPalette="blue"
                />
                <Box color={selectedMethod === method.value ? "blue.600" : "gray.600"}>
                  {method.icon}
                </Box>
                <VStack align="start" gap="0" flex="1">
                  <Text 
                    fontWeight="medium" 
                    fontSize="sm"
                    color={selectedMethod === method.value ? "blue.800" : "gray.800"}
                  >
                    {method.label}
                  </Text>
                  <Text 
                    fontSize="xs" 
                    color={selectedMethod === method.value ? "blue.600" : "gray.500"}
                  >
                    {method.description}
                  </Text>
                </VStack>
              </HStack>
            </Box>
          ))}
        </VStack>
      </RadioGroup>
    </Box>
  );
};

export { PaymentMethodSelector };