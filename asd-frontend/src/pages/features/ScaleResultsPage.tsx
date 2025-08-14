import { useState, useEffect } from "react";
import { chakra, Button, Card, SimpleGrid, Alert } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FaArrowLeft, FaDownload, FaSync } from "react-icons/fa";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { getScale } from "@/data/scales";
import type { ScaleResult } from "@/data/scales/types";
import { ScoringEngine } from "@/utils/scales/scoringEngine";
import { ScaleAnalysisResults } from "@/components/features/ScaleAnalysisResults";
import { ScaleAnalysisService, type ScaleAnalysisResponse } from "@/services/scaleAnalysisService";

interface ScaleResultsPageProps extends HTMLChakraProps<"div"> {}

const ScaleResultsPage: FC<ScaleResultsPageProps> = (props) => {
  const { scaleId } = useParams<{ scaleId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { ...rest } = props;

  const [result, setResult] = useState<ScaleResult | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<ScaleAnalysisResponse | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const scale = getScale(scaleId || "");

  useEffect(() => {
    // Get result from navigation state
    const stateResult = location.state?.result as ScaleResult;
    if (stateResult) {
      setResult(stateResult);
      // Trigger AI analysis
      fetchAiAnalysis(stateResult);
    }
  }, [location.state]);

  const fetchAiAnalysis = async (scaleResult: ScaleResult) => {
    setIsLoadingAi(true);
    setAiError(null);
    try {
      const analysis = await ScaleAnalysisService.submitAnalysis({
        scaleType: scaleResult.scaleId,
        responses: scaleResult.responses
      });
      setAiAnalysis(analysis);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'AI分析服务暂时不可用';
      setAiError(errorMessage);
      console.error('Error fetching AI analysis:', error);
    } finally {
      setIsLoadingAi(false);
    }
  };

  const handleBack = () => {
    navigate("/scale-assessment");
  };

  const handleRetry = () => {
    if (result) {
      fetchAiAnalysis(result);
    }
  };

  if (!scale || !result) {
    return (
      <chakra.div p="8" textAlign="center">
        <chakra.h1 fontSize="2xl" fontWeight="bold" mb="4">
          结果未找到
        </chakra.h1>
        <Button onClick={handleBack} leftIcon={<FaArrowLeft />}>
          返回量表中心
        </Button>
      </chakra.div>
    );
  }

  const scoreBreakdown = ScoringEngine.getScoreBreakdown(result);

  return (
    <chakra.div 
      display="flex"
      flexDirection="column"
      minH="100vh"
      p="8"
      {...rest}
    >
      {/* Header */}
      <chakra.div mb="6">
        <Button 
          variant="ghost" 
          leftIcon={<FaArrowLeft />}
          onClick={handleBack}
          mb="4"
        >
          返回量表中心
        </Button>
        
        <chakra.div textAlign="center" mb="6">
          <chakra.h1 fontSize="3xl" fontWeight="bold" mb="2">
            {scale.metadata.name} - 测评结果
          </chakra.h1>
          <chakra.p color="gray.600" fontSize="lg">
            完成时间：{result.completedAt.toLocaleString()}
          </chakra.p>
        </chakra.div>
      </chakra.div>

      {/* Results Grid */}
      <SimpleGrid columns={{ base: 1, xl: 2 }} gap="8" flex="1">
        {/* Original Assessment Results */}
        <Card.Root>
          <Card.Header>
            <Card.Title>原始测评结果</Card.Title>
            <Card.Description>
              基于量表标准计分规则计算的结果
            </Card.Description>
          </Card.Header>
          <Card.Body gap="4">
            {/* Score Breakdown */}
            <chakra.div>
              <chakra.h3 fontSize="lg" fontWeight="semibold" mb="3">
                得分详情
              </chakra.h3>
              {scoreBreakdown.map((score) => (
                <chakra.div 
                  key={score.name} 
                  display="flex" 
                  justifyContent="space-between" 
                  alignItems="center"
                  p="3"
                  bg="gray.50"
                  borderRadius="md"
                  mb="2"
                >
                  <chakra.span fontWeight="medium">{score.name}</chakra.span>
                  <chakra.div textAlign="right">
                    <chakra.div fontSize="lg" fontWeight="bold">
                      {score.score} / {score.maxScore}
                    </chakra.div>
                    <chakra.div fontSize="sm" color="gray.600">
                      {score.percentage}%
                    </chakra.div>
                  </chakra.div>
                </chakra.div>
              ))}
            </chakra.div>

            {/* Interpretations */}
            <chakra.div>
              <chakra.h3 fontSize="lg" fontWeight="semibold" mb="3">
                结果解释
              </chakra.h3>
              {result.interpretations.map((interpretation, index) => (
                <Alert.Root key={index} mb="4">
                  <Alert.Content>
                    <Alert.Title>{interpretation.level}</Alert.Title>
                    <Alert.Description>
                      {interpretation.description}
                    </Alert.Description>
                  </Alert.Content>
                </Alert.Root>
              ))}
            </chakra.div>

            {/* Recommendations */}
            {result.interpretations.length > 0 && (
              <chakra.div>
                <chakra.h3 fontSize="lg" fontWeight="semibold" mb="3">
                  建议事项
                </chakra.h3>
                <chakra.ul pl="4">
                  {result.interpretations[0].recommendations.map((rec, index) => (
                    <chakra.li key={index} mb="2" listStyleType="disc">
                      {rec}
                    </chakra.li>
                  ))}
                </chakra.ul>
              </chakra.div>
            )}
          </Card.Body>
        </Card.Root>

        {/* AI Analysis Results */}
        <Card.Root>
          <Card.Header>
            <Card.Title>AI深度分析报告</Card.Title>
            <Card.Description>
              人工智能提供的深度分析和专业建议
            </Card.Description>
          </Card.Header>
          <Card.Body>
            <ScaleAnalysisResults 
              analysis={aiAnalysis}
              isLoading={isLoadingAi}
              error={aiError}
              onRetry={handleRetry}
            />
          </Card.Body>
        </Card.Root>
      </SimpleGrid>

      {/* Actions */}
      <chakra.div display="flex" justifyContent="center" gap="4" mt="8">
        <Button variant="outline" leftIcon={<FaDownload />}>
          下载报告
        </Button>
        <Button colorPalette="blue" onClick={() => navigate("/scale-assessment")}>
          进行其他测评
        </Button>
      </chakra.div>
    </chakra.div>
  );
};

export { ScaleResultsPage };