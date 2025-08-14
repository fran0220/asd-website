import {
  chakra,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  VStack,
  HStack,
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
  Text,
  Divider,
  Box,
  Switch,
  FormHelperText,
  Tag,
  TagLabel,
  TagCloseButton,
  Wrap,
  WrapItem,
  InputGroup,
  InputLeftElement,
  InputRightAddon
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useState, useCallback } from "react";
import { useForm, Controller } from "react-hook-form";
import { FiDollarSign, FiClock, FiUsers, FiTag } from "react-icons/fi";
import type { Course, CourseCreateRequest } from "@/features/collaboration/types";

interface CreateCourseModalProps extends HTMLChakraProps<"div"> {
  isOpen: boolean;
  onClose: () => void;
  organizationId: string;
  editCourse?: Course; // 传入时为编辑模式
  isLoading?: boolean;
  onSubmit: (courseData: CourseCreateRequest) => Promise<void>;
}

interface CourseFormData {
  title: string;
  description: string;
  price: number;
  duration: number;
  maxParticipants: number;
  tags: string[];
  imageUrl?: string;
  publishImmediately?: boolean;
}

const CreateCourseModal: FC<CreateCourseModalProps> = (props) => {
  const {
    isOpen,
    onClose,
    organizationId,
    editCourse,
    isLoading = false,
    onSubmit,
    ...rest
  } = props;

  const [newTag, setNewTag] = useState("");
  const isEditing = !!editCourse;

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
    setValue,
    getValues
  } = useForm<CourseFormData>({
    defaultValues: {
      title: editCourse?.title || '',
      description: editCourse?.description || '',
      price: editCourse?.price || 0,
      duration: editCourse?.duration || 1,
      maxParticipants: editCourse?.maxParticipants || 10,
      tags: editCourse?.tags || [],
      imageUrl: editCourse?.imageUrl || '',
      publishImmediately: !isEditing && false
    }
  });

  const watchedTags = watch("tags");

  // Handle modal close with form reset
  const handleClose = useCallback(() => {
    reset();
    setNewTag("");
    onClose();
  }, [reset, onClose]);

  // Handle tag management
  const addTag = useCallback(() => {
    if (newTag.trim() && !watchedTags.includes(newTag.trim())) {
      const currentTags = getValues("tags");
      setValue("tags", [...currentTags, newTag.trim()]);
      setNewTag("");
    }
  }, [newTag, watchedTags, setValue, getValues]);

  const removeTag = useCallback((tagToRemove: string) => {
    const currentTags = getValues("tags");
    setValue("tags", currentTags.filter(tag => tag !== tagToRemove));
  }, [setValue, getValues]);

  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  }, [addTag]);

  // Handle form submission
  const onFormSubmit = useCallback(async (data: CourseFormData) => {
    try {
      const courseData: CourseCreateRequest = {
        title: data.title,
        description: data.description,
        price: data.price,
        duration: data.duration,
        maxParticipants: data.maxParticipants,
        tags: data.tags,
        imageUrl: data.imageUrl || undefined,
        organizationId
      };

      await onSubmit(courseData);
      handleClose();
    } catch (error) {
      // Error handling is done in parent component
      console.error('Course submission error:', error);
    }
  }, [onSubmit, organizationId, handleClose]);

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="2xl" closeOnOverlayClick={false}>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>
          <Text fontSize="xl" fontWeight="600">
            {isEditing ? '编辑课程' : '创建新课程'}
          </Text>
          <Text fontSize="sm" color="gray.600" fontWeight="normal" mt="1">
            {isEditing ? '修改课程信息并保存更改' : '填写课程基本信息，创建您的专业课程'}
          </Text>
        </ModalHeader>

        <ModalBody>
          <form id="course-form" onSubmit={handleSubmit(onFormSubmit)}>
            <VStack gap="6" align="stretch">
              {/* Basic Information */}
              <Box>
                <Text fontSize="md" fontWeight="600" mb="4" color="gray.700">
                  基本信息
                </Text>
                
                <VStack gap="4" align="stretch">
                  <FormControl isInvalid={!!errors.title} isRequired>
                    <FormLabel fontSize="sm" fontWeight="500">
                      课程标题
                    </FormLabel>
                    <Input
                      {...register('title', {
                        required: '请输入课程标题',
                        minLength: { value: 2, message: '标题至少需要2个字符' },
                        maxLength: { value: 100, message: '标题不能超过100个字符' }
                      })}
                      placeholder="输入吸引人的课程标题..."
                      size="md"
                    />
                    <FormErrorMessage>{errors.title?.message}</FormErrorMessage>
                  </FormControl>

                  <FormControl isInvalid={!!errors.description} isRequired>
                    <FormLabel fontSize="sm" fontWeight="500">
                      课程描述
                    </FormLabel>
                    <Textarea
                      {...register('description', {
                        required: '请输入课程描述',
                        minLength: { value: 10, message: '描述至少需要10个字符' },
                        maxLength: { value: 500, message: '描述不能超过500个字符' }
                      })}
                      placeholder="详细描述课程内容、学习目标和适合人群..."
                      rows={4}
                      resize="vertical"
                    />
                    <FormErrorMessage>{errors.description?.message}</FormErrorMessage>
                  </FormControl>
                </VStack>
              </Box>

              <Divider />

              {/* Pricing and Duration */}
              <Box>
                <Text fontSize="md" fontWeight="600" mb="4" color="gray.700">
                  定价与时长
                </Text>
                
                <HStack gap="4" align="start">
                  <FormControl isInvalid={!!errors.price} isRequired flex="1">
                    <FormLabel fontSize="sm" fontWeight="500">
                      课程价格
                    </FormLabel>
                    <InputGroup>
                      <InputLeftElement>
                        <Text color="gray.500" fontSize="sm">¥</Text>
                      </InputLeftElement>
                      <Controller
                        name="price"
                        control={control}
                        rules={{
                          required: '请输入课程价格',
                          min: { value: 0, message: '价格不能为负数' },
                          max: { value: 100000, message: '价格不能超过100000元' }
                        }}
                        render={({ field }) => (
                          <NumberInput
                            {...field}
                            min={0}
                            max={100000}
                            precision={2}
                            onChange={(valueString, valueNumber) => {
                              field.onChange(valueNumber || 0);
                            }}
                          >
                            <NumberInputField pl="8" />
                            <NumberInputStepper>
                              <NumberIncrementStepper />
                              <NumberDecrementStepper />
                            </NumberInputStepper>
                          </NumberInput>
                        )}
                      />
                    </InputGroup>
                    <FormErrorMessage>{errors.price?.message}</FormErrorMessage>
                    <FormHelperText fontSize="xs">
                      设置合理的价格以吸引学员
                    </FormHelperText>
                  </FormControl>

                  <FormControl isInvalid={!!errors.duration} isRequired flex="1">
                    <FormLabel fontSize="sm" fontWeight="500">
                      课程时长
                    </FormLabel>
                    <InputGroup>
                      <Controller
                        name="duration"
                        control={control}
                        rules={{
                          required: '请输入课程时长',
                          min: { value: 0.5, message: '时长不能少于0.5小时' },
                          max: { value: 100, message: '时长不能超过100小时' }
                        }}
                        render={({ field }) => (
                          <NumberInput
                            {...field}
                            min={0.5}
                            max={100}
                            step={0.5}
                            precision={1}
                            onChange={(valueString, valueNumber) => {
                              field.onChange(valueNumber || 0.5);
                            }}
                          >
                            <NumberInputField />
                            <NumberInputStepper>
                              <NumberIncrementStepper />
                              <NumberDecrementStepper />
                            </NumberInputStepper>
                          </NumberInput>
                        )}
                      />
                      <InputRightAddon fontSize="sm">小时</InputRightAddon>
                    </InputGroup>
                    <FormErrorMessage>{errors.duration?.message}</FormErrorMessage>
                  </FormControl>
                </HStack>
              </Box>

              <Divider />

              {/* Additional Settings */}
              <Box>
                <Text fontSize="md" fontWeight="600" mb="4" color="gray.700">
                  其他设置
                </Text>
                
                <VStack gap="4" align="stretch">
                  <FormControl isInvalid={!!errors.maxParticipants} isRequired>
                    <FormLabel fontSize="sm" fontWeight="500">
                      最大学员数
                    </FormLabel>
                    <Controller
                      name="maxParticipants"
                      control={control}
                      rules={{
                        required: '请输入最大学员数',
                        min: { value: 1, message: '学员数至少为1' },
                        max: { value: 1000, message: '学员数不能超过1000' }
                      }}
                      render={({ field }) => (
                        <NumberInput
                          {...field}
                          min={1}
                          max={1000}
                          onChange={(valueString, valueNumber) => {
                            field.onChange(valueNumber || 1);
                          }}
                        >
                          <NumberInputField />
                          <NumberInputStepper>
                            <NumberIncrementStepper />
                            <NumberDecrementStepper />
                          </NumberInputStepper>
                        </NumberInput>
                      )}
                    />
                    <FormErrorMessage>{errors.maxParticipants?.message}</FormErrorMessage>
                    <FormHelperText fontSize="xs">
                      限制课程的最大参与人数
                    </FormHelperText>
                  </FormControl>

                  {/* Tags */}
                  <FormControl>
                    <FormLabel fontSize="sm" fontWeight="500">
                      课程标签
                    </FormLabel>
                    <VStack gap="3" align="stretch">
                      <HStack>
                        <Input
                          value={newTag}
                          onChange={(e) => setNewTag(e.target.value)}
                          onKeyPress={handleKeyPress}
                          placeholder="输入标签并按回车添加..."
                          size="sm"
                        />
                        <Button size="sm" onClick={addTag} isDisabled={!newTag.trim()}>
                          添加
                        </Button>
                      </HStack>
                      
                      {watchedTags.length > 0 && (
                        <Wrap>
                          {watchedTags.map((tag) => (
                            <WrapItem key={tag}>
                              <Tag size="sm" variant="subtle" colorScheme="blue">
                                <TagLabel>{tag}</TagLabel>
                                <TagCloseButton onClick={() => removeTag(tag)} />
                              </Tag>
                            </WrapItem>
                          ))}
                        </Wrap>
                      )}
                    </VStack>
                    <FormHelperText fontSize="xs">
                      添加相关标签帮助学员找到您的课程
                    </FormHelperText>
                  </FormControl>

                  {/* Immediate Publishing Option */}
                  {!isEditing && (
                    <FormControl>
                      <HStack justify="space-between">
                        <VStack align="start" gap="0">
                          <FormLabel fontSize="sm" fontWeight="500" mb="0">
                            立即发布课程
                          </FormLabel>
                          <FormHelperText fontSize="xs" mt="1">
                            创建后立即对组织成员可见
                          </FormHelperText>
                        </VStack>
                        <Controller
                          name="publishImmediately"
                          control={control}
                          render={({ field }) => (
                            <Switch
                              isChecked={field.value}
                              onChange={field.onChange}
                              colorScheme="blue"
                            />
                          )}
                        />
                      </HStack>
                    </FormControl>
                  )}
                </VStack>
              </Box>
            </VStack>
          </form>
        </ModalBody>

        <ModalFooter>
          <HStack gap="3">
            <Button variant="outline" onClick={handleClose} isDisabled={isSubmitting || isLoading}>
              取消
            </Button>
            <Button
              type="submit"
              form="course-form"
              colorScheme="blue"
              isLoading={isSubmitting || isLoading}
              loadingText={isEditing ? "保存中..." : "创建中..."}
            >
              {isEditing ? '保存更改' : '创建课程'}
            </Button>
          </HStack>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export { CreateCourseModal };