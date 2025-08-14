/**
 * Contract Status Tracker Component
 * Contract lifecycle monitoring dashboard
 */

import React from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Progress,
  Badge,
  Icon,
  Step,
  StepDescription,
  StepIcon,
  StepIndicator,
  StepNumber,
  StepSeparator,
  StepStatus,
  StepTitle,
  Stepper,
  useSteps,
  Alert,
  AlertIcon,
  Button,
  useColorModeValue,
} from '@chakra-ui/react';
import { FiFileText, FiPenTool, FiCheck, FiClock, FiX } from 'react-icons/fi';
import type { Contract, ContractStatus, SignatureStatus } from '../types';

interface ContractStatusTrackerProps {
  contract: Contract;
  onViewContract?: () => void;
  onSignContract?: () => void;
  showActions?: boolean;
}

export function ContractStatusTracker({
  contract,
  onViewContract,
  onSignContract,
  showActions = true,
}: ContractStatusTrackerProps) {
  const steps = [
    { title: '合同创建', description: '合同已生成' },
    { title: '等待签署', description: '各方签署中' },
    { title: '合同执行', description: '合同已生效' },
  ];

  const getActiveStep = (status: ContractStatus) => {
    switch (status) {
      case 'DRAFT':
        return 0;
      case 'PENDING_SIGNATURES':
        return 1;
      case 'EXECUTED':
        return 2;
      case 'CANCELLED':
        return 0;
      default:
        return 0;
    }
  };

  const { activeStep } = useSteps({
    index: getActiveStep(contract.status),
    count: steps.length,
  });

  const getStatusColor = (status: ContractStatus) => {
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

  const getStatusLabel = (status: ContractStatus) => {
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

  const getStatusIcon = (status: ContractStatus) => {
    switch (status) {
      case 'DRAFT':
        return FiFileText;
      case 'PENDING_SIGNATURES':
        return FiClock;
      case 'EXECUTED':
        return FiCheck;
      case 'CANCELLED':
        return FiX;
      default:
        return FiFileText;
    }
  };

  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  return (
    <Box p={6} bg={cardBg} border="1px" borderColor={borderColor} borderRadius="lg">
      <VStack spacing={6} align="stretch">
        {/* Header */}
        <HStack justify="space-between" align="start">
          <VStack align="start" spacing={2}>
            <HStack>
              <Icon as={getStatusIcon(contract.status)} color={`${getStatusColor(contract.status)}.500`} />
              <Text fontSize="lg" fontWeight="semibold">
                合同状态追踪
              </Text>
            </HStack>
            <HStack>
              <Badge colorScheme={getStatusColor(contract.status)} variant="subtle">
                {getStatusLabel(contract.status)}
              </Badge>
              <Text fontSize="sm" color="gray.500">
                合同 ID: {contract.id}
              </Text>
            </HStack>
          </VStack>

          {showActions && (
            <VStack spacing={2}>
              <Button size="sm" variant="outline" onClick={onViewContract}>
                查看合同
              </Button>
              {contract.status === 'PENDING_SIGNATURES' && onSignContract && (
                <Button size="sm" colorScheme="blue" onClick={onSignContract}>
                  签署合同
                </Button>
              )}
            </VStack>
          )}
        </HStack>

        {/* Progress Stepper */}
        {contract.status !== 'CANCELLED' && (
          <Box>
            <Stepper index={activeStep} orientation="horizontal" size="lg">
              {steps.map((step, index) => (
                <Step key={index}>
                  <StepIndicator>
                    <StepStatus
                      complete={<StepIcon />}
                      incomplete={<StepNumber />}
                      active={<StepNumber />}
                    />
                  </StepIndicator>

                  <Box flexShrink="0">
                    <StepTitle>{step.title}</StepTitle>
                    <StepDescription>{step.description}</StepDescription>
                  </Box>

                  <StepSeparator />
                </Step>
              ))}
            </Stepper>
          </Box>
        )}

        {/* Signature Status */}
        {contract.status === 'PENDING_SIGNATURES' && (
          <SignatureStatusSection signatureStatus={contract.signatureStatus} />
        )}

        {/* Contract Details */}
        <VStack align="stretch" spacing={3}>
          <Text fontSize="md" fontWeight="semibold">合同信息</Text>
          
          <VStack align="stretch" spacing={2} fontSize="sm">
            <HStack justify="space-between">
              <Text color="gray.600">创建时间：</Text>
              <Text>{new Date(contract.createdAt).toLocaleString('zh-CN')}</Text>
            </HStack>
            
            {contract.totalAmount && (
              <HStack justify="space-between">
                <Text color="gray.600">合同金额：</Text>
                <Text fontWeight="semibold">¥{contract.totalAmount.toLocaleString()}</Text>
              </HStack>
            )}
            
            {contract.signedAt && (
              <HStack justify="space-between">
                <Text color="gray.600">签署时间：</Text>
                <Text>{new Date(contract.signedAt).toLocaleString('zh-CN')}</Text>
              </HStack>
            )}
            
            <HStack justify="space-between">
              <Text color="gray.600">最后更新：</Text>
              <Text>{new Date(contract.updatedAt).toLocaleString('zh-CN')}</Text>
            </HStack>
          </VStack>
        </VStack>

        {/* Status-specific alerts */}
        {contract.status === 'CANCELLED' && (
          <Alert status="error">
            <AlertIcon />
            <Text>此合同已被取消</Text>
          </Alert>
        )}

        {contract.status === 'EXECUTED' && (
          <Alert status="success">
            <AlertIcon />
            <Text>合同已完成签署，正式生效</Text>
          </Alert>
        )}
      </VStack>
    </Box>
  );
}

function SignatureStatusSection({ signatureStatus }: { signatureStatus: SignatureStatus }) {
  return (
    <VStack align="stretch" spacing={3}>
      <Text fontSize="md" fontWeight="semibold">签署进度</Text>
      
      <Box>
        <HStack justify="space-between" mb={2}>
          <Text fontSize="sm">总体进度</Text>
          <Text fontSize="sm" fontWeight="semibold">
            {signatureStatus.signingProgress}%
          </Text>
        </HStack>
        <Progress 
          value={signatureStatus.signingProgress} 
          colorScheme="blue" 
          size="sm" 
          borderRadius="full" 
        />
      </Box>

      <VStack align="stretch" spacing={2}>
        <HStack justify="space-between">
          <HStack>
            <Icon as={FiPenTool} boxSize={4} />
            <Text fontSize="sm">客户签署</Text>
          </HStack>
          <Badge 
            colorScheme={signatureStatus.clientSigned ? 'green' : 'gray'} 
            variant="subtle"
          >
            {signatureStatus.clientSigned ? '已签署' : '待签署'}
          </Badge>
        </HStack>

        <HStack justify="space-between">
          <HStack>
            <Icon as={FiPenTool} boxSize={4} />
            <Text fontSize="sm">专业人员签署</Text>
          </HStack>
          <Badge 
            colorScheme={signatureStatus.professionalSigned ? 'green' : 'gray'} 
            variant="subtle"
          >
            {signatureStatus.professionalSigned ? '已签署' : '待签署'}
          </Badge>
        </HStack>
      </VStack>

      {signatureStatus.allPartiesSigned && (
        <Alert status="success">
          <AlertIcon />
          <Text fontSize="sm">所有参与方均已签署，合同即将生效</Text>
        </Alert>
      )}
    </VStack>
  );
}