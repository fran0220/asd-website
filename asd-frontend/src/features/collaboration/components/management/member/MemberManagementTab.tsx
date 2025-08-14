import {
  chakra,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  Input,
  Select,
  InputGroup,
  InputLeftElement,
  Box,
  Spinner,
  Alert
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC, useState, useMemo } from "react";
import { FiSearch, FiUserPlus, FiUsers } from "react-icons/fi";
import { MemberList } from "./MemberList";
import type { MemberWithUser } from "../types";

interface MemberManagementTabProps extends HTMLChakraProps<"div"> {
  organizationId: string;
  members?: MemberWithUser[];
  isLoading?: boolean;
  error?: Error | null;
  currentUserRole?: 'owner' | 'admin' | 'member';
  onInviteMember?: () => void;
  onUpdateMemberRole?: (memberId: string, newRole: 'admin' | 'member') => void;
  onRemoveMember?: (memberId: string) => void;
  pendingActions?: Set<string>;
}

const MemberManagementTab: FC<MemberManagementTabProps> = (props) => {
  const {
    organizationId,
    members = [],
    isLoading = false,
    error = null,
    currentUserRole = 'member',
    onInviteMember,
    onUpdateMemberRole,
    onRemoveMember,
    pendingActions = new Set(),
    ...rest
  } = props;

  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<'all' | 'owner' | 'admin' | 'member'>('all');

  // Filter and search members
  const filteredMembers = useMemo(() => {
    let filtered = members;

    // Apply role filter
    if (roleFilter !== 'all') {
      filtered = filtered.filter(member => member.role === roleFilter);
    }

    // Apply search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(member =>
        member.user.name.toLowerCase().includes(query) ||
        member.user.email.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [members, roleFilter, searchQuery]);

  // Check if user has management permissions
  const canManageMembers = currentUserRole === 'owner' || currentUserRole === 'admin';

  // Loading state
  if (isLoading) {
    return (
      <Box textAlign="center" py="12" {...rest}>
        <VStack gap="4">
          <Spinner size="lg" color="blue.500" />
          <Text color="gray.500">加载成员列表...</Text>
        </VStack>
      </Box>
    );
  }

  // Error state
  if (error) {
    return (
      <Alert status="error" variant="subtle" rounded="md" {...rest}>
        <VStack align="start" gap="1">
          <Text fontWeight="600">加载失败</Text>
          <Text fontSize="sm">
            {error.message || '无法获取成员列表，请稍后重试'}
          </Text>
        </VStack>
      </Alert>
    );
  }

  return (
    <chakra.div {...rest}>
      <VStack align="stretch" gap="6">
        {/* Header */}
        <HStack justify="space-between" align="start">
          <VStack align="start" gap="1">
            <Heading as="h3" size="md" fontWeight="600">
              组织成员
            </Heading>
            <Text color="gray.600" fontSize="sm">
              管理组织成员和权限设置
            </Text>
          </VStack>

          {canManageMembers && (
            <Button
              colorPalette="blue"
              leftIcon={<FiUserPlus />}
              onClick={onInviteMember}
              size="sm"
            >
              邀请成员
            </Button>
          )}
        </HStack>

        {/* Filters and Search */}
        <VStack align="stretch" gap="4">
          <HStack gap="4" wrap="wrap">
            {/* Search Input */}
            <Box flex="1" minW="200px">
              <InputGroup>
                <InputLeftElement>
                  <FiSearch color="var(--chakra-colors-gray-400)" />
                </InputLeftElement>
                <Input
                  placeholder="搜索成员姓名或邮箱..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </InputGroup>
            </Box>

            {/* Role Filter */}
            <Select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as typeof roleFilter)}
              w="180px"
            >
              <option value="all">所有角色</option>
              <option value="owner">组织者</option>
              <option value="admin">管理员</option>
              <option value="member">成员</option>
            </Select>
          </HStack>

          {/* Results Summary */}
          <HStack gap="2" color="gray.600" fontSize="sm">
            <FiUsers size="14" />
            <Text>
              共 {members.length} 名成员
              {filteredMembers.length !== members.length && (
                <>，显示 {filteredMembers.length} 项</>
              )}
            </Text>
          </HStack>
        </VStack>

        {/* Member List */}
        <Box>
          <MemberList
            members={filteredMembers}
            currentUserRole={currentUserRole}
            onUpdateMemberRole={onUpdateMemberRole}
            onRemoveMember={onRemoveMember}
            pendingActions={pendingActions}
            emptyStateMessage={
              searchQuery || roleFilter !== 'all' 
                ? "未找到匹配的成员" 
                : "组织暂无成员"
            }
            emptyStateDescription={
              searchQuery || roleFilter !== 'all'
                ? "尝试调整搜索条件或筛选设置"
                : canManageMembers 
                ? "点击「邀请成员」按钮开始添加组织成员"
                : "等待管理员邀请更多成员加入组织"
            }
          />
        </Box>
      </VStack>
    </chakra.div>
  );
};

export { MemberManagementTab };