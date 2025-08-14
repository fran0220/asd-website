import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  VStack,
  HStack,
  FormControl,
  FormLabel,
  FormErrorMessage,
  FormHelperText,
  Input,
  Select,
  Textarea,
  Button,
  Text,
  Box,
  Badge,
  Divider
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useForm } from "react-hook-form";
import { FiMail, FiUsers, FiSend } from "react-icons/fi";
import type { NewMemberInvitation } from "../types";

interface InviteMemberModalProps extends HTMLChakraProps<"div"> {
  isOpen: boolean;
  onClose: () => void;
  organizationId: string;
  organizationName?: string;
  onInvite?: (invitation: NewMemberInvitation) => Promise<void>;
  isLoading?: boolean;
}

interface InviteFormData extends NewMemberInvitation {}

const InviteMemberModal: FC<InviteMemberModalProps> = (props) => {
  const {
    isOpen,
    onClose,
    organizationId,
    organizationName = "组织",
    onInvite,
    isLoading = false,
    ...rest
  } = props;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch
  } = useForm<InviteFormData>({
    defaultValues: {
      email: "",
      role: "member",
      organizationId,
      message: ""
    }
  });

  const selectedRole = watch("role");

  const handleFormSubmit = async (data: InviteFormData) => {
    try {
      await onInvite?.(data);
      reset();
      onClose();
    } catch (error) {
      // Error handling is done in the parent component
      console.error("Failed to invite member:", error);
    }
  };

  const handleCancel = () => {
    reset();
    onClose();
  };

  const getRoleDescription = (role: string) => {
    switch (role) {
      case 'admin':
        return '管理员可以管理成员、邀请新成员、修改角色权限';
      case 'member':
        return '普通成员可以参与组织协作，但无管理权限';
      default:
        return '';
    }
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={handleCancel}
      size={{ base: "sm", md: "md" }}
      isCentered
      {...rest}
    >
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>
          <HStack gap="2" align="center">
            <FiUsers size="20" />
            <Text>邀请新成员</Text>
          </HStack>
        </ModalHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)}>
          <ModalBody pb="6">
            <VStack gap="5" align="stretch">
              {/* Organization Info */}
              <Box p="3" bg="blue.50" rounded="md" border="1px solid" borderColor="blue.200">
                <HStack gap="2">
                  <Text fontSize="sm" color="blue.800" fontWeight="500">
                    邀请加入: {organizationName}
                  </Text>
                </HStack>
              </Box>

              {/* Email Input */}
              <FormControl isInvalid={!!errors.email}>
                <FormLabel>
                  <HStack gap="2">
                    <FiMail size="14" />
                    <Text>邮箱地址</Text>
                  </HStack>
                </FormLabel>
                <Input
                  type="email"
                  placeholder="请输入被邀请人的邮箱地址"
                  {...register("email", {
                    required: "请输入邮箱地址",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "请输入有效的邮箱地址"
                    }
                  })}
                />
                <FormErrorMessage>{errors.email?.message}</FormErrorMessage>
                <FormHelperText>
                  将向此邮箱发送邀请链接
                </FormHelperText>
              </FormControl>

              {/* Role Selection */}
              <FormControl isInvalid={!!errors.role}>
                <FormLabel>成员角色</FormLabel>
                <Select
                  {...register("role", {
                    required: "请选择成员角色"
                  })}
                >
                  <option value="member">普通成员</option>
                  <option value="admin">管理员</option>
                </Select>
                <FormErrorMessage>{errors.role?.message}</FormErrorMessage>
                
                {/* Role Description */}
                <Box mt="2" p="2" bg="gray.50" rounded="sm">
                  <Text fontSize="xs" color="gray.600">
                    {getRoleDescription(selectedRole)}
                  </Text>
                </Box>
              </FormControl>

              <Divider />

              {/* Optional Message */}
              <FormControl>
                <FormLabel>
                  邀请消息
                  <Badge ml="2" size="sm" colorPalette="gray" variant="subtle">
                    可选
                  </Badge>
                </FormLabel>
                <Textarea
                  placeholder="添加自定义邀请消息..."
                  maxLength={200}
                  {...register("message")}
                />
                <FormHelperText>
                  为被邀请人添加个性化的邀请消息
                </FormHelperText>
              </FormControl>

              {/* Preview */}
              <Box p="3" bg="gray.50" rounded="md" border="1px solid" borderColor="gray.200">
                <Text fontSize="xs" color="gray.600" fontWeight="500" mb="2">
                  邀请预览:
                </Text>
                <Text fontSize="sm" color="gray.700">
                  您被邀请加入「{organizationName}」，角色为「
                  {selectedRole === 'admin' ? '管理员' : '普通成员'}」
                </Text>
              </Box>
            </VStack>
          </ModalBody>

          <ModalFooter>
            <HStack gap="3">
              <Button
                variant="ghost"
                onClick={handleCancel}
                disabled={isSubmitting || isLoading}
              >
                取消
              </Button>
              <Button
                type="submit"
                colorPalette="blue"
                leftIcon={<FiSend />}
                loading={isSubmitting || isLoading}
                disabled={isSubmitting || isLoading}
              >
                发送邀请
              </Button>
            </HStack>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
};

export { InviteMemberModal };