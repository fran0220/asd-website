import { 
  HTMLChakraProps, 
  Button, 
  Dialog,
  HStack,
  VStack,
  Text,
  Spinner 
} from "@chakra-ui/react";
import { FC, useState } from "react";
import { LuLogOut, LuAlertCircle, LuX } from "react-icons/lu";
import { useNavigate } from "react-router-dom";
import { useEnhancedAuth } from "../../../hooks/useEnhancedAuth";

interface SignOutButtonProps extends HTMLChakraProps<"button"> {
  variant?: "ghost" | "outline" | "solid" | "subtle";
  size?: "sm" | "md" | "lg";
  showIcon?: boolean;
  children?: React.ReactNode;
  onSignOutStart?: () => void;
  onSignOutComplete?: () => void;
  onSignOutError?: (error: Error) => void;
}

const SignOutButton: FC<SignOutButtonProps> = (props) => {
  const {
    variant = "outline",
    size = "md", 
    showIcon = true,
    children = "退出登录",
    onSignOutStart,
    onSignOutComplete, 
    onSignOutError,
    ...rest
  } = props;

  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const { signOut, isSigningOut, resetSignOutError } = useEnhancedAuth();
  const navigate = useNavigate();

  const handleSignOutClick = () => {
    setShowConfirmDialog(true);
  };

  const handleConfirmSignOut = async () => {
    setShowConfirmDialog(false);
    onSignOutStart?.();
    resetSignOutError(); // Clear any previous errors

    try {
      await signOut();
      onSignOutComplete?.();
      // Redirect to login page after successful signout
      navigate("/auth", { replace: true });
    } catch (error) {
      console.error("Sign out error:", error);
      const errorObj = error instanceof Error 
        ? error 
        : new Error("登出失败，请稍后重试");
      onSignOutError?.(errorObj);
    }
  };

  const handleCancelSignOut = () => {
    setShowConfirmDialog(false);
  };

  return (
    <>
      <Button
        variant={variant}
        size={size}
        colorPalette="red"
        onClick={handleSignOutClick}
        disabled={isSigningOut}
        {...rest}
      >
        {isSigningOut ? (
          <>
            <Spinner size="sm" />
            登出中...
          </>
        ) : (
          <>
            {showIcon && <LuLogOut />}
            {children}
          </>
        )}
      </Button>

      {/* Confirmation Dialog */}
      <Dialog.Root 
        open={showConfirmDialog} 
        onOpenChange={({ open }) => setShowConfirmDialog(open)}
        size="md"
        placement="center"
        motionPreset="scale"
      >
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <HStack justify="space-between" align="center" w="full">
                <HStack gap="2">
                  <LuAlertCircle color="orange.500" fontSize="20px" />
                  <Dialog.Title fontSize="lg" fontWeight="semibold">
                    确认退出登录
                  </Dialog.Title>
                </HStack>
                <Dialog.CloseTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <LuX />
                  </Button>
                </Dialog.CloseTrigger>
              </HStack>
            </Dialog.Header>

            <Dialog.Body>
              <VStack gap="3" align="flex-start">
                <Text color="gray.700">
                  您确定要退出登录吗？退出后将需要重新登录才能访问您的账户。
                </Text>
                <Text fontSize="sm" color="gray.600">
                  • 您的本地会话信息将被清除
                </Text>
                <Text fontSize="sm" color="gray.600">
                  • 您将被重定向到登录页面
                </Text>
                <Text fontSize="sm" color="gray.600">
                  • 未保存的更改可能会丢失
                </Text>
              </VStack>
            </Dialog.Body>

            <Dialog.Footer>
              <HStack gap="3" justify="flex-end" w="full">
                <Button 
                  variant="outline" 
                  onClick={handleCancelSignOut}
                  disabled={isSigningOut}
                >
                  取消
                </Button>
                <Button
                  colorPalette="red"
                  onClick={handleConfirmSignOut}
                  disabled={isSigningOut}
                >
                  {isSigningOut ? (
                    <>
                      <Spinner size="sm" />
                      退出中...
                    </>
                  ) : (
                    <>
                      <LuLogOut />
                      确认退出
                    </>
                  )}
                </Button>
              </HStack>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Dialog.Root>
    </>
  );
};

export default SignOutButton;