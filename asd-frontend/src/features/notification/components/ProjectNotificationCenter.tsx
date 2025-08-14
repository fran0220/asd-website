/**
 * 项目通知中心组件
 */

import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Text,
  VStack,
  HStack,
  Badge,
  Icon,
  Card,
  Spinner,
  Alert,
  Tabs,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  IconButton,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
} from '@chakra-ui/react';
import { 
  FiBell, 
  FiCheck, 
  FiCheckCircle, 
  FiTrash2, 
  FiSettings,
  FiMoreVertical,
  FiClock,
  FiUsers,
  FiFileText,
  FiFlag
} from 'react-icons/fi';
import {
  useNotifications,
  useUnreadCount,
  useMarkAsRead,
  useMarkAllAsRead,
  useDeleteNotification,
} from '../api/project-notification-hooks';
import { ProjectNotification, ProjectNotificationType } from '../types';
import { NotificationPreferences } from './NotificationPreferences';

interface ProjectNotificationCenterProps {
  userId: string;
  projectId?: string;
}

export const ProjectNotificationCenter: React.FC<ProjectNotificationCenterProps> = ({
  userId,
  projectId,
}) => {
  const [activeTab, setActiveTab] = useState(0);
  const [selectedType, setSelectedType] = useState<ProjectNotificationType | undefined>();
  const { isOpen: isPreferencesOpen, onOpen: onPreferencesOpen, onClose: onPreferencesClose } = useDisclosure();

  // API 钩子
  const { data: notificationsData, isLoading, error, refetch } = useNotifications({
    userId,
    projectId,
    type: selectedType,
    read: activeTab === 1 ? false : undefined, // 仅未读
  });

  const { data: unreadCount } = useUnreadCount(userId);
  const markAsReadMutation = useMarkAsRead();
  const markAllAsReadMutation = useMarkAllAsRead();
  const deleteNotificationMutation = useDeleteNotification();

  // 处理标记为已读
  const handleMarkAsRead = async (notificationId: string) => {
    try {
      await markAsReadMutation.mutateAsync({ notificationId, userId });
    } catch (error) {
      console.error('标记已读失败:', error);
    }
  };

  // 处理标记所有为已读
  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsReadMutation.mutateAsync({ userId, type: selectedType });
    } catch (error) {
      console.error('标记所有已读失败:', error);
    }
  };

  // 处理删除通知
  const handleDeleteNotification = async (notificationId: string) => {
    try {
      await deleteNotificationMutation.mutateAsync({ notificationId, userId });
    } catch (error) {
      console.error('删除通知失败:', error);
    }
  };

  // 获取通知类型图标
  const getNotificationIcon = (type: ProjectNotificationType) => {
    switch (type) {
    case 'project_milestone_completed':
      return FiFlag;
    case 'project_member_added':
    case 'project_member_role_changed':
      return FiUsers;
    case 'project_status_changed':
      return FiCheckCircle;
    case 'project_deadline_reminder':
      return FiClock;
    case 'document_collaboration_activity':
      return FiFileText;
    case 'project_workspace_activity':
    default:
      return FiBell;
    }
  };

  // 获取通知类型颜色
  const getNotificationColor = (type: ProjectNotificationType) => {
    switch (type) {
    case 'project_milestone_completed':
      return 'green';
    case 'project_deadline_reminder':
      return 'orange';
    case 'project_member_added':
      return 'blue';
    case 'project_status_changed':
      return 'purple';
    default:
      return 'gray';
    }
  };

  // 格式化时间
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 1000 * 60) {
      return '刚刚';
    } else if (diff < 1000 * 60 * 60) {
      return `${Math.floor(diff / (1000 * 60))}分钟前`;
    } else if (diff < 1000 * 60 * 60 * 24) {
      return `${Math.floor(diff / (1000 * 60 * 60))}小时前`;
    } else {
      return date.toLocaleDateString('zh-CN');
    }
  };

  // 通知项组件
  const NotificationItem: React.FC<{ notification: ProjectNotification }> = ({ notification }) => {
    const IconComponent = getNotificationIcon(notification.type);
    const color = getNotificationColor(notification.type);

    return (
      <Card p={4} bg={notification.read ? 'gray.50' : 'white'} borderLeft={`4px solid`} borderLeftColor={`${color}.400`}>
        <HStack spacing={3} align="start">
          <Icon 
            as={IconComponent} 
            color={`${color}.500`} 
            size="lg"
            mt={1}
          />
          
          <VStack align="start" flex={1} spacing={1}>
            <HStack justify="space-between" w="full">
              <Text fontWeight="semibold" fontSize="sm">
                {notification.title}
              </Text>
              <HStack spacing={2}>
                <Text fontSize="xs" color="gray.500">
                  {formatTime(notification.createdAt)}
                </Text>
                {!notification.read && (
                  <Badge colorScheme="blue" size="sm">
                    新
                  </Badge>
                )}
              </HStack>
            </HStack>
            
            <Text fontSize="sm" color="gray.600">
              {notification.content}
            </Text>
            
            {notification.projectName && (
              <Text fontSize="xs" color="gray.500">
                项目: {notification.projectName}
              </Text>
            )}
          </VStack>

          <Menu>
            <MenuButton
              as={IconButton}
              icon={<FiMoreVertical />}
              variant="ghost"
              size="sm"
            />
            <MenuList>
              {!notification.read && (
                <MenuItem 
                  icon={<FiCheck />}
                  onClick={() => handleMarkAsRead(notification.id)}
                >
                  标记为已读
                </MenuItem>
              )}
              <MenuItem 
                icon={<FiTrash2 />}
                onClick={() => handleDeleteNotification(notification.id)}
                color="red.500"
              >
                删除
              </MenuItem>
            </MenuList>
          </Menu>
        </HStack>
      </Card>
    );
  };

  if (isLoading) {
    return (
      <Box textAlign="center" py={8}>
        <Spinner size="lg" />
        <Text mt={2}>加载通知中...</Text>
      </Box>
    );
  }

  if (error) {
    return (
      <Alert status="error">
        <Text>加载通知失败，请重试</Text>
        <Button ml={2} size="sm" onClick={() => refetch()}>
          重试
        </Button>
      </Alert>
    );
  }

  const notifications = notificationsData?.notifications || [];

  return (
    <Box maxW="4xl" mx="auto" p={4}>
      {/* 头部 */}
      <HStack justify="space-between" mb={6}>
        <HStack spacing={3}>
          <Icon as={FiBell} size="xl" />
          <VStack align="start" spacing={0}>
            <Text fontSize="2xl" fontWeight="bold">
              通知中心
            </Text>
            {unreadCount !== undefined && unreadCount > 0 && (
              <Text fontSize="sm" color="blue.500">
                {unreadCount} 条未读通知
              </Text>
            )}
          </VStack>
        </HStack>
        
        <HStack spacing={2}>
          {notifications.length > 0 && (
            <Button 
              size="sm" 
              variant="ghost"
              leftIcon={<FiCheckCircle />}
              onClick={handleMarkAllAsRead}
              isLoading={markAllAsReadMutation.isPending}
            >
              全部已读
            </Button>
          )}
          <Button 
            size="sm"
            leftIcon={<FiSettings />}
            onClick={onPreferencesOpen}
          >
            通知设置
          </Button>
        </HStack>
      </HStack>

      {/* 标签页 */}
      <Tabs index={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab>全部通知</Tab>
          <Tab>
            未读通知
            {unreadCount !== undefined && unreadCount > 0 && (
              <Badge ml={2} colorScheme="blue">
                {unreadCount}
              </Badge>
            )}
          </Tab>
        </TabList>

        <TabPanels>
          <TabPanel px={0}>
            {notifications.length === 0 ? (
              <Box textAlign="center" py={8}>
                <Icon as={FiBell} size="3xl" color="gray.300" />
                <Text mt={2} color="gray.500">
                  暂无通知
                </Text>
              </Box>
            ) : (
              <VStack spacing={3} align="stretch">
                {notifications.map((notification) => (
                  <NotificationItem
                    key={notification.id}
                    notification={notification}
                  />
                ))}
              </VStack>
            )}
          </TabPanel>

          <TabPanel px={0}>
            {notifications.filter(n => !n.read).length === 0 ? (
              <Box textAlign="center" py={8}>
                <Icon as={FiCheckCircle} size="3xl" color="green.300" />
                <Text mt={2} color="gray.500">
                  没有未读通知
                </Text>
              </Box>
            ) : (
              <VStack spacing={3} align="stretch">
                {notifications
                  .filter(n => !n.read)
                  .map((notification) => (
                    <NotificationItem
                      key={notification.id}
                      notification={notification}
                    />
                  ))}
              </VStack>
            )}
          </TabPanel>
        </TabPanels>
      </Tabs>

      {/* 通知设置模态框 */}
      <Modal isOpen={isPreferencesOpen} onClose={onPreferencesClose} size="xl">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>通知设置</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <NotificationPreferences
              userId={userId}
              projectId={projectId}
              onClose={onPreferencesClose}
            />
          </ModalBody>
        </ModalContent>
      </Modal>
    </Box>
  );
};