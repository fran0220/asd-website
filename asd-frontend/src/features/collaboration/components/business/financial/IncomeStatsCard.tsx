import {
  chakra,
  Card,
  CardBody,
  SimpleGrid,
  VStack,
  HStack,
  Text,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  StatArrow,
  Progress,
  Badge,
  Icon,
  Box
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";
import { 
  FiDollarSign, 
  FiTrendingUp, 
  FiCalendar, 
  FiCreditCard, 
  FiClock 
} from "react-icons/fi";
import type { EarningsOverview } from "../types";

interface IncomeStatsCardProps extends HTMLChakraProps<"div"> {
  earnings: EarningsOverview | null;
  isLoading?: boolean;
  period?: {
    startDate: Date;
    endDate: Date;
  };
}

const IncomeStatsCard: FC<IncomeStatsCardProps> = (props) => {
  const { 
    earnings, 
    isLoading = false, 
    period,
    ...rest 
  } = props;

  if (isLoading) {
    return (
      <chakra.div {...rest}>
        <Card variant="outline" w="full">
          <CardBody>
            <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} gap="6">
              {Array.from({ length: 4 }).map((_, i) => (
                <VStack key={i} align="start" gap="2">
                  <Box bg="gray.200" h="4" w="20" rounded="md" />
                  <Box bg="gray.200" h="8" w="16" rounded="md" />
                  <Box bg="gray.200" h="3" w="24" rounded="md" />
                </VStack>
              ))}
            </SimpleGrid>
          </CardBody>
        </Card>
      </chakra.div>
    );
  }

  if (!earnings) {
    return (
      <chakra.div {...rest}>
        <Card variant="outline" w="full">
          <CardBody>
            <VStack align="center" py="8" gap="3">
              <FiDollarSign size="48" color="var(--chakra-colors-gray-400)" />
              <Text color="gray.600" fontSize="lg" fontWeight="semibold">
                暂无收入数据
              </Text>
              <Text color="gray.500" fontSize="sm">
                数据正在加载或暂无收入记录
              </Text>
            </VStack>
          </CardBody>
        </Card>
      </chakra.div>
    );
  }

  // Calculate growth rate (mock calculation)
  const previousMonthEarnings = earnings.totalEarnings - earnings.thisMonthEarnings;
  const growthRate = previousMonthEarnings > 0 
    ? ((earnings.thisMonthEarnings - previousMonthEarnings) / previousMonthEarnings) * 100
    : 0;

  const completionRate = earnings.totalEarnings > 0 
    ? (earnings.thisMonthEarnings / earnings.totalEarnings) * 100
    : 0;

  return (
    <chakra.div {...rest}>
      <Card variant="outline" w="full">
        <CardBody>
          <VStack align="start" gap="6">
            {/* Header */}
            <HStack justify="space-between" w="full">
              <VStack align="start" gap="1">
                <Text fontSize="lg" fontWeight="semibold" color="gray.800">
                  收入统计概览
                </Text>
                {period && (
                  <HStack gap="1" color="gray.600">
                    <Icon as={FiCalendar} boxSize="4" />
                    <Text fontSize="sm">
                      {format(period.startDate, 'yyyy-MM-dd', { locale: zhCN })} 
                      至 
                      {format(period.endDate, 'yyyy-MM-dd', { locale: zhCN })}
                    </Text>
                  </HStack>
                )}
              </VStack>
              
              <Badge 
                variant="subtle" 
                colorPalette={growthRate >= 0 ? "green" : "red"} 
                size="sm"
              >
                {growthRate >= 0 ? '+' : ''}{growthRate.toFixed(1)}%
              </Badge>
            </HStack>

            {/* Stats Grid */}
            <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} gap="6" w="full">
              {/* Total Earnings */}
              <Stat>
                <HStack gap="2" mb="1">
                  <Icon as={FiDollarSign} boxSize="5" color="green.500" />
                  <StatLabel fontSize="sm" color="gray.600">
                    总收入
                  </StatLabel>
                </HStack>
                <StatNumber fontSize="2xl" fontWeight="bold" color="green.600">
                  ¥{earnings.totalEarnings.toFixed(2)}
                </StatNumber>
                <StatHelpText fontSize="xs">
                  <StatArrow type={growthRate >= 0 ? "increase" : "decrease"} />
                  较上月 {Math.abs(growthRate).toFixed(1)}%
                </StatHelpText>
              </Stat>

              {/* This Month Earnings */}
              <Stat>
                <HStack gap="2" mb="1">
                  <Icon as={FiTrendingUp} boxSize="5" color="blue.500" />
                  <StatLabel fontSize="sm" color="gray.600">
                    本月收入
                  </StatLabel>
                </HStack>
                <StatNumber fontSize="2xl" fontWeight="bold" color="blue.600">
                  ¥{earnings.thisMonthEarnings.toFixed(2)}
                </StatNumber>
                <StatHelpText fontSize="xs">
                  <Progress 
                    value={completionRate} 
                    size="sm" 
                    colorPalette="blue"
                    rounded="full"
                    mt="1"
                  />
                  占总收入 {completionRate.toFixed(1)}%
                </StatHelpText>
              </Stat>

              {/* Pending Earnings */}
              <Stat>
                <HStack gap="2" mb="1">
                  <Icon as={FiClock} boxSize="5" color="orange.500" />
                  <StatLabel fontSize="sm" color="gray.600">
                    待结算收入
                  </StatLabel>
                </HStack>
                <StatNumber fontSize="2xl" fontWeight="bold" color="orange.600">
                  ¥{earnings.pendingEarnings.toFixed(2)}
                </StatNumber>
                <StatHelpText fontSize="xs">
                  等待结算中
                </StatHelpText>
              </Stat>

              {/* Transaction Stats */}
              <Stat>
                <HStack gap="2" mb="1">
                  <Icon as={FiCreditCard} boxSize="5" color="purple.500" />
                  <StatLabel fontSize="sm" color="gray.600">
                    交易统计
                  </StatLabel>
                </HStack>
                <StatNumber fontSize="2xl" fontWeight="bold" color="purple.600">
                  {earnings.completedTransactions}
                </StatNumber>
                <StatHelpText fontSize="xs">
                  笔交易完成
                </StatHelpText>
              </Stat>
            </SimpleGrid>

            {/* Additional Metrics */}
            <HStack 
              justify="space-between" 
              w="full" 
              p="4" 
              bg="gray.50" 
              rounded="md"
            >
              <VStack align="start" gap="1">
                <Text fontSize="sm" color="gray.600" fontWeight="medium">
                  平均交易金额
                </Text>
                <Text fontSize="lg" fontWeight="semibold" color="gray.800">
                  ¥{earnings.averageTransactionAmount.toFixed(2)}
                </Text>
              </VStack>
              
              <VStack align="end" gap="1">
                <Text fontSize="sm" color="gray.600" fontWeight="medium">
                  总交易次数
                </Text>
                <Text fontSize="lg" fontWeight="semibold" color="gray.800">
                  {earnings.completedTransactions} 笔
                </Text>
              </VStack>
            </HStack>
          </VStack>
        </CardBody>
      </Card>
    </chakra.div>
  );
};

export { IncomeStatsCard };