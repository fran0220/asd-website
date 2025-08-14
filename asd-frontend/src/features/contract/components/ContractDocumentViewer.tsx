/**
 * Contract Document Viewer Component
 * Contract preview and download functionality
 */

import React, { useState } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Button,
  Icon,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  ModalFooter,
  Badge,
  Alert,
  AlertIcon,
  Divider,
  useColorModeValue,
  useToast,
} from '@chakra-ui/react';
import { FiDownload, FiEye, FiFileText, FiPrinter } from 'react-icons/fi';
import type { Contract } from '../types';

interface ContractDocumentViewerProps {
  contract: Contract;
  isOpen: boolean;
  onClose: () => void;
  onSign?: () => void;
  showSignButton?: boolean;
}

export function ContractDocumentViewer({
  contract,
  isOpen,
  onClose,
  onSign,
  showSignButton = false,
}: ContractDocumentViewerProps) {
  const toast = useToast();
  const [isDownloading, setIsDownloading] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  const modalBg = useColorModeValue('white', 'gray.800');
  const contentBg = useColorModeValue('gray.50', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'DRAFT':
        return 'gray';
      case 'PENDING_SIGNATURES':
        return 'yellow';
      case 'EXECUTED':
        return 'green';
      case 'CANCELLED':
        return 'red';
      default:
        return 'gray';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'DRAFT':
        return '草稿';
      case 'PENDING_SIGNATURES':
        return '等待签署';
      case 'EXECUTED':
        return '已执行';
      case 'CANCELLED':
        return '已取消';
      default:
        return status;
    }
  };

  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      
      // Create a downloadable content
      const content = contract.contractContent || '合同内容不可用';
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `合同_${contract.id}_${new Date().toISOString().split('T')[0]}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      window.URL.revokeObjectURL(url);
      
      toast({
        title: '下载成功',
        description: '合同文档已下载到本地',
        status: 'success',
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: '下载失败',
        description: '无法下载合同文档',
        status: 'error',
        duration: 3000,
      });
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePrint = () => {
    try {
      setIsPrinting(true);
      
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        const content = contract.contractContent || '合同内容不可用';
        const printContent = `
          <html>
            <head>
              <title>合同文档 - ${contract.id}</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.6; }
                .header { text-align: center; margin-bottom: 30px; }
                .content { white-space: pre-wrap; }
                .footer { margin-top: 30px; text-align: center; font-size: 12px; color: #666; }
              </style>
            </head>
            <body>
              <div class="header">
                <h1>数字合同</h1>
                <p>合同编号: ${contract.id}</p>
                <p>状态: ${getStatusLabel(contract.status)}</p>
                <p>生成时间: ${new Date(contract.createdAt).toLocaleString('zh-CN')}</p>
              </div>
              <div class="content">${content}</div>
              <div class="footer">
                <p>此文档由数字合同系统生成 - ${new Date().toLocaleString('zh-CN')}</p>
              </div>
            </body>
          </html>
        `;
        
        printWindow.document.write(printContent);
        printWindow.document.close();
        printWindow.print();
      }
    } catch (error) {
      toast({
        title: '打印失败',
        description: '无法打印合同文档',
        status: 'error',
        duration: 3000,
      });
    } finally {
      setIsPrinting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="6xl" scrollBehavior="inside">
      <ModalOverlay />
      <ModalContent bg={modalBg} maxHeight="90vh">
        <ModalHeader>
          <VStack align="start" spacing={2}>
            <HStack>
              <Icon as={FiFileText} />
              <Text>合同文档预览</Text>
            </HStack>
            <HStack spacing={3}>
              <Badge colorScheme={getStatusColor(contract.status)} variant="subtle">
                {getStatusLabel(contract.status)}
              </Badge>
              <Text fontSize="sm" color="gray.500">
                ID: {contract.id}
              </Text>
              {contract.totalAmount && (
                <Text fontSize="sm" color="gray.500">
                  金额: ¥{contract.totalAmount.toLocaleString()}
                </Text>
              )}
            </HStack>
          </VStack>
        </ModalHeader>
        
        <ModalCloseButton />
        
        <ModalBody>
          <VStack spacing={4} align="stretch">
            {/* Contract metadata */}
            <Box p={4} bg={contentBg} borderRadius="md">
              <VStack align="stretch" spacing={2}>
                <Text fontSize="sm" fontWeight="semibold">合同信息</Text>
                <VStack align="stretch" spacing={1} fontSize="xs">
                  <HStack justify="space-between">
                    <Text color="gray.600">创建时间：</Text>
                    <Text>{new Date(contract.createdAt).toLocaleString('zh-CN')}</Text>
                  </HStack>
                  <HStack justify="space-between">
                    <Text color="gray.600">最后更新：</Text>
                    <Text>{new Date(contract.updatedAt).toLocaleString('zh-CN')}</Text>
                  </HStack>
                  {contract.signedAt && (
                    <HStack justify="space-between">
                      <Text color="gray.600">签署时间：</Text>
                      <Text>{new Date(contract.signedAt).toLocaleString('zh-CN')}</Text>
                    </HStack>
                  )}
                </VStack>
              </VStack>
            </Box>

            {/* Signature status */}
            {contract.status === 'PENDING_SIGNATURES' && (
              <Alert status="warning">
                <AlertIcon />
                <VStack align="start" spacing={1}>
                  <Text fontSize="sm" fontWeight="semibold">签署状态</Text>
                  <Text fontSize="xs">
                    客户: {contract.signatureStatus.clientSigned ? '已签署' : '待签署'} | 
                    专业人员: {contract.signatureStatus.professionalSigned ? '已签署' : '待签署'}
                  </Text>
                </VStack>
              </Alert>
            )}

            {contract.status === 'EXECUTED' && (
              <Alert status="success">
                <AlertIcon />
                <Text fontSize="sm">合同已完成签署，正式生效</Text>
              </Alert>
            )}

            <Divider />

            {/* Contract content */}
            <Box>
              <Text fontSize="md" fontWeight="semibold" mb={4}>合同内容</Text>
              <Box
                p={6}
                bg={contentBg}
                border="1px"
                borderColor={borderColor}
                borderRadius="md"
                fontSize="sm"
                lineHeight="1.8"
                whiteSpace="pre-wrap"
                fontFamily="monospace"
                maxHeight="500px"
                overflowY="auto"
              >
                {contract.contractContent || '合同内容正在加载...'}
              </Box>
            </Box>
          </VStack>
        </ModalBody>

        <ModalFooter>
          <HStack spacing={3}>
            <Button
              leftIcon={<Icon as={FiDownload} />}
              variant="outline"
              size="sm"
              onClick={handleDownload}
              isLoading={isDownloading}
              loadingText="下载中..."
            >
              下载
            </Button>
            
            <Button
              leftIcon={<Icon as={FiPrinter} />}
              variant="outline"
              size="sm"
              onClick={handlePrint}
              isLoading={isPrinting}
              loadingText="准备中..."
            >
              打印
            </Button>

            {showSignButton && contract.status === 'PENDING_SIGNATURES' && onSign && (
              <Button
                leftIcon={<Icon as={FiEye} />}
                colorScheme="blue"
                size="sm"
                onClick={onSign}
              >
                签署合同
              </Button>
            )}

            <Button variant="ghost" size="sm" onClick={onClose}>
              关闭
            </Button>
          </HStack>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}