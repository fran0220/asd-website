/**
 * Assessment Template Selector Component
 * Component for selecting assessment templates
 */

import React from 'react';
import {
  Box,
  SimpleGrid,
  Card,
  CardBody,
  Heading,
  Text,
  Badge,
  Button,
  VStack,
  HStack,
  Icon,
  useColorModeValue,
} from '@chakra-ui/react';
import { CheckCircleIcon, InfoIcon } from '@chakra-ui/icons';
import type { AssessmentTemplate } from '../../api/assessment-hooks';

interface AssessmentTemplateSelectorProps {
  templates: AssessmentTemplate[];
  selectedTemplate?: AssessmentTemplate | null;
  onSelect: (template: AssessmentTemplate) => void;
}

export const AssessmentTemplateSelector: React.FC<AssessmentTemplateSelectorProps> = ({
  templates,
  selectedTemplate,
  onSelect,
}) => {
  const cardBg = useColorModeValue('white', 'gray.800');
  const selectedBg = useColorModeValue('blue.50', 'blue.900');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const selectedBorderColor = useColorModeValue('blue.200', 'blue.400');

  const getTemplateDescription = (templateName: string): string => {
    switch (templateName) {
      case 'ADOS-2':
        return '自闭症诊断观察量表（第二版），用于综合评估自闭症谱系障碍的黄金标准工具';
      case 'SRS-2':
        return '社会反应量表（第二版），评估社交沟通能力和重复行为的标准化工具';
      case 'M-CHAT-R':
        return '幼儿自闭症修正检查清单，用于18-24个月幼儿的早期筛查工具';
      case 'CARS-2':
        return '儿童自闭症评定量表（第二版），评估自闭症严重程度的标准工具';
      case 'GARS-3':
        return '吉利安自闭症评定量表（第三版），评估自闭症行为特征的标准工具';
      default:
        return '专业评估模板，帮助进行标准化评估';
    }
  };

  const getTemplateBadgeColor = (templateName: string): string => {
    switch (templateName) {
      case 'ADOS-2':
        return 'purple';
      case 'SRS-2':
        return 'green';
      case 'M-CHAT-R':
        return 'orange';
      case 'CARS-2':
        return 'blue';
      case 'GARS-3':
        return 'teal';
      default:
        return 'gray';
    }
  };

  const getQuestionCount = (template: AssessmentTemplate): number => {
    return template.templateStructure?.sections?.reduce(
      (total, section) => total + (section.questions?.length || 0),
      0
    ) || 0;
  };

  const getSectionCount = (template: AssessmentTemplate): number => {
    return template.templateStructure?.sections?.length || 0;
  };

  if (templates.length === 0) {
    return (
      <Card>
        <CardBody>
          <VStack spacing={3}>
            <Icon as={InfoIcon} color="gray.400" boxSize={8} />
            <Text color="gray.500" textAlign="center">
              当前评估类型暂无可用模板
            </Text>
          </VStack>
        </CardBody>
      </Card>
    );
  }

  return (
    <Box>
      <Text fontSize="sm" color="gray.600" mb={4}>
        选择一个标准化评估模板来指导评估过程（可选）
      </Text>
      
      <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={4}>
        {templates.map((template) => {
          const isSelected = selectedTemplate?.id === template.id;
          const questionCount = getQuestionCount(template);
          const sectionCount = getSectionCount(template);

          return (
            <Card
              key={template.id}
              bg={isSelected ? selectedBg : cardBg}
              borderColor={isSelected ? selectedBorderColor : borderColor}
              borderWidth={isSelected ? 2 : 1}
              cursor="pointer"
              transition="all 0.2s"
              _hover={{
                borderColor: selectedBorderColor,
                transform: 'translateY(-2px)',
                shadow: 'md',
              }}
              onClick={() => onSelect(template)}
            >
              <CardBody>
                <VStack spacing={3} align="stretch">
                  <HStack justify="space-between" align="flex-start">
                    <VStack spacing={1} align="flex-start" flex={1}>
                      <HStack>
                        <Heading size="sm">{template.templateName}</Heading>
                        <Badge 
                          colorScheme={getTemplateBadgeColor(template.templateName)}
                          variant="subtle"
                        >
                          v{template.templateVersion}
                        </Badge>
                      </HStack>
                      <Text fontSize="xs" color="gray.500">
                        {template.assessmentType === 'INITIAL' && '初始评估'}
                        {template.assessmentType === 'PROGRESS' && '进度评估'}
                        {template.assessmentType === 'COMPREHENSIVE' && '综合评估'}
                      </Text>
                    </VStack>
                    {isSelected && (
                      <Icon as={CheckCircleIcon} color="blue.500" boxSize={5} />
                    )}
                  </HStack>

                  <Text fontSize="sm" color="gray.600" noOfLines={3}>
                    {getTemplateDescription(template.templateName)}
                  </Text>

                  <HStack fontSize="xs" color="gray.500">
                    <Text>{sectionCount} 个维度</Text>
                    <Text>•</Text>
                    <Text>{questionCount} 个评估项</Text>
                  </HStack>

                  <Button
                    size="sm"
                    variant={isSelected ? 'solid' : 'outline'}
                    colorScheme="blue"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelect(template);
                    }}
                  >
                    {isSelected ? '已选择' : '选择模板'}
                  </Button>
                </VStack>
              </CardBody>
            </Card>
          );
        })}
      </SimpleGrid>

      {selectedTemplate && (
        <Card mt={4} bg={selectedBg} borderColor={selectedBorderColor}>
          <CardBody>
            <VStack spacing={3} align="stretch">
              <HStack>
                <Icon as={CheckCircleIcon} color="blue.500" />
                <Heading size="sm">已选择: {selectedTemplate.templateName}</Heading>
              </HStack>
              
              <Text fontSize="sm" color="gray.600">
                {getTemplateDescription(selectedTemplate.templateName)}
              </Text>

              <Box>
                <Text fontSize="sm" fontWeight="medium" mb={2}>
                  评估维度:
                </Text>
                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={2}>
                  {selectedTemplate.templateStructure?.sections?.map((section, index) => (
                    <HStack key={section.id} fontSize="sm" color="gray.600">
                      <Badge size="sm" colorScheme="blue" variant="outline">
                        {index + 1}
                      </Badge>
                      <Text>{section.title}</Text>
                      <Text color="gray.400">({section.questions?.length || 0}项)</Text>
                    </HStack>
                  ))}
                </SimpleGrid>
              </Box>
            </VStack>
          </CardBody>
        </Card>
      )}
    </Box>
  );
};