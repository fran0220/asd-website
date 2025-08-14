import {
  chakra,
  VStack,
  HStack,
  Text,
  Spinner,
  Alert,
  AlertIcon,
  AlertDescription,
  Box,
  Button,
  Badge,
  Card,
  CardBody,
  Table,
  Tbody,
  Tr,
  Td,
  Thead,
  Th,
  Input,
  Select,
  InputGroup,
  InputLeftElement
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useState, useMemo } from "react";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";
import { FiRefreshCw, FiSearch, FiDownload, FiFilter } from "react-icons/fi";
import type { EarningsDetail, EarningsFilter } from "../types";

interface IncomeDetailsListProps extends HTMLChakraProps<"div"> {
  earnings: EarningsDetail[];
  isLoading?: boolean;
  error?: Error | null;
  onRefresh?: () => void;
  onExportEarnings?: () => void;
  onViewEarningsDetails?: (earningsId: string) => void;
  onFilterChange?: (filter: EarningsFilter) => void;
}

const IncomeDetailsList: FC<IncomeDetailsListProps> = (props) => {
  const { 
    earnings, 
    isLoading = false, 
    error = null,
    onRefresh,
    onExportEarnings,
    onViewEarningsDetails,
    onFilterChange,
    ...rest 
  } = props;

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'paid' | 'processing'>('all');

  // Filter earnings based on search and status
  const filteredEarnings = useMemo(() => {
    return earnings.filter(earning => {
      const matchesSearch = earning.course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           earning.parent.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || earning.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [earnings, searchTerm, statusFilter]);

  // Apply filter changes
  const handleFilterChange = (newFilter: Partial<EarningsFilter>) => {
    if (onFilterChange) {
      onFilterChange({
        status: statusFilter === 'all' ? undefined : statusFilter,
        ...newFilter
      });
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <chakra.div {...rest}>
        <Box textAlign="center" py="8">
          <VStack gap="3">
            <Spinner size="lg" color="green.500" />
            <Text color="gray.500">加载收入明细...</Text>
          </VStack>
        </Box>
      </chakra.div>
    );
  }

  // Error state
  if (error) {
    return (
      <chakra.div {...rest}>
        <Alert status="error" variant="subtle" rounded="md">
          <AlertIcon />
          <VStack align="start" gap="1" flex="1">
            <AlertDescription>
              {error.message || '无法加载收入明细，请稍后重试'}
            </AlertDescription>
            {onRefresh && (
              <Button
                size="sm"
                variant="outline"
                leftIcon={<FiRefreshCw />}
                onClick={onRefresh}
                mt="2"
              >
                重试
              </Button>
            )}
          </VStack>
        </Alert>
      </chakra.div>
    );
  }

  // Empty state
  if (earnings.length === 0) {
    return (
      <chakra.div {...rest}>
        <Box textAlign="center" py="12">
          <VStack gap="4">
            <FiDownload size="48" color="var(--chakra-colors-gray-400)" />
            <VStack gap="2">
              <Text fontWeight="600" fontSize="lg" color="gray.600">
                暂无收入记录
              </Text>
              <Text color="gray.500" fontSize="sm">
                您还没有任何收入记录
              </Text>
            </VStack>
            {onRefresh && (
              <Button
                variant="outline"
                leftIcon={<FiRefreshCw />}
                onClick={onRefresh}
                size="sm"
              >
                刷新
              </Button>
            )}
          </VStack>
        </Box>
      </chakra.div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <Badge colorPalette="green" variant="subtle" size="sm">已结算</Badge>;
      case 'pending':
        return <Badge colorPalette="orange" variant="subtle" size="sm">待结算</Badge>;
      case 'processing':
        return <Badge colorPalette="blue" variant="subtle" size="sm">处理中</Badge>;
      default:
        return <Badge colorPalette="gray" variant="subtle" size="sm">{status}</Badge>;
    }
  };

  const totalNetEarnings = filteredEarnings.reduce((sum, earning) => sum + earning.netEarnings, 0);
  const pendingEarnings = filteredEarnings.filter(e => e.status === 'pending').reduce((sum, earning) => sum + earning.netEarnings, 0);

  return (
    <chakra.div {...rest}>
      <VStack align="start" gap="6" w="full">
        {/* Header with Controls */}
        <HStack justify="space-between" align="center" w="full">
          <HStack gap="3">
            <Text fontSize="xl" fontWeight="600" color="gray.800">
              收入明细
            </Text>
            <Badge variant="subtle" colorPalette="green" size="sm">
              {filteredEarnings.length} 条记录
            </Badge>
          </HStack>
          
          <HStack gap="2">
            {onExportEarnings && (
              <Button
                size="sm"
                variant="outline"
                leftIcon={<FiDownload />}
                onClick={onExportEarnings}
              >
                导出
              </Button>
            )}
            
            {onRefresh && (
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<FiRefreshCw />}
                onClick={onRefresh}
              >
                刷新
              </Button>
            )}
          </HStack>
        </HStack>

        {/* Filters */}
        <HStack gap="4" w="full" flexWrap="wrap">
          <InputGroup size="sm" maxW="300px">
            <InputLeftElement>
              <FiSearch color="var(--chakra-colors-gray-400)" />
            </InputLeftElement>
            <Input
              placeholder="搜索课程或学员"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              bg="white"
            />
          </InputGroup>

          <HStack gap="2">
            <FiFilter color="var(--chakra-colors-gray-600)" />
            <Select
              size="sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              maxW="120px"
              bg="white"
            >
              <option value="all">全部状态</option>
              <option value="pending">待结算</option>
              <option value="paid">已结算</option>
              <option value="processing">处理中</option>
            </Select>
          </HStack>
        </HStack>

        {/* Summary Stats */}
        <HStack 
          justify="space-between" 
          w="full" 
          p="4" 
          bg="green.50" 
          rounded="md" 
          borderColor="green.200"
          borderWidth="1px"
        >
          <VStack align="start" gap="1">
            <Text fontSize="sm" color="green.700" fontWeight="medium">
              筛选结果净收入
            </Text>
            <Text fontSize="xl" fontWeight="bold" color="green.800">
              ¥{totalNetEarnings.toFixed(2)}
            </Text>
          </VStack>
          
          <VStack align="end" gap="1">
            <Text fontSize="sm" color="green.700" fontWeight="medium">
              待结算金额
            </Text>
            <Text fontSize="xl" fontWeight="bold" color="orange.600">
              ¥{pendingEarnings.toFixed(2)}
            </Text>
          </VStack>
        </HStack>

        {/* Income Details Table */}
        <Card variant="outline" w="full">
          <CardBody p="0">
            <Box overflowX="auto">
              <Table variant="simple" size="sm">
                <Thead>
                  <Tr bg="gray.50">
                    <Th>课程信息</Th>
                    <Th>学员</Th>
                    <Th isNumeric>订单金额</Th>
                    <Th isNumeric>平台抽成</Th>
                    <Th isNumeric>净收入</Th>
                    <Th>状态</Th>
                    <Th>收入时间</Th>
                    <Th>结算时间</Th>
                    <Th>操作</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {filteredEarnings.map((earning) => (
                    <Tr 
                      key={earning.id}
                      _hover={{ bg: "gray.50" }}
                      cursor="pointer"
                    >
                      <Td>
                        <VStack align="start" gap="1">
                          <Text fontWeight="medium" fontSize="sm" noOfLines={1}>
                            {earning.course.title}
                          </Text>
                          <Text fontSize="xs" color="gray.500">
                            订单 #{earning.orderId.slice(0, 8)}
                          </Text>
                        </VStack>
                      </Td>
                      
                      <Td>
                        <Text fontSize="sm" color="gray.700">
                          {earning.parent.name}
                        </Text>
                      </Td>
                      
                      <Td isNumeric>
                        <Text fontSize="sm" color="gray.800">
                          ¥{earning.amount.toFixed(2)}
                        </Text>
                      </Td>
                      
                      <Td isNumeric>
                        <Text fontSize="sm" color="red.600">
                          -¥{earning.commission.toFixed(2)}
                        </Text>
                      </Td>
                      
                      <Td isNumeric>
                        <Text fontWeight="semibold" color="green.600">
                          ¥{earning.netEarnings.toFixed(2)}
                        </Text>
                      </Td>
                      
                      <Td>
                        {getStatusBadge(earning.status)}
                      </Td>
                      
                      <Td>
                        <Text fontSize="sm" color="gray.600">
                          {format(earning.earnedAt, 'yyyy-MM-dd', { locale: zhCN })}
                        </Text>
                      </Td>
                      
                      <Td>
                        <Text fontSize="sm" color="gray.600">
                          {earning.settlementDate 
                            ? format(earning.settlementDate, 'yyyy-MM-dd', { locale: zhCN })
                            : '-'
                          }
                        </Text>
                      </Td>
                      
                      <Td>
                        {onViewEarningsDetails && (
                          <Button
                            size="xs"
                            variant="ghost"
                            onClick={() => onViewEarningsDetails(earning.id)}
                          >
                            详情
                          </Button>
                        )}
                      </Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            </Box>
          </CardBody>
        </Card>

        {/* No Results Message */}
        {filteredEarnings.length === 0 && earnings.length > 0 && (
          <Box textAlign="center" py="8">
            <VStack gap="3">
              <FiSearch size="32" color="var(--chakra-colors-gray-400)" />
              <Text color="gray.600" fontWeight="semibold">
                没有找到匹配的收入记录
              </Text>
              <Text color="gray.500" fontSize="sm">
                请尝试调整搜索条件或筛选器
              </Text>
            </VStack>
          </Box>
        )}
      </VStack>
    </chakra.div>
  );
};

export { IncomeDetailsList };