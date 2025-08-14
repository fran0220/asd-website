/**
 * 通知偏好设置组件
 */

import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  VStack,
  HStack,
  Text,
  Switch,
  FormControl,
  FormLabel,
  Select,
  Checkbox,
  CheckboxGroup,
  Stack,
  Divider,
  Alert,
  AlertIcon,
  useToast,
  Card,
  Input,
  SimpleGrid,
} from '@chakra-ui/react';
import {
  useUserProjectSubscriptions,
  useCreateProjectSubscription,
  useUpdateProjectSubscription,
  useDeleteProjectSubscription,
} from '../api/project-notification-hooks';
import {
  ProjectNotificationType,
  NotificationChannel,
  NotificationFrequency,
  CreateSubscriptionRequest,
} from '../types';

interface NotificationPreferencesProps {
  userId: string;
  projectId?: string;
  onClose?: () => void;
}

// 通知类型选项
const notificationTypeOptions: Array<{
  value: ProjectNotificationType;
  label: string;
  description: string;
}> = [
  {
    value: 'project_milestone_completed',
    label: '项目里程碑完成',
    description: '当项目达成重要里程碑时通知',
  },
  {
    value: 'project_member_added',
    label: '项目成员变动',
    description: '当有新成员加入或离开项目时通知',
  },
  {
    value: 'project_member_role_changed',
    label: '成员角色变更',
    description: '当项目成员角色发生变化时通知',
  },
  {
    value: 'project_status_changed',
    label: '项目状态变更',
    description: '当项目状态发生重大变化时通知',
  },
  {
    value: 'project_deadline_reminder',
    label: '截止日期提醒',
    description: '在重要截止日期临近时提醒',
  },
  {
    value: 'document_collaboration_activity',
    label: '文档协作活动',
    description: '当有文档编辑、评论等协作活动时通知',
  },
  {
    value: 'project_workspace_activity',
    label: '工作区活动摘要',
    description: '定期发送项目工作区活动摘要',
  },
];

// 投递渠道选项
const deliveryChannelOptions: Array<{
  value: NotificationChannel;
  label: string;
  description: string;
}> = [
  {
    value: 'sse',
    label: '实时通知',
    description: '在应用内实时接收通知',
  },
  {
    value: 'email',
    label: '邮件通知',
    description: '通过邮件接收通知',
  },
  {
    value: 'sms',
    label: '短信通知',
    description: '通过短信接收重要通知（暂未开放）',
  },
  {
    value: 'push',
    label: '推送通知',
    description: '通过浏览器推送接收通知（暂未开放）',
  },
];

// 频率选项
const frequencyOptions: Array<{
  value: NotificationFrequency;
  label: string;
  description: string;
}> = [
  {
    value: 'immediate',
    label: '立即',
    description: '事件发生时立即通知',
  },
  {
    value: 'hourly',
    label: '每小时',
    description: '每小时汇总发送',
  },
  {
    value: 'daily',
    label: '每日',
    description: '每日汇总发送',
  },
  {
    value: 'weekly',
    label: '每周',
    description: '每周汇总发送',
  },
];

export const NotificationPreferences: React.FC<NotificationPreferencesProps> = ({
  userId,
  projectId,
  onClose,
}) => {
  const toast = useToast();
  
  // 表单状态
  const [enabledTypes, setEnabledTypes] = useState<ProjectNotificationType[]>([]);
  const [deliveryChannels, setDeliveryChannels] = useState<NotificationChannel[]>(['sse']);
  const [frequency, setFrequency] = useState<NotificationFrequency>('immediate');
  const [quietHours, setQuietHours] = useState({
    enabled: false,
    start: '22:00',
    end: '08:00',
  });

  // API 钩子
  const { data: subscriptions, isLoading } = useUserProjectSubscriptions(userId);
  const createSubscriptionMutation = useCreateProjectSubscription();
  const updateSubscriptionMutation = useUpdateProjectSubscription();
  const deleteSubscriptionMutation = useDeleteProjectSubscription();

  // 当前项目的订阅
  const currentSubscription = projectId 
    ? subscriptions?.find(sub => sub.projectId === projectId)
    : null;

  // 初始化表单数据
  useEffect(() => {
    if (currentSubscription) {
      setEnabledTypes(currentSubscription.notificationTypes);
      setDeliveryChannels(currentSubscription.deliveryChannels);
      setFrequency(currentSubscription.frequency);
    } else {
      // 默认值
      setEnabledTypes(['project_milestone_completed', 'project_deadline_reminder']);
      setDeliveryChannels(['sse']);
      setFrequency('immediate');
    }
  }, [currentSubscription]);

  // 保存设置
  const handleSave = async () => {
    if (!projectId) {
      toast({
        title: '错误',
        description: '请选择一个项目',
        status: 'error',
        duration: 3000,
      });
      return;
    }

    const subscriptionData: CreateSubscriptionRequest = {
      projectId,
      notificationTypes: enabledTypes,
      deliveryChannels,
      frequency,
    };

    try {
      if (currentSubscription) {
        // 更新现有订阅
        await updateSubscriptionMutation.mutateAsync({
          subscriptionId: currentSubscription.id,
          data: subscriptionData,
        });
      } else {
        // 创建新订阅
        await createSubscriptionMutation.mutateAsync({
          projectId,
          userId,
          data: subscriptionData,
        });
      }

      toast({
        title: '保存成功',
        description: '通知设置已更新',
        status: 'success',
        duration: 3000,
      });

      onClose?.();
    } catch (error) {
      toast({
        title: '保存失败',
        description: error instanceof Error ? error.message : '保存通知设置失败',
        status: 'error',
        duration: 3000,
      });
    }
  };

  // 删除订阅
  const handleDelete = async () => {
    if (!currentSubscription) return;

    try {
      await deleteSubscriptionMutation.mutateAsync({
        subscriptionId: currentSubscription.id,
        userId,
      });

      toast({
        title: '删除成功',
        description: '已取消项目通知订阅',
        status: 'success',
        duration: 3000,
      });

      // 重置表单
      setEnabledTypes([]);
      setDeliveryChannels(['sse']);
      setFrequency('immediate');

      onClose?.();
    } catch (error) {
      toast({
        title: '删除失败',
        description: error instanceof Error ? error.message : '删除订阅失败',
        status: 'error',
        duration: 3000,
      });
    }
  };

  if (isLoading) {
    return <Box>加载中...</Box>;
  }

  return (
    <VStack spacing={6} align="stretch">
      {/* 通知类型设置 */}
      <Card p={4}>
        <VStack align="stretch" spacing={4}>
          <Text fontSize="lg" fontWeight="semibold">
            通知类型
          </Text>
          <Text fontSize="sm" color="gray.600">
            选择您希望接收的通知类型
          </Text>
          
          <CheckboxGroup value={enabledTypes} onChange={(values) => setEnabledTypes(values as ProjectNotificationType[])}>
            <Stack spacing={3}>
              {notificationTypeOptions.map((option) => (
                <Box key={option.value}>
                  <Checkbox value={option.value}>
                    <VStack align="start" spacing={1}>
                      <Text fontWeight="medium">{option.label}</Text>
                      <Text fontSize="sm" color="gray.500">
                        {option.description}
                      </Text>
                    </VStack>
                  </Checkbox>
                </Box>
              ))}
            </Stack>
          </CheckboxGroup>
        </VStack>
      </Card>

      {/* 投递渠道设置 */}
      <Card p={4}>
        <VStack align="stretch" spacing={4}>
          <Text fontSize="lg" fontWeight="semibold">
            投递渠道
          </Text>
          <Text fontSize="sm" color="gray.600">
            选择接收通知的方式
          </Text>
          
          <CheckboxGroup value={deliveryChannels} onChange={(values) => setDeliveryChannels(values as NotificationChannel[])}>
            <Stack spacing={3}>
              {deliveryChannelOptions.map((option) => (
                <Box key={option.value}>
                  <Checkbox 
                    value={option.value}
                    isDisabled={option.value === 'sms' || option.value === 'push'}
                  >
                    <VStack align="start" spacing={1}>
                      <Text fontWeight="medium">{option.label}</Text>
                      <Text fontSize="sm" color="gray.500">
                        {option.description}
                      </Text>
                    </VStack>
                  </Checkbox>
                </Box>
              ))}
            </Stack>
          </CheckboxGroup>
        </VStack>
      </Card>

      {/* 频率设置 */}
      <Card p={4}>
        <VStack align="stretch" spacing={4}>
          <Text fontSize="lg" fontWeight="semibold">
            通知频率
          </Text>
          
          <FormControl>
            <FormLabel>发送频率</FormLabel>
            <Select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as NotificationFrequency)}
            >
              {frequencyOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label} - {option.description}
                </option>
              ))}
            </Select>
          </FormControl>
        </VStack>
      </Card>

      {/* 静默时间设置 */}
      <Card p={4}>
        <VStack align="stretch" spacing={4}>
          <Text fontSize="lg" fontWeight="semibold">
            静默时间
          </Text>
          
          <FormControl display="flex" alignItems="center">
            <FormLabel htmlFor="quiet-hours" mb="0">
              启用静默时间
            </FormLabel>
            <Switch
              id="quiet-hours"
              isChecked={quietHours.enabled}
              onChange={(e) => setQuietHours(prev => ({ ...prev, enabled: e.target.checked }))}
            />
          </FormControl>

          {quietHours.enabled && (
            <SimpleGrid columns={2} spacing={4}>
              <FormControl>
                <FormLabel>开始时间</FormLabel>
                <Input
                  type="time"
                  value={quietHours.start}
                  onChange={(e) => setQuietHours(prev => ({ ...prev, start: e.target.value }))}
                />
              </FormControl>
              <FormControl>
                <FormLabel>结束时间</FormLabel>
                <Input
                  type="time"
                  value={quietHours.end}
                  onChange={(e) => setQuietHours(prev => ({ ...prev, end: e.target.value }))}
                />
              </FormControl>
            </SimpleGrid>
          )}
        </VStack>
      </Card>

      {/* 操作按钮 */}
      <HStack justify="space-between">
        <Box>
          {currentSubscription && (
            <Button
              colorScheme="red"
              variant="ghost"
              onClick={handleDelete}
              isLoading={deleteSubscriptionMutation.isPending}
            >
              取消订阅
            </Button>
          )}
        </Box>
        
        <HStack spacing={3}>
          <Button variant="ghost" onClick={onClose}>
            取消
          </Button>
          <Button
            colorScheme="blue"
            onClick={handleSave}
            isLoading={createSubscriptionMutation.isPending || updateSubscriptionMutation.isPending}
            isDisabled={enabledTypes.length === 0 || deliveryChannels.length === 0}
          >
            保存设置
          </Button>
        </HStack>
      </HStack>

      {/* 提示信息 */}
      {enabledTypes.length === 0 && (
        <Alert status="warning">
          <AlertIcon />
          请至少选择一种通知类型
        </Alert>
      )}
    </VStack>
  );
};