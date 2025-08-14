import { chakra, HTMLChakraProps, Card, VStack, HStack, Text, Button } from "@chakra-ui/react";
import { FC } from "react";
import { LuSettings, LuBell, LuLock, LuChevronRight } from "react-icons/lu";

interface AppSettingsSectionProps extends HTMLChakraProps<"div"> {
  onNotificationSettings?: () => void;
  onSecuritySettings?: () => void;
}

const AppSettingsSection: FC<AppSettingsSectionProps> = (props) => {
  const { onNotificationSettings, onSecuritySettings, ...rest } = props;

  const settingsOptions = [
    {
      id: "notifications",
      label: "通知偏好",
      description: "管理推送通知和邮件提醒",
      icon: LuBell,
      onClick: onNotificationSettings,
    },
    {
      id: "security",
      label: "安全设置",
      description: "修改密码和账户安全选项",
      icon: LuLock,
      onClick: onSecuritySettings,
    },
  ];

  return (
    <chakra.div {...rest}>
      <Card.Root variant="outline" size="md">
        <Card.Header>
          <HStack gap="2">
            <LuSettings color="gray.600" />
            <Card.Title fontSize="lg" fontWeight="semibold">
              应用设置
            </Card.Title>
          </HStack>
          <Card.Description color="gray.600">
            个性化您的应用体验
          </Card.Description>
        </Card.Header>
        
        <Card.Body>
          <VStack gap="0" align="stretch">
            {settingsOptions.map((option, index) => (
              <Button
                key={option.id}
                variant="ghost"
                size="lg"
                justifyContent="flex-start"
                p="4"
                h="auto"
                borderRadius="md"
                borderTop={index > 0 ? "1px solid" : "none"}
                borderColor="gray.100"
                _hover={{ bg: "gray.50" }}
                onClick={option.onClick}
              >
                <HStack gap="3" flex="1">
                  <option.icon color="gray.500" fontSize="20px" />
                  <VStack gap="1" align="flex-start" flex="1">
                    <Text fontWeight="medium" color="gray.900" fontSize="sm">
                      {option.label}
                    </Text>
                    <Text fontSize="xs" color="gray.600" textAlign="left">
                      {option.description}
                    </Text>
                  </VStack>
                  <LuChevronRight color="gray.400" fontSize="16px" />
                </HStack>
              </Button>
            ))}
          </VStack>
        </Card.Body>
      </Card.Root>
    </chakra.div>
  );
};

export default AppSettingsSection;