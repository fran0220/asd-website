import {
  chakra,
  VStack,
  HStack,
  Text,
  Box,
  Card,
  CardBody,
  CardHeader,
  SimpleGrid,
  Progress,
  Divider,
  Badge,
  Button,
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Skeleton,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  useColorModeValue
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useMemo } from "react";
import { 
  FiPieChart, 
  FiBarChart3, 
  FiTrendingUp, 
  FiDollarSign,
  FiCalendar,
  FiUser,
  FiBook,
  FiFilter
} from "react-icons/fi";
import type { EarningsDetail, EarningsOverview } from "../types";

interface EarningsByCategory {
  categoryName: string;
  amount: number;
  percentage: number;
  transactionCount: number;
  averageAmount: number;
  color: string;
}

interface EarningsByPeriod {
  period: string;
  amount: number;
  transactionCount: number;
  growth: number;
}

interface EarningsBreakdownProps extends HTMLChakraProps<"div"> {
  organizationId: string;
  earningsOverview?: EarningsOverview;
  earningsDetails: EarningsDetail[];
  isLoading?: boolean;
  error?: Error | null;
  onFilterChange?: (filters: any) => void;
  showCharts?: boolean;
  period?: 'week' | 'month' | 'quarter' | 'year';
}

const EarningsBreakdown: FC<EarningsBreakdownProps> = (props) => {
  const {
    organizationId,
    earningsOverview,
    earningsDetails,
    isLoading = false,
    error = null,
    onFilterChange,
    showCharts = true,
    period = 'month',
    ...rest
  } = props;

  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.600');

  // Process earnings data for breakdown analysis
  const breakdownData = useMemo(() => {
    if (!earningsDetails.length) {
      return {
        byStatus: [],
        byCourse: [],
        byTimeframe: [],
        totalStats: {
          totalAmount: 0,
          averageAmount: 0,
          transactionCount: 0
        }
      };
    }

    const totalAmount = earningsDetails.reduce((sum, earning) => sum + earning.netEarnings, 0);
    const totalTransactions = earningsDetails.length;
    const averageAmount = totalTransactions > 0 ? totalAmount / totalTransactions : 0;

    // Breakdown by status
    const statusBreakdown = earningsDetails.reduce((acc, earning) => {
      const existing = acc.find(item => item.categoryName === earning.status);
      if (existing) {
        existing.amount += earning.netEarnings;
        existing.transactionCount += 1;
      } else {
        acc.push({
          categoryName: earning.status,
          amount: earning.netEarnings,
          percentage: 0,
          transactionCount: 1,
          averageAmount: earning.netEarnings,
          color: earning.status === 'paid' ? 'green.500' : earning.status === 'pending' ? 'orange.500' : 'blue.500'
        });
      }
      return acc;
    }, [] as EarningsByCategory[]);

    // Calculate percentages for status
    statusBreakdown.forEach(item => {
      item.percentage = (item.amount / totalAmount) * 100;
      item.averageAmount = item.amount / item.transactionCount;
    });

    // Breakdown by course
    const courseBreakdown = earningsDetails.reduce((acc, earning) => {
      const courseName = earning.course.title;
      const existing = acc.find(item => item.categoryName === courseName);
      if (existing) {
        existing.amount += earning.netEarnings;
        existing.transactionCount += 1;
      } else {
        acc.push({
          categoryName: courseName,
          amount: earning.netEarnings,
          percentage: 0,
          transactionCount: 1,
          averageAmount: earning.netEarnings,
          color: `hsl(${Math.random() * 360}, 70%, 50%)`
        });
      }
      return acc;
    }, [] as EarningsByCategory[]);\n\n    // Calculate percentages and sort by amount\n    courseBreakdown.forEach(item => {\n      item.percentage = (item.amount / totalAmount) * 100;\n      item.averageAmount = item.amount / item.transactionCount;\n    });\n    courseBreakdown.sort((a, b) => b.amount - a.amount);\n\n    // Breakdown by time periods\n    const now = new Date();\n    const timeframes: EarningsByPeriod[] = [];\n\n    // Generate time periods based on selected period\n    const periodCount = period === 'week' ? 8 : period === 'month' ? 6 : period === 'quarter' ? 4 : 2;\n    \n    for (let i = periodCount - 1; i >= 0; i--) {\n      let periodStart: Date;\n      let periodEnd: Date;\n      let periodLabel: string;\n\n      if (period === 'week') {\n        periodStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (i * 7 + 6));\n        periodEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (i * 7));\n        periodLabel = `${periodStart.getMonth() + 1}/${periodStart.getDate()}`;\n      } else if (period === 'month') {\n        periodStart = new Date(now.getFullYear(), now.getMonth() - i, 1);\n        periodEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);\n        periodLabel = `${periodStart.getFullYear()}年${periodStart.getMonth() + 1}月`;\n      } else if (period === 'quarter') {\n        const quarterStart = Math.floor(now.getMonth() / 3) * 3;\n        periodStart = new Date(now.getFullYear(), quarterStart - (i * 3), 1);\n        periodEnd = new Date(now.getFullYear(), quarterStart - (i * 3) + 3, 0);\n        periodLabel = `Q${Math.floor(periodStart.getMonth() / 3) + 1} ${periodStart.getFullYear()}`;\n      } else {\n        periodStart = new Date(now.getFullYear() - i, 0, 1);\n        periodEnd = new Date(now.getFullYear() - i + 1, 0, 0);\n        periodLabel = `${periodStart.getFullYear()}年`;\n      }\n\n      const periodEarnings = earningsDetails.filter(earning => {\n        const earnedDate = new Date(earning.earnedAt);\n        return earnedDate >= periodStart && earnedDate <= periodEnd;\n      });\n\n      const periodAmount = periodEarnings.reduce((sum, earning) => sum + earning.netEarnings, 0);\n      const previousPeriodEarnings = i < periodCount - 1 ? timeframes[timeframes.length - 1]?.amount || 0 : 0;\n      const growth = previousPeriodEarnings > 0 ? ((periodAmount - previousPeriodEarnings) / previousPeriodEarnings) * 100 : 0;\n\n      timeframes.push({\n        period: periodLabel,\n        amount: periodAmount,\n        transactionCount: periodEarnings.length,\n        growth\n      });\n    }\n\n    return {\n      byStatus: statusBreakdown,\n      byCourse: courseBreakdown.slice(0, 10), // Top 10 courses\n      byTimeframe: timeframes,\n      totalStats: {\n        totalAmount,\n        averageAmount,\n        transactionCount: totalTransactions\n      }\n    };\n  }, [earningsDetails, period]);\n\n  const formatCurrency = (amount: number) => `¥${amount.toFixed(2)}`;\n  const formatPercentage = (percentage: number) => `${percentage.toFixed(1)}%`;\n\n  if (error) {\n    return (\n      <chakra.div {...rest}>\n        <Alert status=\"error\" variant=\"subtle\" rounded=\"lg\">\n          <AlertIcon />\n          <VStack align=\"start\" gap=\"1\">\n            <AlertTitle>加载收入分析失败</AlertTitle>\n            <AlertDescription>\n              {error.message || '无法获取收入分解数据，请稍后重试'}\n            </AlertDescription>\n          </VStack>\n        </Alert>\n      </chakra.div>\n    );\n  }\n\n  return (\n    <chakra.div {...rest}>\n      <VStack align=\"start\" gap=\"6\" w=\"full\">\n        {/* Header */}\n        <HStack justify=\"space-between\" w=\"full\" align=\"start\">\n          <VStack align=\"start\" gap=\"1\">\n            <HStack gap=\"2\">\n              <FiPieChart size=\"20\" />\n              <Text fontSize=\"xl\" fontWeight=\"bold\">\n                收入分解分析\n              </Text>\n            </HStack>\n            <Text fontSize=\"sm\" color=\"gray.600\">\n              详细的收入构成和趋势分析\n            </Text>\n          </VStack>\n\n          <Button\n            variant=\"outline\"\n            size=\"sm\"\n            leftIcon={<FiFilter />}\n            onClick={() => onFilterChange?.({})} // Placeholder for filter modal\n          >\n            筛选条件\n          </Button>\n        </HStack>\n\n        {/* Summary Stats */}\n        <SimpleGrid columns={{ base: 1, md: 3 }} gap=\"4\" w=\"full\">\n          <Card variant=\"outline\">\n            <CardBody textAlign=\"center\">\n              <Skeleton isLoaded={!isLoading}>\n                <VStack gap=\"2\">\n                  <FiDollarSign size=\"24\" color=\"var(--chakra-colors-green-500)\" />\n                  <Text fontSize=\"2xl\" fontWeight=\"bold\" color=\"green.600\">\n                    {formatCurrency(breakdownData.totalStats.totalAmount)}\n                  </Text>\n                  <Text fontSize=\"sm\" color=\"gray.600\">\n                    总收入\n                  </Text>\n                </VStack>\n              </Skeleton>\n            </CardBody>\n          </Card>\n\n          <Card variant=\"outline\">\n            <CardBody textAlign=\"center\">\n              <Skeleton isLoaded={!isLoading}>\n                <VStack gap=\"2\">\n                  <FiBarChart3 size=\"24\" color=\"var(--chakra-colors-blue-500)\" />\n                  <Text fontSize=\"2xl\" fontWeight=\"bold\" color=\"blue.600\">\n                    {formatCurrency(breakdownData.totalStats.averageAmount)}\n                  </Text>\n                  <Text fontSize=\"sm\" color=\"gray.600\">\n                    平均单笔\n                  </Text>\n                </VStack>\n              </Skeleton>\n            </CardBody>\n          </Card>\n\n          <Card variant=\"outline\">\n            <CardBody textAlign=\"center\">\n              <Skeleton isLoaded={!isLoading}>\n                <VStack gap=\"2\">\n                  <FiUser size=\"24\" color=\"var(--chakra-colors-purple-500)\" />\n                  <Text fontSize=\"2xl\" fontWeight=\"bold\" color=\"purple.600\">\n                    {breakdownData.totalStats.transactionCount}\n                  </Text>\n                  <Text fontSize=\"sm\" color=\"gray.600\">\n                    交易笔数\n                  </Text>\n                </VStack>\n              </Skeleton>\n            </CardBody>\n          </Card>\n        </SimpleGrid>\n\n        {/* Breakdown Tabs */}\n        <Card variant=\"outline\" w=\"full\">\n          <CardBody>\n            <Tabs variant=\"enclosed\" w=\"full\">\n              <TabList>\n                <Tab>\n                  <HStack gap=\"2\">\n                    <FiPieChart size=\"16\" />\n                    <Text>按状态</Text>\n                  </HStack>\n                </Tab>\n                <Tab>\n                  <HStack gap=\"2\">\n                    <FiBook size=\"16\" />\n                    <Text>按课程</Text>\n                  </HStack>\n                </Tab>\n                <Tab>\n                  <HStack gap=\"2\">\n                    <FiCalendar size=\"16\" />\n                    <Text>按时间</Text>\n                  </HStack>\n                </Tab>\n              </TabList>\n\n              <TabPanels>\n                {/* Status Breakdown */}\n                <TabPanel p=\"0\" pt=\"6\">\n                  <VStack align=\"start\" gap=\"4\" w=\"full\">\n                    {breakdownData.byStatus.map((item, index) => (\n                      <Box key={index} w=\"full\">\n                        <HStack justify=\"space-between\" mb=\"2\">\n                          <HStack gap=\"3\">\n                            <Box w=\"3\" h=\"3\" bg={item.color} rounded=\"full\" />\n                            <Text fontSize=\"sm\" fontWeight=\"medium\" textTransform=\"capitalize\">\n                              {item.categoryName === 'paid' ? '已结算' : \n                               item.categoryName === 'pending' ? '待结算' : \n                               item.categoryName === 'processing' ? '处理中' : item.categoryName}\n                            </Text>\n                          </HStack>\n                          <VStack align=\"end\" gap=\"0\">\n                            <Text fontSize=\"sm\" fontWeight=\"bold\">\n                              {formatCurrency(item.amount)}\n                            </Text>\n                            <Text fontSize=\"xs\" color=\"gray.500\">\n                              {formatPercentage(item.percentage)}\n                            </Text>\n                          </VStack>\n                        </HStack>\n                        <Skeleton isLoaded={!isLoading}>\n                          <Progress\n                            value={item.percentage}\n                            size=\"sm\"\n                            colorPalette={item.color.split('.')[0] as any}\n                            rounded=\"md\"\n                          />\n                        </Skeleton>\n                        <HStack justify=\"space-between\" mt=\"1\">\n                          <Text fontSize=\"xs\" color=\"gray.500\">\n                            {item.transactionCount} 笔交易\n                          </Text>\n                          <Text fontSize=\"xs\" color=\"gray.500\">\n                            平均 {formatCurrency(item.averageAmount)}\n                          </Text>\n                        </HStack>\n                      </Box>\n                    ))}\n                  </VStack>\n                </TabPanel>\n\n                {/* Course Breakdown */}\n                <TabPanel p=\"0\" pt=\"6\">\n                  <VStack align=\"start\" gap=\"4\" w=\"full\">\n                    {breakdownData.byCourse.length > 0 ? (\n                      breakdownData.byCourse.map((course, index) => (\n                        <Box key={index} w=\"full\">\n                          <HStack justify=\"space-between\" mb=\"2\">\n                            <HStack gap=\"3\" flex=\"1\">\n                              <Badge variant=\"subtle\" colorPalette=\"blue\" size=\"xs\">\n                                #{index + 1}\n                              </Badge>\n                              <Text fontSize=\"sm\" fontWeight=\"medium\" noOfLines={1} flex=\"1\">\n                                {course.categoryName}\n                              </Text>\n                            </HStack>\n                            <VStack align=\"end\" gap=\"0\">\n                              <Text fontSize=\"sm\" fontWeight=\"bold\">\n                                {formatCurrency(course.amount)}\n                              </Text>\n                              <Text fontSize=\"xs\" color=\"gray.500\">\n                                {formatPercentage(course.percentage)}\n                              </Text>\n                            </VStack>\n                          </HStack>\n                          <Skeleton isLoaded={!isLoading}>\n                            <Progress\n                              value={course.percentage}\n                              size=\"sm\"\n                              colorPalette=\"blue\"\n                              rounded=\"md\"\n                            />\n                          </Skeleton>\n                          <Text fontSize=\"xs\" color=\"gray.500\" mt=\"1\">\n                            {course.transactionCount} 笔交易 • 平均 {formatCurrency(course.averageAmount)}\n                          </Text>\n                        </Box>\n                      ))\n                    ) : (\n                      <Text fontSize=\"sm\" color=\"gray.500\" textAlign=\"center\" w=\"full\" py=\"8\">\n                        暂无课程收入数据\n                      </Text>\n                    )}\n                  </VStack>\n                </TabPanel>\n\n                {/* Time Breakdown */}\n                <TabPanel p=\"0\" pt=\"6\">\n                  <VStack align=\"start\" gap=\"4\" w=\"full\">\n                    {breakdownData.byTimeframe.map((timeframe, index) => (\n                      <HStack key={index} justify=\"space-between\" w=\"full\" p=\"3\" bg=\"gray.50\" rounded=\"md\">\n                        <VStack align=\"start\" gap=\"1\">\n                          <Text fontSize=\"sm\" fontWeight=\"medium\">\n                            {timeframe.period}\n                          </Text>\n                          <Text fontSize=\"xs\" color=\"gray.600\">\n                            {timeframe.transactionCount} 笔交易\n                          </Text>\n                        </VStack>\n                        \n                        <VStack align=\"end\" gap=\"1\">\n                          <Text fontSize=\"sm\" fontWeight=\"bold\">\n                            {formatCurrency(timeframe.amount)}\n                          </Text>\n                          {timeframe.growth !== 0 && (\n                            <HStack gap=\"1\">\n                              {timeframe.growth > 0 ? (\n                                <FiTrendingUp size=\"12\" color=\"var(--chakra-colors-green-500)\" />\n                              ) : (\n                                <FiTrendingUp size=\"12\" color=\"var(--chakra-colors-red-500)\" style={{ transform: 'rotate(180deg)' }} />\n                              )}\n                              <Text fontSize=\"xs\" color={timeframe.growth > 0 ? 'green.600' : 'red.600'}>\n                                {Math.abs(timeframe.growth).toFixed(1)}%\n                              </Text>\n                            </HStack>\n                          )}\n                        </VStack>\n                      </HStack>\n                    ))}\n                  </VStack>\n                </TabPanel>\n              </TabPanels>\n            </Tabs>\n          </CardBody>\n        </Card>\n      </VStack>\n    </chakra.div>\n  );\n};\n\nexport { EarningsBreakdown };"