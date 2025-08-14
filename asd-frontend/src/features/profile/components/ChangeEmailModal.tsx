import { 
  Dialog, Button, VStack, HStack, Input,
  Portal, CloseButton, Text, Alert
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useForm } from "react-hook-form";
import { useChangeEmail } from "../api";

interface EmailFormData {
  newEmail: string;
  confirmEmail: string;
}

interface ChangeEmailModalProps extends Omit<HTMLChakraProps<"div">, "onSubmit"> {
  isOpen: boolean;
  onClose: () => void;
  currentEmail: string;
}

const ChangeEmailModal: FC<ChangeEmailModalProps> = (props) => {
  const { isOpen, onClose, currentEmail } = props;

  const changeEmailMutation = useChangeEmail();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<EmailFormData>();

  const watchNewEmail = watch("newEmail");

  const handleFormSubmit = async (data: EmailFormData) => {
    try {
      await changeEmailMutation.mutateAsync({
        newEmail: data.newEmail,
        callbackURL: "/app/profile",
      });
      onClose();
      reset();
    } catch (error) {
      console.error("Email change failed:", error);
    }
  };

  const handleClose = () => {
    reset();
    changeEmailMutation.reset();
    onClose();
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={(details) => !details.open && handleClose()}>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content maxW="md" mx="4">
            <Dialog.Header>
              <Dialog.Title>修改邮箱地址</Dialog.Title>
            </Dialog.Header>
            
            <Dialog.Body>
              <form onSubmit={handleSubmit(handleFormSubmit)}>
                <VStack gap="4" align="stretch">
                  {/* Show mutation error */}
                  {changeEmailMutation.error && (
                    <Alert.Root status="error">
                      <Alert.Indicator />
                      <Alert.Content>
                        <Alert.Title>邮箱修改失败</Alert.Title>
                        <Alert.Description>
                          {changeEmailMutation.error.message}
                        </Alert.Description>
                      </Alert.Content>
                    </Alert.Root>
                  )}

                  {/* Current Email Display */}
                  <VStack align="start" gap="1">
                    <Text fontSize="sm" fontWeight="medium">当前邮箱</Text>
                    <Text fontSize="sm" color="fg.muted" p="2" bg="bg.muted" borderRadius="md">
                      {currentEmail}
                    </Text>
                  </VStack>

                  {/* New Email */}
                  <VStack align="start" gap="1">
                    <Text fontSize="sm" fontWeight="medium">新邮箱地址 *</Text>
                    <Input
                      {...register("newEmail", { 
                        required: "请输入新邮箱地址",
                        pattern: {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                          message: "请输入有效的邮箱地址"
                        },
                        validate: (value) => value !== currentEmail || "新邮箱不能与当前邮箱相同"
                      })}
                      type="email"
                      placeholder="请输入新邮箱地址"
                      disabled={changeEmailMutation.isPending}
                      borderColor={errors.newEmail ? "red.500" : "border"}
                    />
                    {errors.newEmail && (
                      <Text fontSize="xs" color="red.500">
                        {errors.newEmail.message}
                      </Text>
                    )}
                  </VStack>

                  {/* Confirm Email */}
                  <VStack align="start" gap="1">
                    <Text fontSize="sm" fontWeight="medium">确认新邮箱 *</Text>
                    <Input
                      {...register("confirmEmail", {
                        required: "请确认新邮箱地址",
                        validate: (value) => value === watchNewEmail || "两次输入的邮箱地址不匹配"
                      })}
                      type="email"
                      placeholder="请再次输入新邮箱地址"
                      disabled={changeEmailMutation.isPending}
                      borderColor={errors.confirmEmail ? "red.500" : "border"}
                    />
                    {errors.confirmEmail && (
                      <Text fontSize="xs" color="red.500">
                        {errors.confirmEmail.message}
                      </Text>
                    )}
                  </VStack>

                  {/* Verification Notice */}
                  <Alert.Root status="info" size="sm">
                    <Alert.Indicator />
                    <Alert.Content>
                      <Alert.Title>邮箱验证流程</Alert.Title>
                      <Alert.Description>
                        我们将向您的当前邮箱发送验证邮件，点击邮件中的链接确认修改后，新邮箱地址才会生效。
                      </Alert.Description>
                    </Alert.Content>
                  </Alert.Root>

                  {/* Success Message */}
                  {changeEmailMutation.isSuccess && (
                    <Alert.Root status="success" size="sm">
                      <Alert.Indicator />
                      <Alert.Content>
                        <Alert.Title>验证邮件已发送</Alert.Title>
                        <Alert.Description>
                          请检查您的邮箱 {currentEmail}，点击验证邮件中的链接来确认邮箱修改。
                        </Alert.Description>
                      </Alert.Content>
                    </Alert.Root>
                  )}
                </VStack>
              </form>
            </Dialog.Body>

            <Dialog.Footer>
              <HStack gap="3" justify="end" w="full">
                <Dialog.ActionTrigger asChild>
                  <Button 
                    variant="outline" 
                    disabled={changeEmailMutation.isPending} 
                    onClick={handleClose}
                  >
                    取消
                  </Button>
                </Dialog.ActionTrigger>
                <Button
                  type="submit"
                  colorPalette="blue"
                  loading={changeEmailMutation.isPending}
                  disabled={changeEmailMutation.isSuccess}
                  onClick={handleSubmit(handleFormSubmit)}
                >
                  {changeEmailMutation.isSuccess ? "已发送验证邮件" : "发送验证邮件"}
                </Button>
              </HStack>
            </Dialog.Footer>

            <Dialog.CloseTrigger asChild>
              <CloseButton size="sm" disabled={changeEmailMutation.isPending} />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
};

export default ChangeEmailModal;