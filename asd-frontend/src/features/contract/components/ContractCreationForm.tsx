/**
 * Contract Creation Form Component
 * Contract generation from project data with template selection
 */

import React, { useState } from 'react';
import {
  VStack,
  HStack,
  Box,
  Text,
  Button,
  FormControl,
  FormLabel,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  Textarea,
  useToast,
  Alert,
  AlertIcon,
  Divider,
} from '@chakra-ui/react';
import { ContractTemplateSelector } from './ContractTemplateSelector';
import { useContractTemplates, useCreateContract } from '../api/contract-hooks';
import type { 
  ContractTemplate, 
  ContractFormData, 
  PaymentSchedule, 
  CancellationPolicy, 
  ReschedulingPolicy 
} from '../types';

interface ContractCreationFormProps {
  projectId: string;
  projectTitle?: string;
  onSuccess?: (contractId: string) => void;
  onCancel?: () => void;
}

export function ContractCreationForm({
  projectId,
  projectTitle,
  onSuccess,
  onCancel,
}: ContractCreationFormProps) {
  const toast = useToast();
  const [selectedTemplate, setSelectedTemplate] = useState<ContractTemplate | null>(null);
  const [formData, setFormData] = useState<Partial<ContractFormData>>({
    projectId,
    totalAmount: 0,
    paymentSchedule: 'MONTHLY',
    cancellationPolicy: '48_HOURS',
    sessionRescheduling: '24_HOURS',
    specialClauses: [],
  });
  const [specialClause, setSpecialClause] = useState('');

  const { data: templates, isLoading: templatesLoading } = useContractTemplates('PROJECT');
  const createContractMutation = useCreateContract();

  const handleTemplateSelect = (template: ContractTemplate) => {
    setSelectedTemplate(template);
    setFormData(prev => ({
      ...prev,
      contractTemplate: template.templateName,
    }));
  };

  const handleFieldChange = (field: keyof ContractFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAddSpecialClause = () => {
    if (specialClause.trim()) {
      setFormData(prev => ({
        ...prev,
        specialClauses: [...(prev.specialClauses || []), specialClause.trim()],
      }));
      setSpecialClause('');
    }
  };

  const handleRemoveSpecialClause = (index: number) => {
    setFormData(prev => ({
      ...prev,
      specialClauses: prev.specialClauses?.filter((_, i) => i !== index) || [],
    }));
  };

  const handleSubmit = async () => {
    if (!selectedTemplate || !formData.contractTemplate) {
      toast({
        title: '请选择合同模板',
        status: 'warning',
        duration: 3000,
      });
      return;
    }

    if (!formData.totalAmount || formData.totalAmount <= 0) {
      toast({
        title: '请输入有效的合同金额',
        status: 'warning',
        duration: 3000,
      });
      return;
    }

    try {
      const contractData = {
        projectId,
        contractTemplate: formData.contractTemplate,
        totalAmount: formData.totalAmount,
        customTerms: {
          paymentSchedule: formData.paymentSchedule,
          cancellationPolicy: formData.cancellationPolicy,
          sessionRescheduling: formData.sessionRescheduling,
          specialClauses: formData.specialClauses,
        },
        paymentTerms: formData.paymentTerms,
      };

      const newContract = await createContractMutation.mutateAsync(contractData);
      
      toast({
        title: '合同创建成功',
        description: '合同已生成，可以开始签署流程',
        status: 'success',
        duration: 5000,
      });

      onSuccess?.(newContract.id);
    } catch (error) {
      toast({
        title: '创建合同失败',
        description: error instanceof Error ? error.message : '未知错误',
        status: 'error',
        duration: 5000,
      });
    }
  };

  if (templatesLoading) {
    return (
      <Box p={6}>
        <Text>加载合同模板中...</Text>
      </Box>
    );
  }

  return (
    <VStack spacing={6} align="stretch" p={6}>
      <Box>
        <Text fontSize="2xl" fontWeight="bold" mb={2}>
          创建数字合同
        </Text>
        {projectTitle && (
          <Text color="gray.600">
            项目: {projectTitle}
          </Text>
        )}
      </Box>

      {/* Template Selection */}
      <Box>
        <Text fontSize="lg" fontWeight="semibold" mb={4}>
          选择合同模板
        </Text>
        <ContractTemplateSelector
          templates={templates || []}
          selectedTemplate={selectedTemplate}
          onSelect={handleTemplateSelect}
        />
      </Box>

      {selectedTemplate && (
        <>
          <Divider />

          {/* Contract Details */}
          <VStack spacing={4} align="stretch">
            <Text fontSize="lg" fontWeight="semibold">
              合同详情
            </Text>

            <FormControl isRequired>
              <FormLabel>合同总金额 (¥)</FormLabel>
              <NumberInput
                value={formData.totalAmount}
                onChange={(_, value) => handleFieldChange('totalAmount', value)}
                min={0}
                precision={2}
              >
                <NumberInputField />
                <NumberInputStepper>
                  <NumberIncrementStepper />
                  <NumberDecrementStepper />
                </NumberInputStepper>
              </NumberInput>
            </FormControl>

            <FormControl>
              <FormLabel>付款条款</FormLabel>
              <Textarea
                value={formData.paymentTerms || ''}
                onChange={(e) => handleFieldChange('paymentTerms', e.target.value)}
                placeholder="输入具体的付款条款和说明..."
                rows={3}
              />
            </FormControl>

            <FormControl>
              <FormLabel>特殊条款</FormLabel>
              <HStack>
                <Textarea
                  value={specialClause}
                  onChange={(e) => setSpecialClause(e.target.value)}
                  placeholder="添加特殊条款..."
                  rows={2}
                />
                <Button onClick={handleAddSpecialClause} colorScheme="blue" size="sm">
                  添加
                </Button>
              </HStack>
              {formData.specialClauses && formData.specialClauses.length > 0 && (
                <VStack align="stretch" mt={2} spacing={1}>
                  {formData.specialClauses.map((clause, index) => (
                    <HStack key={index} justify="space-between">
                      <Text fontSize="sm">{index + 1}. {clause}</Text>
                      <Button
                        size="xs"
                        colorScheme="red"
                        variant="ghost"
                        onClick={() => handleRemoveSpecialClause(index)}
                      >
                        删除
                      </Button>
                    </HStack>
                  ))}
                </VStack>
              )}
            </FormControl>
          </VStack>

          <Divider />

          {/* Actions */}
          <HStack justify="flex-end" spacing={4}>
            <Button variant="outline" onClick={onCancel}>
              取消
            </Button>
            <Button
              colorScheme="blue"
              onClick={handleSubmit}
              isLoading={createContractMutation.isPending}
              loadingText="创建中..."
            >
              创建合同
            </Button>
          </HStack>

          {selectedTemplate.templateContent && (
            <>
              <Divider />
              <Box>
                <Text fontSize="md" fontWeight="semibold" mb={2}>
                  模板预览
                </Text>
                <Alert status="info" mb={2}>
                  <AlertIcon />
                  <Text fontSize="sm">
                    以下是合同模板的基础内容，创建后将根据项目信息和自定义条款生成最终合同。
                  </Text>
                </Alert>
                <Box
                  p={4}
                  border="1px"
                  borderColor="gray.200"
                  borderRadius="md"
                  bg="gray.50"
                  fontSize="sm"
                  whiteSpace="pre-wrap"
                  maxHeight="400px"
                  overflowY="auto"
                >
                  {selectedTemplate.templateContent}
                </Box>
              </Box>
            </>
          )}
        </>
      )}
    </VStack>
  );
}