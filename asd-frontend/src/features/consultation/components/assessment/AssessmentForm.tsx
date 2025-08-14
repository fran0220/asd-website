/**
 * Assessment Form Component
 * Main form for creating and editing assessments
 */

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  FormControl,
  FormLabel,
  FormErrorMessage,
  Input,
  Textarea,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  Select,
  Card,
  CardBody,
  useToast,
  Spinner,
  Alert,
  AlertIcon,
  Divider,
} from '@chakra-ui/react';
import {
  useCreateAssessment,
  useUpdateAssessment,
  useAssessmentTemplatesByType,
  type CreateAssessmentRequest,
  type UpdateAssessmentRequest,
  type Assessment,
  type AssessmentTemplate,
} from '../../api/assessment-hooks';
import { AssessmentTemplateSelector } from './AssessmentTemplateSelector';

const assessmentSchema = z.object({
  consultationId: z.string().min(1, '咨询ID不能为空'),
  assessmentType: z.enum(['INITIAL', 'PROGRESS', 'COMPREHENSIVE'], {
    required_error: '请选择评估类型',
  }),
  templateId: z.string().optional(),
  behavioralObservations: z.string().optional(),
  communicationSkills: z.number().min(1).max(5).optional(),
  socialInteraction: z.number().min(1).max(5).optional(),
  sensoryResponses: z.string().optional(),
  additionalNotes: z.string().optional(),
  recommendations: z.string().optional(),
  pricingRecommendation: z.number().positive().optional(),
});

type AssessmentFormData = z.infer<typeof assessmentSchema>;

interface AssessmentFormProps {
  consultationId: string;
  assessment?: Assessment;
  isEditing?: boolean;
  onSuccess?: (assessment: Assessment) => void;
  onCancel?: () => void;
}

export const AssessmentForm: React.FC<AssessmentFormProps> = ({
  consultationId,
  assessment,
  isEditing = false,
  onSuccess,
  onCancel,
}) => {
  const toast = useToast();
  const [selectedTemplate, setSelectedTemplate] = useState<AssessmentTemplate | null>(null);
  const [assessmentType, setAssessmentType] = useState<'INITIAL' | 'PROGRESS' | 'COMPREHENSIVE'>(
    assessment?.assessmentType || 'INITIAL'
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
    reset,
  } = useForm<AssessmentFormData>({
    resolver: zodResolver(assessmentSchema),
    defaultValues: {
      consultationId,
      assessmentType: assessment?.assessmentType || 'INITIAL',
      behavioralObservations: assessment?.assessmentData?.behavioralObservations || '',
      communicationSkills: assessment?.assessmentData?.communicationSkills || undefined,
      socialInteraction: assessment?.assessmentData?.socialInteraction || undefined,
      sensoryResponses: assessment?.assessmentData?.sensoryResponses || '',
      additionalNotes: assessment?.assessmentData?.additionalNotes || '',
      recommendations: assessment?.recommendations || '',
      pricingRecommendation: assessment?.pricingRecommendation || undefined,
    },
  });

  const createMutation = useCreateAssessment();
  const updateMutation = useUpdateAssessment();

  const { data: templates, isLoading: templatesLoading } = useAssessmentTemplatesByType(assessmentType);

  // 监听评估类型变化
  const watchedAssessmentType = watch('assessmentType');
  useEffect(() => {
    if (watchedAssessmentType !== assessmentType) {
      setAssessmentType(watchedAssessmentType);
      setSelectedTemplate(null);
    }
  }, [watchedAssessmentType, assessmentType]);

  // 处理模板选择
  const handleTemplateSelect = (template: AssessmentTemplate) => {
    setSelectedTemplate(template);
    
    // 根据模板结构预填充表单（简化版本）
    if (template.templateStructure?.sections) {
      template.templateStructure.sections.forEach((section) => {
        section.questions.forEach((question) => {
          if (question.id === 'behavioralObservations') {
            setValue('behavioralObservations', '');
          }
          // 可以根据需要添加更多字段映射
        });
      });
    }
  };

  // 处理表单提交
  const onSubmit = async (data: AssessmentFormData) => {
    try {
      const assessmentData = {
        behavioralObservations: data.behavioralObservations,
        communicationSkills: data.communicationSkills,
        socialInteraction: data.socialInteraction,
        sensoryResponses: data.sensoryResponses,
        additionalNotes: data.additionalNotes,
      };

      if (isEditing && assessment) {
        const updateData: UpdateAssessmentRequest = {
          assessmentData,
          recommendations: data.recommendations,
          pricingRecommendation: data.pricingRecommendation,
          status: 'COMPLETED',
        };
        const updatedAssessment = await updateMutation.mutateAsync({
          assessmentId: assessment.id,
          ...updateData,
        });
        onSuccess?.(updatedAssessment);
      } else {
        const createData: CreateAssessmentRequest = {
          consultationId: data.consultationId,
          assessmentType: data.assessmentType,
          assessmentData,
          recommendations: data.recommendations,
          pricingRecommendation: data.pricingRecommendation,
        };
        const newAssessment = await createMutation.mutateAsync(createData);
        onSuccess?.(newAssessment);
      }
    } catch (error) {
      console.error('提交评估失败:', error);
    }
  };

  const isLoading = isSubmitting || createMutation.isPending || updateMutation.isPending;

  return (
    <Card>
      <CardBody>
        <form onSubmit={handleSubmit(onSubmit)}>
          <VStack spacing={6} align="stretch">
            <Box>
              <Heading size="md" mb={2}>
                {isEditing ? '编辑评估' : '创建评估'}
              </Heading>
              <Text color="gray.600" fontSize="sm">
                请填写详细的评估信息以提供专业的分析报告
              </Text>
            </Box>

            <Divider />

            {/* 基本信息 */}
            <VStack spacing={4} align="stretch">
              <Heading size="sm">基本信息</Heading>
              
              <FormControl isInvalid={!!errors.assessmentType}>
                <FormLabel>评估类型</FormLabel>
                <Select {...register('assessmentType')} disabled={isEditing}>
                  <option value="INITIAL">初始评估</option>
                  <option value="PROGRESS">进度评估</option>
                  <option value="COMPREHENSIVE">综合评估</option>
                </Select>
                <FormErrorMessage>{errors.assessmentType?.message}</FormErrorMessage>
              </FormControl>

              {/* 模板选择 */}
              {!templatesLoading && templates && templates.length > 0 && (
                <Box>
                  <FormLabel>选择评估模板（可选）</FormLabel>
                  <AssessmentTemplateSelector
                    templates={templates}
                    selectedTemplate={selectedTemplate}
                    onSelect={handleTemplateSelect}
                  />
                </Box>
              )}
            </VStack>

            <Divider />

            {/* 评估内容 */}
            <VStack spacing={4} align="stretch">
              <Heading size="sm">评估内容</Heading>

              <FormControl isInvalid={!!errors.behavioralObservations}>
                <FormLabel>行为观察</FormLabel>
                <Textarea
                  {...register('behavioralObservations')}
                  placeholder="请描述观察到的行为特征..."
                  rows={4}
                />
                <FormErrorMessage>{errors.behavioralObservations?.message}</FormErrorMessage>
              </FormControl>

              <HStack spacing={4}>
                <FormControl isInvalid={!!errors.communicationSkills} flex={1}>
                  <FormLabel>沟通技能 (1-5分)</FormLabel>
                  <NumberInput min={1} max={5}>
                    <NumberInputField
                      {...register('communicationSkills', { valueAsNumber: true })}
                      placeholder="请评分"
                    />
                    <NumberInputStepper>
                      <NumberIncrementStepper />
                      <NumberDecrementStepper />
                    </NumberInputStepper>
                  </NumberInput>
                  <FormErrorMessage>{errors.communicationSkills?.message}</FormErrorMessage>
                </FormControl>

                <FormControl isInvalid={!!errors.socialInteraction} flex={1}>
                  <FormLabel>社交互动 (1-5分)</FormLabel>
                  <NumberInput min={1} max={5}>
                    <NumberInputField
                      {...register('socialInteraction', { valueAsNumber: true })}
                      placeholder="请评分"
                    />
                    <NumberInputStepper>
                      <NumberIncrementStepper />
                      <NumberDecrementStepper />
                    </NumberInputStepper>
                  </NumberInput>
                  <FormErrorMessage>{errors.socialInteraction?.message}</FormErrorMessage>
                </FormControl>
              </HStack>

              <FormControl isInvalid={!!errors.sensoryResponses}>
                <FormLabel>感官反应</FormLabel>
                <Textarea
                  {...register('sensoryResponses')}
                  placeholder="请描述感官敏感性和反应..."
                  rows={3}
                />
                <FormErrorMessage>{errors.sensoryResponses?.message}</FormErrorMessage>
              </FormControl>

              <FormControl isInvalid={!!errors.additionalNotes}>
                <FormLabel>其他备注</FormLabel>
                <Textarea
                  {...register('additionalNotes')}
                  placeholder="其他需要记录的信息..."
                  rows={3}
                />
                <FormErrorMessage>{errors.additionalNotes?.message}</FormErrorMessage>
              </FormControl>
            </VStack>

            <Divider />

            {/* 专业建议 */}
            <VStack spacing={4} align="stretch">
              <Heading size="sm">专业建议</Heading>

              <FormControl isInvalid={!!errors.recommendations}>
                <FormLabel>干预建议</FormLabel>
                <Textarea
                  {...register('recommendations')}
                  placeholder="请提供专业的干预建议和指导..."
                  rows={4}
                />
                <FormErrorMessage>{errors.recommendations?.message}</FormErrorMessage>
              </FormControl>

              <FormControl isInvalid={!!errors.pricingRecommendation}>
                <FormLabel>定价建议（元）</FormLabel>
                <NumberInput min={0}>
                  <NumberInputField
                    {...register('pricingRecommendation', { valueAsNumber: true })}
                    placeholder="建议的服务定价"
                  />
                  <NumberInputStepper>
                    <NumberIncrementStepper />
                    <NumberDecrementStepper />
                  </NumberInputStepper>
                </NumberInput>
                <FormErrorMessage>{errors.pricingRecommendation?.message}</FormErrorMessage>
              </FormControl>
            </VStack>

            {/* 操作按钮 */}
            <HStack spacing={4} justify="flex-end">
              {onCancel && (
                <Button variant="outline" onClick={onCancel} disabled={isLoading}>
                  取消
                </Button>
              )}
              <Button
                type="submit"
                colorScheme="blue"
                isLoading={isLoading}
                loadingText={isEditing ? '更新中...' : '创建中...'}
              >
                {isEditing ? '更新评估' : '创建评估'}
              </Button>
            </HStack>
          </VStack>
        </form>
      </CardBody>
    </Card>
  );
};