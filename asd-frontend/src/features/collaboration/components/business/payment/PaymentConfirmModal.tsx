import {
  chakra,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  VStack,
  HStack,
  Text,
  Button,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  useToast
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useState, useCallback, useEffect } from "react";
import { FiCreditCard } from "react-icons/fi";
import type { PendingOrder, PaymentRequest } from "../types";
import { useProcessPayment } from "../api";
import { useFinancialActions, useProcessingPayments } from "../store/workspaceStore";
import { PaymentMethodSelector } from "./PaymentMethodSelector";
import { OrderInfoDisplay } from "./OrderInfoDisplay";
import { 
  validatePaymentData, 
  financialRateLimiter,
  formatCurrency 
} from "../utils/financialValidation";
import { useAuth } from "@/hooks/useAuth";

interface PaymentConfirmModalProps extends HTMLChakraProps<"div"> {
  isOpen: boolean;
  onClose: () => void;
  order: PendingOrder | null;
}

const PaymentConfirmModal: FC<PaymentConfirmModalProps> = (props) => {
  const { 
    isOpen, 
    onClose, 
    order,
    ...rest 
  } = props;

  const toast = useToast();
  const { user } = useAuth();
  const [paymentMethod, setPaymentMethod] = useState<'wechat' | 'alipay' | 'card'>('wechat');
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  
  // Store hooks
  const { addProcessingPayment, removeProcessingPayment, setPaymentModalOpen } = useFinancialActions();
  const processingPayments = useProcessingPayments();
  
  // API hooks
  const processPayment = useProcessPayment();
  
  const isProcessing = order ? processingPayments.has(order.id) : false;

  const handleConfirm = useCallback(async () => {
    if (!order || isProcessing || !user) return;

    // Clear previous validation errors
    setValidationErrors([]);

    // Rate limiting check
    const userId = user.id;
    if (financialRateLimiter.isRateLimited(userId)) {
      const remainingAttempts = financialRateLimiter.getRemainingAttempts(userId);
      toast({
        title: "操作过于频繁",
        description: `请稍后再试，剩余尝试次数: ${remainingAttempts}`,
        status: "warning",
        duration: 5000,
        isClosable: true,
      });
      return;
    }

    const paymentData: PaymentRequest = {
      orderId: order.id,
      paymentMethod,
      amount: order.amount,
      organizationId: order.organizationId,
    };

    // Validate payment data
    const validation = validatePaymentData(paymentData);
    if (!validation.isValid) {
      setValidationErrors(validation.errors);
      toast({
        title: "输入验证失败",
        description: validation.errors.join(', '),
        status: "error",
        duration: 5000,
        isClosable: true,
      });
      return;
    }

    // Check if order is overdue
    if (new Date() > order.paymentDue) {
      toast({
        title: "订单已过期",
        description: "该订单已超过支付期限，无法完成支付",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
      return;
    }

    // Add to processing set for optimistic update
    addProcessingPayment(order.id);
    
    try {
      await processPayment.mutateAsync(paymentData);
      
      // Success feedback
      toast({
        title: "支付成功",
        description: `订单 ${order.course.title} 支付完成`,
        status: "success",
        duration: 5000,
        isClosable: true,
      });
      
      // Close modal
      setPaymentModalOpen(null);
      onClose();
      
    } catch (error) {
      // Error feedback
      toast({
        title: "支付失败",
        description: error instanceof Error ? error.message : "支付处理时发生未知错误",
        status: "error",
        duration: 8000,
        isClosable: true,
      });
    } finally {
      // Remove from processing set
      removeProcessingPayment(order.id);
    }
  }, [order, paymentMethod, isProcessing, user, addProcessingPayment, removeProcessingPayment, processPayment, toast, setPaymentModalOpen, onClose]);

  const handleClose = useCallback(() => {
    if (!isProcessing) {
      setPaymentMethod('wechat');
      setPaymentModalOpen(null);
      onClose();
    }
  }, [isProcessing, setPaymentModalOpen, onClose]);
  
  // Reset payment method when modal opens
  useEffect(() => {
    if (isOpen && order) {
      setPaymentMethod('wechat');
    }
  }, [isOpen, order]);

  if (!order) return null;

  const isOverdue = new Date() > order.paymentDue;

  return (
    <chakra.div {...rest}>
      <Modal 
        isOpen={isOpen} 
        onClose={handleClose} 
        size="md"
        closeOnOverlayClick={!isProcessing}
        closeOnEsc={!isProcessing}
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>
            <HStack gap="2">
              <FiCreditCard size="20" />
              <Text>支付确认</Text>
            </HStack>
          </ModalHeader>
          {!isProcessing && <ModalCloseButton />}

          <ModalBody>
            <VStack align="start" gap="6">
              {/* Validation Errors */}
              {validationErrors.length > 0 && (
                <Alert status="error" variant="subtle" rounded="md">
                  <AlertIcon />
                  <VStack align="start" gap="1">
                    <AlertTitle fontSize="sm">验证失败</AlertTitle>
                    <AlertDescription fontSize="xs">
                      {validationErrors.map((error, index) => (
                        <Text key={index}>• {error}</Text>
                      ))}
                    </AlertDescription>
                  </VStack>
                </Alert>
              )}

              {/* Order Information and Amount */}
              <OrderInfoDisplay order={order} />

              {/* Payment Method Selection */}
              <PaymentMethodSelector 
                selectedMethod={paymentMethod}
                onMethodChange={setPaymentMethod}
              />

              {/* Warning for overdue orders */}
              {isOverdue && (
                <Alert status="warning" variant="subtle" rounded="md">
                  <AlertIcon />
                  <VStack align="start" gap="1">
                    <AlertTitle fontSize="sm">订单已逾期</AlertTitle>
                    <AlertDescription fontSize="xs">
                      此订单已超过支付期限，请联系讲师确认是否仍可支付。
                    </AlertDescription>
                  </VStack>
                </Alert>
              )}

              {/* Payment security notice */}
              <Alert status="info" variant="subtle" rounded="md">
                <AlertIcon />
                <VStack align="start" gap="1">
                  <AlertTitle fontSize="sm">支付安全提示</AlertTitle>
                  <AlertDescription fontSize="xs">
                    支付完成后，您将可以开始与讲师的课程学习。支付信息将通过安全通道传输。
                  </AlertDescription>
                </VStack>
              </Alert>
            </VStack>
          </ModalBody>

          <ModalFooter>
            <HStack gap="3">
              <Button 
                variant="ghost" 
                onClick={handleClose}
                isDisabled={isProcessing}
              >
                取消
              </Button>
              <Button 
                colorPalette="blue" 
                isLoading={isProcessing}
                loadingText="处理中..."
                onClick={handleConfirm}
                leftIcon={!isProcessing ? <FiCreditCard /> : undefined}
              >
                {isOverdue ? '仍要支付' : '确认支付'}
              </Button>
            </HStack>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </chakra.div>
  );
};

export { PaymentConfirmModal };