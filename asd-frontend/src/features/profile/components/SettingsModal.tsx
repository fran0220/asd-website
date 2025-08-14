import { 
  chakra, 
  HTMLChakraProps, 
  Dialog, 
  VStack, 
  HStack, 
  Button, 
  Tabs
} from "@chakra-ui/react";
import { FC } from "react";
import { LuX, LuSettings, LuBell, LuLock } from "react-icons/lu";
import NotificationSettings from "./NotificationSettings";
import ChangePasswordForm from "./ChangePasswordForm";

interface SettingsModalProps extends HTMLChakraProps<"div"> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultTab?: "notifications" | "security";
  onPasswordChangeSuccess?: () => void;
}

const SettingsModal: FC<SettingsModalProps> = (props) => {
  const { 
    open, 
    onOpenChange, 
    defaultTab = "notifications", 
    onPasswordChangeSuccess,
    ...rest 
  } = props;

  const handleClose = () => {
    onOpenChange(false);
  };

  const handlePasswordChangeSuccess = () => {
    onPasswordChangeSuccess?.();
    handleClose();
  };

  const tabItems = [
    {
      id: "notifications",
      label: "通知偏好",
      icon: LuBell,
      content: <NotificationSettings />,
    },
    {
      id: "security", 
      label: "安全设置",
      icon: LuLock,
      content: (
        <ChangePasswordForm 
          onSuccess={handlePasswordChangeSuccess}
          onCancel={handleClose}
        />
      ),
    },
  ];

  return (
    <chakra.div {...rest}>
      <Dialog.Root 
        open={open} 
        onOpenChange={({ open }) => onOpenChange(open)}
        size="xl"
        placement="center"
        motionPreset="scale"
      >
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content maxW="4xl" w="90vw">
            <Dialog.Header>
              <HStack justify="space-between" align="center" w="full">
                <HStack gap="2">
                  <LuSettings color="gray.600" />
                  <Dialog.Title fontSize="xl" fontWeight="semibold">
                    应用设置
                  </Dialog.Title>
                </HStack>
                <Dialog.CloseTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <LuX />
                  </Button>
                </Dialog.CloseTrigger>
              </HStack>
              <Dialog.Description color="gray.600" fontSize="sm">
                管理您的通知偏好和账户安全设置
              </Dialog.Description>
            </Dialog.Header>

            <Dialog.Body p="0">
              <Tabs.Root 
                defaultValue={defaultTab}
                orientation="horizontal"
                variant="enclosed"
              >
                <Tabs.List mb="4" px="6">
                  {tabItems.map((item) => (
                    <Tabs.Trigger key={item.id} value={item.id} gap="2">
                      <item.icon fontSize="sm" />
                      {item.label}
                    </Tabs.Trigger>
                  ))}
                </Tabs.List>

                <VStack gap="0" align="stretch">
                  {tabItems.map((item) => (
                    <Tabs.Content 
                      key={item.id} 
                      value={item.id}
                      px="6"
                      pb="6"
                    >
                      {item.content}
                    </Tabs.Content>
                  ))}
                </VStack>
              </Tabs.Root>
            </Dialog.Body>
          </Dialog.Content>
        </Dialog.Positioner>
      </Dialog.Root>
    </chakra.div>
  );
};

export default SettingsModal;