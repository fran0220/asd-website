import { 
  chakra, 
  SimpleGrid, 
  HStack, 
  VStack, 
  Card, 
  Badge,
  Button,
  Text,
  Alert
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FaEye, FaDownload } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import type { AnalysisResultItem } from "@/services/analysisResultsService";

interface FilterState {
  searchQuery: string;
  typeFilter: string;
  childFilter: string;
  riskFilter: string;
}

interface AnalysisResultsGridProps extends HTMLChakraProps<"div"> {
  results: AnalysisResultItem[];
  total: number;
  isLoading: boolean;
  filters: FilterState;
}

const AnalysisResultsGrid: FC<AnalysisResultsGridProps> = ({ 
  results, 
  total, 
  isLoading, 
  filters, 
  ...rest 
}) => {
  const navigate = useNavigate();

  const handleViewDetails = (result: AnalysisResultItem) => {
    if (result.type === 'scale') {
      navigate(`/scale-assessment/results`, { 
        state: { analysisId: result.id }
      });
    } else {
      navigate(`/multimodal-analysis/results`, { 
        state: { analysisId: result.id }
      });
    }
  };

  const getRiskLevelColor = (level: string) => {
    switch (level) {
      case 'low': return 'green';
      case 'moderate': return 'yellow';
      case 'high': return 'red';
      default: return 'gray';
    }
  };

  const getRiskLevelText = (level: string) => {
    switch (level) {
      case 'low': return '低风险';
      case 'moderate': return '中等风险';
      case 'high': return '高风险';
      default: return '未知';
    }
  };

  const getTypeText = (type: string) => {
    switch (type) {
      case 'scale': return '量表测评';
      case 'multimodal': return '多模态分析';
      default: return '未知';
    }
  };

  if (results.length === 0 && !isLoading) {
    return (
      <Alert.Root variant="subtle" colorPalette="blue" {...rest}>
        <Alert.Content>
          <Alert.Title>暂无分析结果</Alert.Title>
          <Alert.Description>
            {filters.searchQuery || filters.typeFilter !== "all" || filters.childFilter !== "all" || filters.riskFilter !== "all"
              ? "没有找到符合筛选条件的结果，请尝试调整筛选条件"
              : "您还没有完成任何分析，去功能页面开始第一次评估吧！"}
          </Alert.Description>
        </Alert.Content>
      </Alert.Root>
    );
  }

  return (
    <chakra.div {...rest}>
      <chakra.div mb="4">
        <Text color="gray.600" fontSize="sm">
          找到 {total} 条结果
        </Text>
      </chakra.div>

      <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap="6" flex="1">
        {results.map((result) => (
          <Card.Root 
            key={result.id}
            cursor="pointer"
            transition="transform 0.2s, box-shadow 0.2s"
            _hover={{
              transform: "translateY(-2px)",
              shadow: "md"
            }}
          >
            <Card.Header>
              <HStack justify="space-between" align="flex-start">
                <VStack align="flex-start" gap="1">
                  <Badge 
                    variant="subtle" 
                    colorPalette={result.type === 'scale' ? 'blue' : 'purple'}
                    size="sm"
                  >
                    {getTypeText(result.type)}
                  </Badge>
                  <Card.Title fontSize="lg">{result.title}</Card.Title>
                </VStack>
                <Badge
                  variant="solid"
                  colorPalette={getRiskLevelColor(result.riskLevel)}
                  size="sm"
                >
                  {getRiskLevelText(result.riskLevel)}
                </Badge>
              </HStack>
            </Card.Header>

            <Card.Body pt="0">
              <VStack align="flex-start" gap="2">
                <Text fontSize="sm" color="gray.600">
                  儿童：{result.childProfile.name}
                </Text>
                <Text fontSize="sm" color="gray.600">
                  日期：{new Date(result.analysisDate).toLocaleDateString()}
                </Text>
                <Text fontSize="sm" lineHeight="1.5">
                  {result.summary}
                </Text>
              </VStack>
            </Card.Body>

            <Card.Footer pt="0">
              <HStack gap="2" width="100%">
                <Button
                  variant="outline"
                  size="sm"
                  flex="1"
                  leftIcon={<FaEye />}
                  onClick={() => handleViewDetails(result)}
                >
                  查看详情
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={<FaDownload />}
                >
                  下载
                </Button>
              </HStack>
            </Card.Footer>
          </Card.Root>
        ))}
      </SimpleGrid>
    </chakra.div>
  );
};

export { AnalysisResultsGrid };