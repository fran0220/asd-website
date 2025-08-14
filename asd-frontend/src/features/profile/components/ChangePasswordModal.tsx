import { 
  Dialog, Button, VStack, HStack, Input,
  Portal, CloseButton, Text, Alert
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useForm } from "react-hook-form";
import { useChangePassword } from "../api";

interface PasswordFormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface ChangePasswordModalProps extends Omit<HTMLChakraProps<"div">, "onSubmit"> {
  isOpen: boolean;
  onClose: () => void;
}

const ChangePasswordModal: FC<ChangePasswordModalProps> = (props) => {
  const { isOpen, onClose } = props;

  const changePasswordMutation = useChangePassword();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<PasswordFormData>();

  const watchNewPassword = watch("newPassword");

  const handleFormSubmit = async (data: PasswordFormData) => {
    try {
      await changePasswordMutation.mutateAsync({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
        revokeOtherSessions: true,
      });
      onClose();
      reset();
    } catch (error) {
      console.error("Password change failed:", error);
    }
  };

  const handleClose = () => {
    reset();
    changePasswordMutation.reset();
    onClose();
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={(details) => !details.open && handleClose()}>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content maxW="md" mx="4">
            <Dialog.Header>
              <Dialog.Title>修改密码</Dialog.Title>
            </Dialog.Header>
            
            <Dialog.Body>
              <form onSubmit={handleSubmit(handleFormSubmit)}>
                <VStack gap="4" align="stretch">
                  {/* Show mutation error */}
                  {changePasswordMutation.error && (
                    <Alert.Root status="error">
                      <Alert.Indicator />
                      <Alert.Content>
                        <Alert.Title>密码修改失败</Alert.Title>
                        <Alert.Description>
                          {changePasswordMutation.error.message}
                        </Alert.Description>
                      </Alert.Content>
                    </Alert.Root>
                  )}

                  {/* Current Password */}
                  <VStack align="start" gap="1">
                    <Text fontSize="sm" fontWeight="medium">当前密码 *</Text>
                    <Input
                      {...register("currentPassword", { 
                        required: "请输入当前密码",
                        minLength: { value: 6, message: "密码至少需要6个字符" }
                      })}
                      type="password"
                      placeholder="请输入当前密码"
                      disabled={changePasswordMutation.isPending}
                      borderColor={errors.currentPassword ? "red.500" : "border"}
                    />
                    {errors.currentPassword && (
                      <Text fontSize="xs" color="red.500">
                        {errors.currentPassword.message}
                      </Text>
                    )}
                  </VStack>

                  {/* New Password */}
                  <VStack align="start" gap="1">
                    <Text fontSize="sm" fontWeight="medium">新密码 *</Text>
                    <Input
                      {...register("newPassword", {
                        required: "请输入新密码",
                        minLength: { value: 8, message: "密码至少需要8个字符" },
                        pattern: {
                          value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
                          message: "密码必须包含大小写字母、数字和特殊字符"
                        }
                      })}
                      type="password"
                      placeholder="请输入新密码"
                      disabled={changePasswordMutation.isPending}
                      borderColor={errors.newPassword ? "red.500" : "border"}
                    />
                    {errors.newPassword && (
                      <Text fontSize="xs" color="red.500">
                        {errors.newPassword.message}
                      </Text>
                    )}
                    <Text fontSize="xs" color="fg.muted">
                      密码须包含大小写字母、数字和特殊字符，至少8位
                    </Text>
                  </VStack>

                  {/* Confirm Password */}
                  <VStack align="start" gap="1">
                    <Text fontSize="sm" fontWeight="medium">确认新密码 *</Text>
                    <Input
                      {...register("confirmPassword", {
                        required: "请确认新密码",
                        validate: (value) => value === watchNewPassword || "两次输入的密码不匹配"
                      })}
                      type="password"
                      placeholder="请再次输入新密码"
                      disabled={changePasswordMutation.isPending}
                      borderColor={errors.confirmPassword ? "red.500" : "border"}
                    />
                    {errors.confirmPassword && (
                      <Text fontSize="xs" color="red.500">
                        {errors.confirmPassword.message}
                      </Text>
                    )}
                  </VStack>

                  {/* Security Notice */}
                  <Alert.Root status="info" size="sm">
                    <Alert.Indicator />
                    <Alert.Content>
                      <Alert.Description>
                        修改密码后，您将在所有其他设备上自动退出登录
                      </Alert.Description>
                    </Alert.Content>
                  </Alert.Root>
                </VStack>
              </form>
            </Dialog.Body>

            <Dialog.Footer>
              <HStack gap="3" justify="end" w="full">
                <Dialog.ActionTrigger asChild>
                  <Button 
                    variant="outline" 
                    disabled={changePasswordMutation.isPending} 
                    onClick={handleClose}
                  >
                    取消
                  </Button>
                </Dialog.ActionTrigger>
                <Button
                  type="submit"
                  colorPalette="blue"
                  loading={changePasswordMutation.isPending}
                  onClick={handleSubmit(handleFormSubmit)}
                >
                  修改密码
                </Button>
              </HStack>
            </Dialog.Footer>

            <Dialog.CloseTrigger asChild>
              <CloseButton size="sm" disabled={changePasswordMutation.isPending} />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
};

export default ChangePasswordModal;