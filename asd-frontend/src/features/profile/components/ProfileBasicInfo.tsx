import { chakra, Card, Text, VStack, HStack, Icon, Button, Menu, Portal } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FiMail, FiPhone, FiMapPin, FiEdit3, FiLock, FiMoreVertical } from "react-icons/fi";
import type { UserProfile } from "../types";

interface ProfileBasicInfoProps extends HTMLChakraProps<"div"> {
  profile: UserProfile;
  onEdit: () => void;
  onChangePassword: () => void;
  onChangeEmail: () => void;
  onAvatarClick?: () => void;
  isLoading?: boolean;
}

const ProfileBasicInfo: FC<ProfileBasicInfoProps> = (props) => {
  const { profile, onEdit, onChangePassword, onChangeEmail, onAvatarClick, isLoading = false, ...rest } = props;

  return (
    <Card.Root {...rest}>
      <Card.Header>
        <HStack justify="space-between">
          <Text fontSize="lg" fontWeight="bold">基本信息</Text>
          <HStack gap="2">
            <Button
              size="sm"
              variant="outline"
              onClick={onEdit}
              disabled={isLoading}
            >
              <Icon asChild><FiEdit3 /></Icon>
              编辑
            </Button>
            
            {/* More Actions Menu */}
            <Menu.Root>
              <Menu.Trigger asChild>
                <Button 
                  size="sm" 
                  variant="ghost" 
                  disabled={isLoading}
                  aria-label="更多操作"
                >
                  <Icon asChild><FiMoreVertical /></Icon>
                </Button>
              </Menu.Trigger>
              <Portal>
                <Menu.Positioner>
                  <Menu.Content>
                    <Menu.Item value="change-password" onClick={onChangePassword}>
                      <Icon asChild><FiLock /></Icon>
                      修改密码
                    </Menu.Item>
                    <Menu.Item value="change-email" onClick={onChangeEmail}>
                      <Icon asChild><FiMail /></Icon>
                      修改邮箱
                    </Menu.Item>
                  </Menu.Content>
                </Menu.Positioner>
              </Portal>
            </Menu.Root>
          </HStack>
        </HStack>
      </Card.Header>
      
      <Card.Body>
        <VStack align="start" gap="4">
          {/* Avatar and Name */}
          <HStack gap="4">
            <chakra.img
              src={profile.image || "/default-avatar.png"}
              alt={profile.name || "用户头像"}
              boxSize="16"
              borderRadius="full"
              objectFit="cover"
              cursor={onAvatarClick ? "pointer" : "default"}
              onClick={onAvatarClick}
              _hover={onAvatarClick ? { opacity: 0.8 } : {}}
            />
            <VStack align="start" gap="1">
              <Text fontSize="xl" fontWeight="bold">
                {profile.name || "未设置姓名"}
              </Text>
              {profile.bio && (
                <Text color="fg.muted" fontSize="sm">
                  {profile.bio}
                </Text>
              )}
            </VStack>
          </HStack>

          {/* Contact Information */}
          <VStack align="start" gap="2" w="full">
            <HStack gap="3">
              <Icon asChild color="fg.muted">
                <FiMail />
              </Icon>
              <Text>{profile.email}</Text>
            </HStack>
            
            {profile.phone && (
              <HStack gap="3">
                <Icon asChild color="fg.muted">
                  <FiPhone />
                </Icon>
                <Text>{profile.phone}</Text>
              </HStack>
            )}
            
            {profile.address && (
              <HStack gap="3">
                <Icon asChild color="fg.muted">
                  <FiMapPin />
                </Icon>
                <Text>{profile.address}</Text>
              </HStack>
            )}
          </VStack>

          {/* Account Info */}
          <chakra.div w="full" pt="2" borderTop="1px" borderColor="border.muted">
            <VStack align="start" gap="1">
              <Text fontSize="xs" color="fg.muted">
                账户创建时间: {new Date(profile.createdAt).toLocaleDateString('zh-CN')}
              </Text>
              {profile.emailVerified && (
                <Text fontSize="xs" color="green.500">
                  ✓ 邮箱已验证
                </Text>
              )}
            </VStack>
          </chakra.div>
        </VStack>
      </Card.Body>
    </Card.Root>
  );
};

export default ProfileBasicInfo;