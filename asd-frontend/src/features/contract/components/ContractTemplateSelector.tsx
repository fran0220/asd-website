/**
 * Contract Template Selector Component
 * Template selection and customization interface
 */

import React from 'react';
import {
  SimpleGrid,
  Box,
  Text,
  Button,
  Badge,
  VStack,
  HStack,
  Icon,
  useColorModeValue,
} from '@chakra-ui/react';
import { FiFileText, FiCheck } from 'react-icons/fi';
import type { ContractTemplate } from '../types';

interface ContractTemplateSelectorProps {
  templates: ContractTemplate[];
  selectedTemplate?: ContractTemplate | null;
  onSelect: (template: ContractTemplate) => void;
}

export function ContractTemplateSelector({
  templates,
  selectedTemplate,
  onSelect,
}: ContractTemplateSelectorProps) {
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const selectedBorderColor = useColorModeValue('blue.500', 'blue.300');

  if (templates.length === 0) {
    return (
      <Box p={6} textAlign="center">
        <Text color="gray.500">暂无可用的合同模板</Text>
      </Box>
    );
  }

  const getServiceTypeLabel = (serviceType: string) => {
    const labels: Record<string, string> = {
      'CONSULTATION': '咨询服务',
      'PROJECT': '项目服务',
      'ASSESSMENT': '评估服务',
    };
    return labels[serviceType] || serviceType;
  };

  const getServiceTypeColor = (serviceType: string) => {
    const colors: Record<string, string> = {
      'CONSULTATION': 'green',
      'PROJECT': 'blue',
      'ASSESSMENT': 'purple',
    };
    return colors[serviceType] || 'gray';
  };

  const getTemplateDisplayName = (templateName: string) => {
    const names: Record<string, string> = {
      'STANDARD_INTERVENTION': '标准干预服务合同',
      'SPECIALIZED_ASSESSMENT': '专业评估服务合同',
      'CONSULTATION_AGREEMENT': '咨询服务协议',
    };
    return names[templateName] || templateName;
  };

  return (
    <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={4}>
      {templates.map((template) => {
        const isSelected = selectedTemplate?.id === template.id;
        
        return (
          <Box
            key={template.id}
            p={4}
            bg={cardBg}
            border="2px"
            borderColor={isSelected ? selectedBorderColor : borderColor}
            borderRadius="lg"
            cursor="pointer"
            transition="all 0.2s"
            _hover={{
              borderColor: selectedBorderColor,
              transform: 'translateY(-2px)',
              shadow: 'md',
            }}
            onClick={() => onSelect(template)}
            position="relative"
          >
            {isSelected && (
              <Box
                position="absolute"
                top={2}
                right={2}
                bg="blue.500"
                color="white"
                borderRadius="full"
                p={1}
              >
                <Icon as={FiCheck} boxSize={3} />
              </Box>
            )}

            <VStack align="start" spacing={3}>
              <HStack>
                <Icon as={FiFileText} color="gray.500" />
                <Badge
                  colorScheme={getServiceTypeColor(template.serviceType)}
                  variant="subtle"
                >
                  {getServiceTypeLabel(template.serviceType)}
                </Badge>
              </HStack>

              <Text fontWeight="semibold" fontSize="md">
                {getTemplateDisplayName(template.templateName)}
              </Text>

              <Text fontSize="sm" color="gray.600" noOfLines={3}>
                {template.templateContent.slice(0, 150)}...
              </Text>

              <Button
                size="sm"
                colorScheme={isSelected ? 'blue' : 'gray'}
                variant={isSelected ? 'solid' : 'outline'}
                w="full"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(template);
                }}
              >
                {isSelected ? '已选择' : '选择模板'}
              </Button>
            </VStack>
          </Box>
        );
      })}
    </SimpleGrid>
  );
}