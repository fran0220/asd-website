import {
  chakra,
  VStack,
  HStack,
  Text,
  Box,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Badge,
  useToast,
  Button,
  Input,
  InputGroup,
  InputLeftElement
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useState, useCallback } from "react";
import { FiBarChart2, FiFileText, FiTrendingUp, FiCalendar } from "react-icons/fi";
import type { EarningsOverview, EarningsDetail, EarningsFilter } from "../types";
import { IncomeStatsCard } from "./IncomeStatsCard";
import { IncomeDetailsList } from "./IncomeDetailsList";
import { EarningsChart } from "./EarningsChart";
import { useGetEarnings, useGetEarningsDetails, useExportFinancialData } from "../api";
import { useFinancialActions, useFinancialFilters } from "../store/workspaceStore";

interface ProfessionalIncomeViewProps extends HTMLChakraProps<"div"> {
  organizationId: string;
  currentUserId: string;
}

const ProfessionalIncomeView: FC<ProfessionalIncomeViewProps> = (props) => {
  const { organizationId, currentUserId, ...rest } = props;
  const toast = useToast();

  // Store hooks
  const { earningsFilter } = useFinancialFilters();
  const { setEarningsFilter } = useFinancialActions();
  
  // Initialize filter with default date range if empty
  const defaultFilter: EarningsFilter = {
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    endDate: new Date(),
    ...earningsFilter
  };
  
  // API hooks
  const { 
    data: earningsOverview, 
    isLoading: isOverviewLoading, 
    error: overviewError,
    refetch: refetchOverview 
  } = useGetEarnings(organizationId, currentUserId);
  
  const { 
    data: earningsDetails = [], 
    isLoading: isDetailsLoading, 
    error: detailsError,
    refetch: refetchDetails 
  } = useGetEarningsDetails(organizationId, defaultFilter);
  
  const exportData = useExportFinancialData();
  
  // Local state for date inputs
  const [dateRange, setDateRange] = useState({
    startDate: defaultFilter.startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    endDate: defaultFilter.endDate || new Date()
  });

  // Handlers
  const handleFilterChange = useCallback((newFilter: EarningsFilter) => {
    setEarningsFilter(newFilter);
    toast({
      title: "筛选已更新",
      description: "收入数据正在重新加载",
      status: "info",
      duration: 2000,
      isClosable: true,
    });
  }, [setEarningsFilter, toast]);

  const handleRefreshEarnings = useCallback(async () => {
    try {
      await Promise.all([refetchOverview(), refetchDetails()]);
      toast({
        title: "刷新完成",
        description: "收入数据已更新",
        status: "success",
        duration: 2000,
        isClosable: true,
      });
    } catch (error) {
      toast({
        title: "刷新失败",
        description: "无法刷新收入数据，请稍后重试",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  }, [refetchOverview, refetchDetails, toast]);

  const handleExportEarnings = useCallback(async () => {
    try {
      await exportData.mutateAsync({
        organizationId,
        type: 'earnings',
        filters: { instructorId: currentUserId, ...defaultFilter }
      });
      
      toast({
        title: "导出成功",
        description: "收入数据已导出并开始下载",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      toast({
        title: "导出失败",
        description: "无法导出收入数据，请稍后重试",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  }, [exportData, organizationId, currentUserId, defaultFilter, toast]);

  const handleViewEarningsDetails = useCallback((earningsId: string) => {
    // TODO: Implement earnings details modal
    toast({
      title: "查看详情",
      description: `收入 ${earningsId} 详情功能开发中`,
      status: "info",
      duration: 3000,
      isClosable: true,
    });
  }, [toast]);

  const handleDateRangeChange = useCallback((field: 'startDate' | 'endDate', value: string) => {
    const newDate = new Date(value);
    const newDateRange = {
      ...dateRange,
      [field]: newDate
    };
    setDateRange(newDateRange);
    
    // Update filter with new date range
    handleFilterChange({
      ...defaultFilter,
      [field]: newDate
    });
  }, [dateRange, defaultFilter, handleFilterChange]);

  return (
    <chakra.div {...rest}>
      <VStack align="start" gap="6" w="full">
        {/* Income Overview Card */}
        <IncomeStatsCard
          earnings={earningsOverview}
          isLoading={isOverviewLoading}
          period={dateRange}
        />

        {/* Date Range Filter */}
        <HStack gap="4" w="full" flexWrap="wrap">
          <HStack gap="2">
            <FiCalendar color="var(--chakra-colors-gray-600)" />
            <Text fontSize="sm" color="gray.600" fontWeight="medium">
              时间范围:
            </Text>
          </HStack>
          
          <InputGroup size="sm" maxW="180px">
            <InputLeftElement>
              <Text fontSize="xs" color="gray.500">从</Text>
            </InputLeftElement>
            <Input
              type="date"
              value={dateRange.startDate.toISOString().split('T')[0]}
              onChange={(e) => handleDateRangeChange('startDate', e.target.value)}
              bg="white"
              pl="8"
            />
          </InputGroup>
          
          <InputGroup size="sm" maxW="180px">
            <InputLeftElement>
              <Text fontSize="xs" color="gray.500">到</Text>
            </InputLeftElement>
            <Input
              type="date"
              value={dateRange.endDate.toISOString().split('T')[0]}
              onChange={(e) => handleDateRangeChange('endDate', e.target.value)}
              bg="white"
              pl="8"
            />
          </InputGroup>
        </HStack>

        {/* Income Management Tabs */}
        <Tabs variant="enclosed" size="md" w="full">
          <TabList>
            <Tab>
              <HStack gap="2">
                <FiBarChart2 size="16" />
                <Text>收入趋势</Text>
              </HStack>
            </Tab>
            
            <Tab>
              <HStack gap="2">
                <FiFileText size="16" />
                <Text>明细记录</Text>
                <Badge variant="subtle" size="xs" colorPalette="green">
                  {earningsDetails.length}
                </Badge>
              </HStack>
            </Tab>

            <Tab>
              <HStack gap="2">
                <FiTrendingUp size="16" />
                <Text>统计分析</Text>
              </HStack>
            </Tab>
          </TabList>

          <TabPanels>
            {/* Earnings Chart Tab */}
            <TabPanel p="0" pt="6">
              <EarningsChart
                earnings={earningsDetails}
                isLoading={isDetailsLoading}
                period={dateRange}
              />
            </TabPanel>

            {/* Income Details Tab */}
            <TabPanel p="0" pt="6">
              <IncomeDetailsList
                earnings={earningsDetails}
                isLoading={isDetailsLoading}
                error={detailsError}
                onRefresh={handleRefreshEarnings}
                onExportEarnings={handleExportEarnings}
                onViewEarningsDetails={handleViewEarningsDetails}
                onFilterChange={handleFilterChange}
              />
            </TabPanel>

            {/* Analytics Tab */}
            <TabPanel p="0" pt="6">
              <VStack gap="6" align="start" w="full">
                {/* Advanced Analytics Placeholder */}
                <Box 
                  p="12" 
                  border="2px dashed" 
                  borderColor="gray.200" 
                  rounded="lg"
                  textAlign="center"
                  w="full"
                >
                  <VStack gap="4">
                    <FiTrendingUp size="48" color="var(--chakra-colors-gray-400)" />
                    <VStack gap="2">
                      <Text fontWeight="600" fontSize="lg" color="gray.600">
                        高级统计分析
                      </Text>
                      <Text color="gray.500" fontSize="sm" maxW="md">
                        收入趋势分析、同期对比、预测模型等功能正在开发中
                      </Text>
                    </VStack>
                    <Button variant="outline" size="sm" isDisabled>
                      敬请期待
                    </Button>
                  </VStack>
                </Box>

                {/* Quick Stats Summary */}
                <IncomeStatsCard
                  earnings={earningsOverview}
                  isLoading={isOverviewLoading}
                  period={dateRange}
                />
              </VStack>
            </TabPanel>
          </TabPanels>
        </Tabs>
      </VStack>
    </chakra.div>
  );
};

export { ProfessionalIncomeView };