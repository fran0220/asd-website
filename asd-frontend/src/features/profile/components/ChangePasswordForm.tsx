import { 
  chakra, 
  HTMLChakraProps, 
  Card, 
  VStack, 
  Button, 
  Field, 
  Input,
  Text,
  HStack,
  Spinner,
  Alert
} from "@chakra-ui/react";
import { FC, useState } from "react";
import { useForm } from "react-hook-form";
import { LuLock } from "react-icons/lu";
import { authClient } from "../../../lib/auth-client";
import PasswordVisibilityToggle from "./PasswordVisibilityToggle";
import { PasswordStrengthIndicator, PasswordMatchIndicator } from "./PasswordStrengthIndicator";
import { passwordValidationRules } from "./PasswordValidation";

interface ChangePasswordFormProps extends HTMLChakraProps<"div"> {
  onSuccess?: () => void;
  onCancel?: () => void;
}

interface PasswordFormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}


const ChangePasswordForm: FC<ChangePasswordFormProps> = (props) => {
  const { onSuccess, onCancel, ...rest } = props;
  
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid },
    reset,
  } = useForm<PasswordFormData>({
    mode: "onChange",
  });

  const newPassword = watch("newPassword");
  const confirmPassword = watch("confirmPassword");

  const handlePasswordChange = async (data: PasswordFormData) => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const result = await authClient.changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
        revokeOtherSessions: false,
      });

      if (result.error) {
        setSubmitError(result.error.message || "密码修改失败");
        return;
      }

      reset();
      onSuccess?.();
    } catch (error) {
      console.error("Password change error:", error);
      setSubmitError("密码修改失败，请稍后重试");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <chakra.div {...rest}>
      <Card.Root variant="outline" size="md">
        <Card.Header>
          <HStack gap="2">
            <LuLock color="gray.600" />
            <Card.Title fontSize="lg" fontWeight="semibold">
              修改密码
            </Card.Title>
          </HStack>
          <Card.Description color="gray.600">
            为了账户安全，请定期更新您的密码
          </Card.Description>
        </Card.Header>

        <Card.Body>
          <form onSubmit={handleSubmit(handlePasswordChange)}>
            <VStack gap="4" align="stretch">
              {submitError && (
                <Alert.Root status="error" variant="subtle">
                  <Alert.Icon />
                  <Alert.Description>{submitError}</Alert.Description>
                </Alert.Root>
              )}

              {/* Current Password */}
              <Field.Root invalid={!!errors.currentPassword} required>
                <Field.Label>当前密码</Field.Label>
                <HStack gap="0" position="relative">
                  <Input
                    type={showCurrentPassword ? "text" : "password"}
                    placeholder="请输入当前密码"
                    {...register("currentPassword", passwordValidationRules.currentPassword)}
                  />
                  <PasswordVisibilityToggle
                    isVisible={showCurrentPassword}
                    onToggle={() => setShowCurrentPassword(!showCurrentPassword)}
                  />
                </HStack>
                <Field.ErrorText>{errors.currentPassword?.message}</Field.ErrorText>
              </Field.Root>

              {/* New Password */}
              <Field.Root invalid={!!errors.newPassword} required>
                <Field.Label>新密码</Field.Label>
                <HStack gap="0" position="relative">
                  <Input
                    type={showNewPassword ? "text" : "password"}
                    placeholder="请输入新密码"
                    {...register("newPassword", passwordValidationRules.newPassword)}
                  />
                  <PasswordVisibilityToggle
                    isVisible={showNewPassword}
                    onToggle={() => setShowNewPassword(!showNewPassword)}
                  />
                </HStack>
                
                <PasswordStrengthIndicator password={newPassword || ""} />
                
                <Field.ErrorText>{errors.newPassword?.message}</Field.ErrorText>
              </Field.Root>

              {/* Confirm Password */}
              <Field.Root invalid={!!errors.confirmPassword} required>
                <Field.Label>确认新密码</Field.Label>
                <HStack gap="0" position="relative">
                  <Input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="请再次输入新密码"
                    {...register("confirmPassword", passwordValidationRules.confirmPassword(newPassword))}
                  />
                  <PasswordVisibilityToggle
                    isVisible={showConfirmPassword}
                    onToggle={() => setShowConfirmPassword(!showConfirmPassword)}
                  />
                </HStack>
                
                <PasswordMatchIndicator 
                  password={newPassword || ""}
                  confirmPassword={confirmPassword || ""}
                />
                
                <Field.ErrorText>{errors.confirmPassword?.message}</Field.ErrorText>
              </Field.Root>
            </VStack>
          </form>
        </Card.Body>

        <Card.Footer>
          <HStack gap="3" justify="flex-end" w="full">
            <Button
              variant="outline"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              取消
            </Button>
            <Button
              type="submit"
              colorPalette="blue"
              disabled={!isValid || isSubmitting}
              onClick={handleSubmit(handlePasswordChange)}
            >
              {isSubmitting ? (
                <>
                  <Spinner size="sm" />
                  修改中...
                </>
              ) : (
                "修改密码"
              )}
            </Button>
          </HStack>
        </Card.Footer>
      </Card.Root>
    </chakra.div>
  );
};

export default ChangePasswordForm;