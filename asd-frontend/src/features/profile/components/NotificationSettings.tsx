import { chakra, HTMLChakraProps, Card, VStack, Switch, Text, Divider, HStack } from "@chakra-ui/react";
import { FC, useState } from "react";
import { LuBell } from "react-icons/lu";

interface NotificationSettingsProps extends HTMLChakraProps<"div"> {
  onSave?: (preferences: NotificationPreference[]) => void;
}

interface NotificationPreference {
  id: string;
  label: string;
  description: string;
  enabled: boolean;
}

const NotificationSettings: FC<NotificationSettingsProps> = (props) => {
  const { ...rest } = props;

  // Placeholder state - to be replaced with actual user preferences
  const [preferences, setPreferences] = useState<NotificationPreference[]>([
    {
      id: "course-updates",
      label: "课程更新",
      description: "接收课程安排变更和重要通知",
      enabled: true,
    },
    {
      id: "matching-notifications",
      label: "匹配通知",
      description: "新的匹配推荐和咨询邀请",
      enabled: true,
    },
    {
      id: "system-notifications",
      label: "系统通知",
      description: "账户安全、维护公告等重要信息",
      enabled: true,
    },
    {
      id: "marketing-emails",
      label: "营销邮件",
      description: "产品更新、活动推广等营销内容",
      enabled: false,
    },
  ]);

  const handleToggle = (preferenceId: string) => {
    setPreferences(prev =>
      prev.map(pref =>
        pref.id === preferenceId
          ? { ...pref, enabled: !pref.enabled }
          : pref
      )
    );
  };

  return (
    <chakra.div {...rest}>
      <Card.Root variant="outline" size="md">
        <Card.Header>
          <HStack gap="2">
            <LuBell color="gray.600" />
            <Card.Title fontSize="lg" fontWeight="semibold">
              通知偏好
            </Card.Title>
          </HStack>
          <Card.Description color="gray.600">
            选择您希望接收的通知类型（占位符版本）
          </Card.Description>
        </Card.Header>
        
        <Card.Body>
          <VStack gap="4" align="stretch">
            {preferences.map((preference, index) => (
              <VStack key={preference.id} gap="3" align="stretch">
                {index > 0 && <Divider />}
                <HStack justify="space-between" align="flex-start">
                  <VStack gap="1" align="flex-start" flex="1">
                    <Text fontWeight="medium" color="gray.900" fontSize="sm">
                      {preference.label}
                    </Text>
                    <Text fontSize="xs" color="gray.600">
                      {preference.description}
                    </Text>
                  </VStack>
                  <Switch
                    checked={preference.enabled}
                    onCheckedChange={() => handleToggle(preference.id)}
                    colorPalette="blue"
                  />
                </HStack>
              </VStack>
            ))}
          </VStack>
        </Card.Body>
      </Card.Root>
    </chakra.div>
  );
};

export default NotificationSettings;