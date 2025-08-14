import { 
  Dialog, Button, HStack, Text, Alert,
  Portal, CloseButton
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FiAlertTriangle, FiInfo, FiAlertCircle } from "react-icons/fi";

interface ConfirmDialogProps extends HTMLChakraProps<"div"> {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'info';
  isLoading?: boolean;
}

const variantConfig = {
  danger: {
    color: "red",
    icon: FiAlertCircle,
    confirmColorScheme: "red"
  },
  warning: {
    color: "orange", 
    icon: FiAlertTriangle,
    confirmColorScheme: "orange"
  },
  info: {
    color: "blue",
    icon: FiInfo,
    confirmColorScheme: "blue"
  }
};

const ConfirmDialog: FC<ConfirmDialogProps> = ({
  isOpen,
  onConfirm,
  onCancel,
  title,
  message,
  confirmText = "确认",
  cancelText = "取消",
  variant = "info",
  isLoading = false,
  ...rest
}) => {
  const config = variantConfig[variant];
  const IconComponent = config.icon;

  return (
    <Dialog.Root open={isOpen} onOpenChange={(details) => !details.open && onCancel()}>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content maxW="md" mx="4" {...rest}>
            <Dialog.Header>
              <Dialog.Title>{title}</Dialog.Title>
            </Dialog.Header>
            
            <Dialog.Body>
              <HStack gap="3" align="start">
                <IconComponent 
                  size="24" 
                  color={`var(--chakra-colors-${config.color}-500)`}
                />
                <Text>{message}</Text>
              </HStack>
              
              {/* Additional warning for destructive actions */}
              {variant === 'danger' && (
                <Alert.Root status="error" size="sm" mt="4">
                  <Alert.Indicator />
                  <Alert.Content>
                    <Alert.Description>
                      此操作不可撤销，请谨慎操作
                    </Alert.Description>
                  </Alert.Content>
                </Alert.Root>
              )}
            </Dialog.Body>

            <Dialog.Footer>
              <HStack gap="3" justify="end" w="full">
                <Dialog.ActionTrigger asChild>
                  <Button 
                    variant="outline" 
                    onClick={onCancel}
                    disabled={isLoading}
                  >
                    {cancelText}
                  </Button>
                </Dialog.ActionTrigger>
                <Button
                  colorPalette={config.confirmColorScheme}
                  onClick={onConfirm}
                  loading={isLoading}
                >
                  {confirmText}
                </Button>
              </HStack>
            </Dialog.Footer>

            <Dialog.CloseTrigger asChild>
              <CloseButton size="sm" disabled={isLoading} />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
};

export default ConfirmDialog;