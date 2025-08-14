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
  Text,
  Textarea,
  FormControl,
  FormLabel,
  FormErrorMessage,
  Divider,
  Box,
  Avatar,
  Badge,
  Alert,
  AlertIcon,
  FormHelperText
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useCallback } from "react";
import { useForm } from "react-hook-form";
import { FiHeart, FiClock, FiUsers, FiDollarSign } from "react-icons/fi";
import type { Course, PurchaseIntentRequest } from "@/features/collaboration/types";

interface PurchaseIntentModalProps extends HTMLChakraProps<"div"> {
  isOpen: boolean;
  onClose: () => void;
  course: Course | null;
  isLoading?: boolean;
  onSubmit: (intentData: PurchaseIntentRequest) => Promise<void>;
}

interface PurchaseIntentFormData {
  message: string;
}

const PurchaseIntentModal: FC<PurchaseIntentModalProps> = (props) => {
  const {
    isOpen,
    onClose,
    course,
    isLoading = false,
    onSubmit,
    ...rest
  } = props;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset
  } = useForm<PurchaseIntentFormData>({
    defaultValues: {
      message: ''
    }
  });

  // Handle modal close with form reset
  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  // Handle form submission
  const onFormSubmit = useCallback(async (data: PurchaseIntentFormData) => {
    if (!course) return;

    try {
      const intentData: PurchaseIntentRequest = {
        courseId: course.id,
        message: data.message.trim() || undefined
      };

      await onSubmit(intentData);
      handleClose();
    } catch (error) {
      // Error handling is done in parent component
      console.error('Purchase intent submission error:', error);
    }
  }, [onSubmit, course, handleClose]);

  if (!course) return null;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="lg" closeOnOverlayClick={false}>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>
          <HStack gap="3">
            <FiHeart size="24" color="var(--chakra-colors-blue-500)" />
            <VStack align="start" gap="1">
              <Text fontSize="xl" fontWeight="600">
                发起购买意向
              </Text>
              <Text fontSize="sm" color="gray.600" fontWeight="normal">
                向讲师表达您的学习意向
              </Text>
            </VStack>
          </HStack>
        </ModalHeader>

        <ModalBody>
          <VStack gap="6" align="stretch">
            {/* Course Information */}
            <Box>
              <Text fontSize="md" fontWeight="600" mb="4" color="gray.700">
                课程信息
              </Text>
              
              <Box
                p="4"
                border="1px solid"
                borderColor="gray.200"
                rounded="lg"
                bg="gray.50"
              >
                <VStack align="stretch" gap="4">
                  {/* Course Header */}
                  <HStack gap="4" align="start">
                    {course.imageUrl ? (
                      <Box
                        w="16"
                        h="16"
                        bg="gray.200"
                        rounded="md"
                        backgroundImage={`url(${course.imageUrl})`}
                        backgroundSize="cover"
                        backgroundPosition="center"
                        flexShrink={0}
                      />
                    ) : (
                      <Box
                        w="16"
                        h="16"
                        bg="gray.200"
                        rounded="md"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        flexShrink={0}
                      >
                        <Text fontSize="2xl">📚</Text>
                      </Box>
                    )}

                    <VStack align="start" gap="2" flex="1" minW="0">
                      <HStack gap="2" w="full">
                        <Text
                          fontWeight="600"
                          fontSize="lg"
                          noOfLines={2}
                          flex="1"
                        >
                          {course.title}
                        </Text>
                        <Badge
                          size="sm"
                          variant="subtle"
                          colorPalette="green"
                          flexShrink={0}
                        >
                          已发布
                        </Badge>
                      </HStack>

                      <Text
                        color="gray.600"
                        fontSize="sm"
                        noOfLines={3}
                      >
                        {course.description}
                      </Text>
                    </VStack>
                  </HStack>

                  <Divider />

                  {/* Course Details */}
                  <HStack justify="space-between" fontSize="sm">
                    <VStack gap="3" align="start">
                      <HStack gap="2" color="gray.600">
                        <FiDollarSign size="16" />
                        <Text fontWeight="500">价格:</Text>
                        <Text fontWeight="600" color="blue.600">¥{course.price}</Text>
                      </HStack>
                      
                      <HStack gap="2" color="gray.600">
                        <FiClock size="16" />
                        <Text fontWeight="500">时长:</Text>
                        <Text>{course.duration} 小时</Text>
                      </HStack>
                    </VStack>

                    <VStack gap="3" align="start">
                      <HStack gap="2" color="gray.600">
                        <FiUsers size="16" />
                        <Text fontWeight="500">限额:</Text>
                        <Text>{course.maxParticipants} 人</Text>
                      </HStack>

                      <HStack gap="2">
                        <Avatar
                          size="xs"
                          name={course.instructor.name}
                          src={course.instructor.avatar}
                        />
                        <Text fontSize="sm" color="gray.600">
                          {course.instructor.name}
                        </Text>
                      </HStack>
                    </VStack>
                  </HStack>
                </VStack>
              </Box>
            </Box>

            <Divider />

            {/* Intent Message */}
            <Box>
              <Text fontSize="md" fontWeight="600" mb="4" color="gray.700">
                意向说明
              </Text>
              
              <form id="purchase-intent-form" onSubmit={handleSubmit(onFormSubmit)}>
                <FormControl isInvalid={!!errors.message}>
                  <FormLabel fontSize="sm" fontWeight="500">
                    给讲师的留言 <Text as="span" color="gray.500">(可选)</Text>
                  </FormLabel>
                  <Textarea
                    {...register('message', {
                      maxLength: { value: 500, message: '留言不能超过500个字符' }
                    })}
                    placeholder="向讲师介绍您的学习需求、期望或任何想要沟通的内容..."
                    rows={4}
                    resize="vertical"
                  />
                  <FormErrorMessage>{errors.message?.message}</FormErrorMessage>
                  <FormHelperText fontSize="xs">
                    详细的说明有助于讲师了解您的需求并优先考虑您的意向
                  </FormHelperText>
                </FormControl>
              </form>
            </Box>

            {/* Important Notice */}
            <Alert status="info" variant="subtle" rounded="md" fontSize="sm">
              <AlertIcon />
              <VStack align="start" gap="1">
                <Text fontWeight="600">购买意向说明</Text>
                <Text>
                  您的购买意向将发送给讲师，讲师确认后系统会为您生成待支付订单。
                  意向有效期为7天，请及时关注确认状态。
                </Text>
              </VStack>
            </Alert>
          </VStack>
        </ModalBody>

        <ModalFooter>
          <HStack gap="3">
            <Button variant="outline" onClick={handleClose} isDisabled={isSubmitting || isLoading}>
              取消
            </Button>
            <Button
              type="submit"
              form="purchase-intent-form"
              colorScheme="blue"
              isLoading={isSubmitting || isLoading}
              loadingText="发送中..."
              leftIcon={<FiHeart />}
            >
              发起购买意向
            </Button>
          </HStack>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export { PurchaseIntentModal };