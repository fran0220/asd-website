import {
  chakra,
  VStack,
  HStack,
  Text,
  Box,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Badge,
  useToast
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useState, useCallback } from "react";
import { FiClock, FiFileText } from "react-icons/fi";
import type { PendingOrder, PaymentRecord, PaymentRequest } from "../types";
import { PendingOrdersList } from "./PendingOrdersList";
import { PaymentHistoryList } from "./PaymentHistoryList";
import { PaymentConfirmModal } from "./PaymentConfirmModal";
import { useGetPendingOrders, useGetPaymentHistory, useExportFinancialData } from "../api";
import { useFinancialActions, usePaymentModal } from "../store/workspaceStore";

interface ParentPaymentViewProps extends HTMLChakraProps<"div"> {
  organizationId: string;
  currentUserId: string;
}

const ParentPaymentView: FC<ParentPaymentViewProps> = (props) => {
  const { organizationId, currentUserId, ...rest } = props;
  const toast = useToast();

  // API hooks
  const { 
    data: pendingOrders = [], 
    isLoading: isOrdersLoading, 
    error: ordersError,
    refetch: refetchOrders 
  } = useGetPendingOrders(organizationId, currentUserId);
  
  const { 
    data: paymentHistory = [], 
    isLoading: isPaymentsLoading, 
    error: paymentsError,
    refetch: refetchPayments 
  } = useGetPaymentHistory(organizationId, currentUserId);
  
  const exportData = useExportFinancialData();

  // Store hooks
  const { setPaymentModalOpen } = useFinancialActions();
  const { isOpen: isPaymentModalOpen, orderId: paymentOrderId } = usePaymentModal();
  
  // Find selected order from the modal state
  const selectedOrder = pendingOrders.find(order => order.id === paymentOrderId) || null;

  // Handlers
  const handlePayment = useCallback((orderId: string) => {
    setPaymentModalOpen(orderId);
  }, [setPaymentModalOpen]);

  const handleViewOrderDetails = useCallback((orderId: string) => {
    toast({
      title: "查看详情",
      description: `订单 ${orderId} 详情功能开发中`,
      status: "info",
      duration: 3000,
      isClosable: true,
    });
  }, [toast]);

  const handleViewPaymentDetails = useCallback((paymentId: string) => {
    toast({
      title: "查看详情", 
      description: `支付 ${paymentId} 详情功能开发中`,
      status: "info",
      duration: 3000,
      isClosable: true,
    });
  }, [toast]);

  const handleRefreshOrders = useCallback(async () => {
    try {
      await refetchOrders();
      toast({ title: "刷新完成", description: "订单数据已更新", status: "success", duration: 2000, isClosable: true });
    } catch (error) {
      toast({ title: "刷新失败", description: "无法刷新订单数据，请稍后重试", status: "error", duration: 3000, isClosable: true });
    }
  }, [refetchOrders, toast]);

  const handleRefreshPayments = useCallback(async () => {
    try {
      await refetchPayments();
      toast({ title: "刷新完成", description: "支付记录已更新", status: "success", duration: 2000, isClosable: true });
    } catch (error) {
      toast({ title: "刷新失败", description: "无法刷新支付记录，请稍后重试", status: "error", duration: 3000, isClosable: true });
    }
  }, [refetchPayments, toast]);

  const handleExportPayments = useCallback(async () => {
    try {
      await exportData.mutateAsync({ organizationId, type: 'payments', filters: { parentId: currentUserId } });
      toast({ title: "导出成功", description: "支付记录已导出并开始下载", status: "success", duration: 3000, isClosable: true });
    } catch (error) {
      toast({ title: "导出失败", description: "无法导出支付记录，请稍后重试", status: "error", duration: 3000, isClosable: true });
    }
  }, [exportData, organizationId, currentUserId, toast]);

  return (
    <chakra.div {...rest}>
      <VStack align="start" gap="6" w="full">
        {/* Payment Management Tabs */}
        <Tabs variant="enclosed" size="md" w="full">
          <TabList>
            <Tab>
              <HStack gap="2">
                <FiClock size="16" />
                <Text>待支付订单</Text>
                <Badge variant="subtle" size="xs" colorPalette="orange">
                  {pendingOrders.length}
                </Badge>
              </HStack>
            </Tab>
            
            <Tab>
              <HStack gap="2">
                <FiFileText size="16" />
                <Text>支付记录</Text>
                <Badge variant="subtle" size="xs" colorPalette="blue">
                  {paymentHistory.length}
                </Badge>
              </HStack>
            </Tab>
          </TabList>

          <TabPanels>
            {/* Pending Orders Tab */}
            <TabPanel p="0" pt="6">
              <PendingOrdersList
                orders={pendingOrders}
                userRole="parent"
                currentUserId={currentUserId}
                isLoading={isOrdersLoading}
                error={ordersError}
                onPayment={handlePayment}
                onViewDetails={handleViewOrderDetails}
                onRefresh={handleRefreshOrders}
              />
            </TabPanel>

            {/* Payment History Tab */}
            <TabPanel p="0" pt="6">
              <PaymentHistoryList
                payments={paymentHistory}
                userRole="parent"
                currentUserId={currentUserId}
                isLoading={isPaymentsLoading}
                error={paymentsError}
                onRefresh={handleRefreshPayments}
                onExportPayments={handleExportPayments}
                onViewPaymentDetails={handleViewPaymentDetails}
              />
            </TabPanel>
          </TabPanels>
        </Tabs>

        {/* Payment Confirmation Modal */}
        <PaymentConfirmModal
          isOpen={isPaymentModalOpen}
          onClose={() => setPaymentModalOpen(null)}
          order={selectedOrder}
        />
      </VStack>
    </chakra.div>
  );
};

export { ParentPaymentView };