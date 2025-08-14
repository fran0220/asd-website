import {
  chakra,
  Card,
  CardBody,
  CardHeader,
  VStack,
  HStack,
  Text,
  Box,
  Button,
  Select,
  Badge,
  SimpleGrid
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useState, useMemo } from "react";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";
import { FiBarChart2, FiTrendingUp, FiCalendar } from "react-icons/fi";
import type { EarningsDetail } from "../types";

interface EarningsChartProps extends HTMLChakraProps<"div"> {
  earnings: EarningsDetail[];
  isLoading?: boolean;
  period?: {
    startDate: Date;
    endDate: Date;
  };
}

interface ChartData {
  period: string;
  amount: number;
  count: number;
}

const EarningsChart: FC<EarningsChartProps> = (props) => {
  const { 
    earnings, 
    isLoading = false, 
    period,
    ...rest 
  } = props;

  const [chartType, setChartType] = useState<'monthly' | 'weekly' | 'daily'>('monthly');

  // Generate chart data based on earnings
  const chartData = useMemo(() => {
    if (!earnings || earnings.length === 0) return [];

    const groupedData: Record<string, ChartData> = {};

    earnings.forEach(earning => {
      let periodKey: string;
      
      switch (chartType) {
        case 'daily':
          periodKey = format(earning.earnedAt, 'MM-dd', { locale: zhCN });
          break;
        case 'weekly':
          // Group by week
          const weekStart = new Date(earning.earnedAt);
          weekStart.setDate(weekStart.getDate() - weekStart.getDay());
          periodKey = format(weekStart, 'MM-dd', { locale: zhCN }) + '周';
          break;
        case 'monthly':
        default:
          periodKey = format(earning.earnedAt, 'yyyy-MM', { locale: zhCN });
          break;
      }

      if (!groupedData[periodKey]) {
        groupedData[periodKey] = {
          period: periodKey,
          amount: 0,
          count: 0
        };
      }

      groupedData[periodKey].amount += earning.netEarnings;
      groupedData[periodKey].count += 1;
    });

    return Object.values(groupedData).sort((a, b) => 
      a.period.localeCompare(b.period)
    );
  }, [earnings, chartType]);

  const maxAmount = Math.max(...chartData.map(d => d.amount), 0);
  const totalEarnings = chartData.reduce((sum, d) => sum + d.amount, 0);
  const avgEarnings = chartData.length > 0 ? totalEarnings / chartData.length : 0;

  if (isLoading) {
    return (
      <chakra.div {...rest}>
        <Card variant="outline" w="full">
          <CardBody>
            <VStack gap="4" py="8">
              <Box bg="gray.200" h="200px" w="full" rounded="md" />
              <Text color="gray.500">加载图表数据中...</Text>
            </VStack>
          </CardBody>
        </Card>
      </chakra.div>
    );
  }

  if (chartData.length === 0) {
    return (
      <chakra.div {...rest}>
        <Card variant="outline" w="full">
          <CardBody>
            <VStack gap="4" py="8" textAlign="center">
              <FiBarChart2 size="48" color="var(--chakra-colors-gray-400)" />
              <VStack gap="2">
                <Text fontWeight="600" fontSize="lg" color="gray.600">
                  暂无图表数据
                </Text>
                <Text color="gray.500" fontSize="sm">
                  当前时间段内没有收入记录
                </Text>
              </VStack>
            </VStack>
          </CardBody>
        </Card>
      </chakra.div>
    );
  }

  return (
    <chakra.div {...rest}>
      <Card variant="outline" w="full">
        <CardHeader>
          <HStack justify="space-between" align="center" w="full">
            <VStack align="start" gap="1">
              <HStack gap="2">
                <FiTrendingUp size="20" color="var(--chakra-colors-green-500)" />
                <Text fontSize="lg" fontWeight="semibold" color="gray.800">
                  收入趋势图
                </Text>
              </HStack>
              {period && (
                <HStack gap="1" color="gray.600">
                  <FiCalendar size="14" />
                  <Text fontSize="sm">
                    {format(period.startDate, 'yyyy-MM-dd', { locale: zhCN })} 
                    至 
                    {format(period.endDate, 'yyyy-MM-dd', { locale: zhCN })}
                  </Text>
                </HStack>
              )}
            </VStack>
            
            <Select
              size="sm"
              value={chartType}
              onChange={(e) => setChartType(e.target.value as any)}
              maxW="120px"
              bg="white"
            >
              <option value="monthly">按月</option>
              <option value="weekly">按周</option>
              <option value="daily">按日</option>
            </Select>
          </HStack>
        </CardHeader>

        <CardBody>
          <VStack gap="6">
            {/* Chart Summary Stats */}
            <SimpleGrid columns={{ base: 1, md: 3 }} gap="4" w="full">
              <Box textAlign="center" p="3" bg="green.50" rounded="md">
                <Text fontSize="sm" color="green.700" fontWeight="medium">
                  总收入
                </Text>
                <Text fontSize="xl" fontWeight="bold" color="green.800">
                  ¥{totalEarnings.toFixed(2)}
                </Text>
              </Box>
              
              <Box textAlign="center" p="3" bg="blue.50" rounded="md">
                <Text fontSize="sm" color="blue.700" fontWeight="medium">
                  平均{chartType === 'monthly' ? '月' : chartType === 'weekly' ? '周' : '日'}收入
                </Text>
                <Text fontSize="xl" fontWeight="bold" color="blue.800">
                  ¥{avgEarnings.toFixed(2)}
                </Text>
              </Box>
              
              <Box textAlign="center" p="3" bg="purple.50" rounded="md">
                <Text fontSize="sm" color="purple.700" fontWeight="medium">
                  数据点
                </Text>
                <Text fontSize="xl" fontWeight="bold" color="purple.800">
                  {chartData.length} 个
                </Text>
              </Box>
            </SimpleGrid>

            {/* Simple Bar Chart */}
            <Box w="full" p="4" bg="gray.50" rounded="md">
              <VStack gap="4" w="full">
                <Text fontSize="sm" color="gray.600" fontWeight="medium">
                  {chartType === 'monthly' ? '月度' : chartType === 'weekly' ? '周度' : '日度'}收入分布
                </Text>
                
                <VStack gap="3" w="full">
                  {chartData.map((data, index) => {
                    const percentage = maxAmount > 0 ? (data.amount / maxAmount) * 100 : 0;
                    
                    return (
                      <HStack key={index} w="full" gap="4">
                        <Text fontSize="sm" minW="60px" color="gray.700">
                          {data.period}
                        </Text>
                        
                        <Box flex="1" position="relative">
                          <Box
                            h="24px"
                            bg="green.100"
                            rounded="md"
                            position="relative"
                            overflow="hidden"
                          >
                            <Box
                              h="full"
                              bg="green.500"
                              rounded="md"
                              w={`${percentage}%`}
                              transition="width 0.3s ease"
                            />
                          </Box>
                        </Box>
                        
                        <VStack align="end" gap="0" minW="80px">
                          <Text fontSize="sm" fontWeight="semibold" color="green.600">
                            ¥{data.amount.toFixed(0)}
                          </Text>
                          <Badge size="xs" variant="subtle" colorPalette="green">
                            {data.count} 笔
                          </Badge>
                        </VStack>
                      </HStack>
                    );
                  })}
                </VStack>
              </VStack>
            </Box>

            {/* Chart Legend/Instructions */}
            <Box w="full" p="3" bg="blue.50" rounded="md" borderColor="blue.200" borderWidth="1px">
              <HStack gap="2">
                <FiBarChart2 size="16" color="var(--chakra-colors-blue-600)" />
                <VStack align="start" gap="1" flex="1">
                  <Text fontSize="sm" fontWeight="medium" color="blue.800">
                    图表说明
                  </Text>
                  <Text fontSize="xs" color="blue.700">
                    • 绿色条形表示{chartType === 'monthly' ? '每月' : chartType === 'weekly' ? '每周' : '每日'}净收入金额
                    • 标签显示具体金额和交易笔数
                    • 切换时间维度查看不同粒度的收入趋势
                  </Text>
                </VStack>
              </HStack>
            </Box>
          </VStack>
        </CardBody>
      </Card>
    </chakra.div>
  );
};

export { EarningsChart };