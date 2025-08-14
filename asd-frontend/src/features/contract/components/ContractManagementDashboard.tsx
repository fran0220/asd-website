/**
 * Contract Management Dashboard Component
 * Overall contract management interface
 */

import React, { useState } from 'react';
import {
  Box,
  VStack,
  Text,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  useToast,
  Spinner,
  Alert,
  AlertIcon,
} from '@chakra-ui/react';
import { ContractCreationForm } from './ContractCreationForm';
import { ContractDocumentViewer } from './ContractDocumentViewer';
import { ContractStatusTracker } from './ContractStatusTracker';
import { ElectronicSignaturePad } from './ElectronicSignaturePad';
import { ContractStatsCards } from './ContractStatsCards';
import { ContractTable } from './ContractTable';
import { useContractsByProject, useSignContract } from '../api/contract-hooks';
import type { Contract, SignatureData, SignerRole } from '../types';

interface ContractManagementDashboardProps {
  projectId: string;
  projectTitle?: string;
  userRole?: 'CLIENT' | 'PROFESSIONAL' | 'ADMIN';
}

export function ContractManagementDashboard({
  projectId,
  projectTitle,
  userRole = 'CLIENT',
}: ContractManagementDashboardProps) {
  const toast = useToast();
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [signingContract, setSigningContract] = useState<Contract | null>(null);

  const { 
    isOpen: isCreateOpen, 
    onOpen: onCreateOpen, 
    onClose: onCreateClose 
  } = useDisclosure();
  
  const { 
    isOpen: isViewOpen, 
    onOpen: onViewOpen, 
    onClose: onViewClose 
  } = useDisclosure();
  
  const { 
    isOpen: isSignOpen, 
    onOpen: onSignOpen, 
    onClose: onSignClose 
  } = useDisclosure();

  const { data: contracts, isLoading, error } = useContractsByProject(projectId);
  const signContractMutation = useSignContract();

  const handleViewContract = (contract: Contract) => {
    setSelectedContract(contract);
    onViewOpen();
  };

  const handleSignContract = (contract: Contract) => {
    setSigningContract(contract);
    onSignOpen();
  };

  const handleSignature = (signatureData: SignatureData) => {
    if (!signingContract) return;

    signContractMutation.mutate({
      contractId: signingContract.id,
      signatureData,
      signerRole: userRole as SignerRole,
    }, {
      onSuccess: () => {
        onSignClose();
        setSigningContract(null);
        toast({
          title: '合同签署成功',
          description: '您的签名已保存',
          status: 'success',
          duration: 5000,
        });
      },
      onError: (error: any) => {
        toast({
          title: '签署失败',
          description: error?.message || '请稍后重试',
          status: 'error',
          duration: 5000,
        });
      },
    });
  };

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" p={8}>
        <Spinner size="lg" />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert status="error">
        <AlertIcon />
        合同数据加载失败，请刷新页面重试
      </Alert>
    );
  }

  return (
    <VStack spacing={8} align="stretch" p={6}>
      <Box>
        <Text fontSize="2xl" fontWeight="bold" mb={2}>
          合同管理
        </Text>
        <Text color="gray.500" mb={8}>
          {projectTitle ? `项目: ${projectTitle}` : '管理您的数字合同'}
        </Text>

        <ContractStatsCards contracts={contracts} />
      </Box>

      <ContractTable
        contracts={contracts}
        onViewContract={handleViewContract}
        onSignContract={handleSignContract}
        onCreateContract={onCreateOpen}
      />

      {/* Create Contract Modal */}
      <Modal isOpen={isCreateOpen} onClose={onCreateClose} size="4xl">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>创建合同</ModalHeader>
          <ModalCloseButton />
          <ModalBody p={0}>
            <ContractCreationForm
              projectId={projectId}
              projectTitle={projectTitle}
              onSuccess={(contractId) => {
                onCreateClose();
                toast({
                  title: '合同创建成功',
                  description: '新合同已创建，您可以开始签署流程',
                  status: 'success',
                  duration: 5000,
                });
              }}
              onCancel={onCreateClose}
            />
          </ModalBody>
        </ModalContent>
      </Modal>

      {/* View Contract Modal */}
      {selectedContract && (
        <ContractDocumentViewer
          contract={selectedContract}
          isOpen={isViewOpen}
          onClose={() => {
            onViewClose();
            setSelectedContract(null);
          }}
          onSign={() => {
            onViewClose();
            handleSignContract(selectedContract);
          }}
          showSignButton={selectedContract.status === 'PENDING_SIGNATURES'}
        />
      )}

      {/* Sign Contract Modal */}
      {signingContract && (
        <Modal isOpen={isSignOpen} onClose={onSignClose} size="4xl">
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>签署合同</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              <VStack spacing={6} align="stretch">
                <ContractStatusTracker
                  contract={signingContract}
                  showActions={false}
                />
                
                <ElectronicSignaturePad
                  signerRole={userRole as SignerRole}
                  onSignature={handleSignature}
                  disabled={signContractMutation.isPending}
                />
              </VStack>
            </ModalBody>
          </ModalContent>
        </Modal>
      )}
    </VStack>
  );
}