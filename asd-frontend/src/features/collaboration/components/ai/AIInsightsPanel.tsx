import {
  VStack,
  HStack,
  Heading,
  Text,
  Card,
  Button,
  Input,
  Badge,
  Wrap,
  WrapItem,
  Spinner,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useState } from "react";
import { FiBrain, FiMessageCircle, FiTrendingUp, FiAlertTriangle } from "react-icons/fi";
import { useAnalyzeCollaboration } from "../ai-insights";
import { getUserAIPermissions } from "../utils/privacyHelpers";
import { CollaborationInsightCard } from "./CollaborationInsightCard";
import { ActionableSuggestions } from "./ActionableSuggestions";
import { RiskAssessmentCard } from "./RiskAssessmentCard";
import type { 
  Organization,
  CollaborationAnalysisResponse,
  CollaborationInsightState 
} from "../types";

interface AIInsightsPanelProps extends HTMLChakraProps<"div"> {
  organizationId: string;
  organizationData: Organization;
  userRole: 'owner' | 'admin' | 'member';
  onAnalysisComplete?: (analysis: CollaborationAnalysisResponse) => void;
}

const AIInsightsPanel: FC<AIInsightsPanelProps> = (props) => {
  const { 
    organizationId,
    organizationData,
    userRole,
    onAnalysisComplete,
    ...rest 
  } = props;
  
  // Local component state
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [currentAnalysis, setCurrentAnalysis] = useState<CollaborationAnalysisResponse | null>(null);
  
  // User permissions based on role using privacy helpers
  const userPermissions = getUserAIPermissions(userRole, {
    allowMemberAIAnalysis: true,
    allowMemberFinancialAccess: false,
    allowMemberMessageAccess: false
  });

  // CopilotKit integration
  const { performAnalysis, isAvailable } = useAnalyzeCollaboration({
    organization: organizationData,
    userRole,
    userPermissions,
    organizationSettings: {
      allowMemberAIAnalysis: true,
      allowMemberFinancialAccess: false,
      allowMemberMessageAccess: false
    }
  });
  
  // Quick question templates
  const quickQuestionTemplates = [
    '总结一下我们组织的整体协作进展',
    '识别当前协作中的风险和障碍',
    '推荐下一步应该采取的行动',
    '分析团队成员的参与度和表现',
  ];
  
  const handleQuickQuestion = (template: string) => {
    setCurrentQuestion(template);
    handleAnalyze(template);
  };
  
  const handleAnalyze = async (question: string = currentQuestion) => {
    if (!question.trim() || !isAvailable) return;
    
    try {
      setIsAnalyzing(true);
      setAnalysisError(null);
      
      // Determine analysis type based on question keywords
      let analysisType: 'summary' | 'risk-assessment' | 'next-steps' | 'performance-review' = 'summary';
      if (question.includes('风险') || question.includes('障碍') || question.includes('问题')) {
        analysisType = 'risk-assessment';
      } else if (question.includes('下一步') || question.includes('建议') || question.includes('行动')) {
        analysisType = 'next-steps';
      } else if (question.includes('表现') || question.includes('绩效') || question.includes('评估')) {
        analysisType = 'performance-review';
      }

      // Determine what data types to include based on user permissions
      const includeDataTypes: ('messages' | 'courses' | 'payments' | 'activities')[] = ['activities'];
      if (userPermissions.canAccessCourses) includeDataTypes.push('courses');
      if (userPermissions.canAccessMessages) includeDataTypes.push('messages');
      if (userPermissions.canAccessFinancials) includeDataTypes.push('payments');

      const analysisResult = await performAnalysis({
        analysisType,
        includeDataTypes,
        timeframe: {
          startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Last 30 days
          endDate: new Date()
        }
      }, question);
      
      setCurrentAnalysis(analysisResult);
      onAnalysisComplete?.(analysisResult);
      
    } catch (error) {
      const message = error instanceof Error ? error.message : 'AI分析失败，请重试';
      setAnalysisError(message);
    } finally {
      setIsAnalyzing(false);
    }
  };
  

  return (
    <VStack align="stretch" gap={6} {...rest}>
      {/* AI洞察标题和权限状态 */}
      <HStack justify="space-between">
        <HStack gap={3}>
          <FiBrain size={24} />
          <Heading size="lg">AI协作洞察</Heading>
        </HStack>
        <Badge colorScheme={userPermissions.canAccessMessages ? 'green' : 'orange'}>
          {userPermissions.canAccessMessages ? '完全访问' : '受限访问'}
        </Badge>
      </HStack>
      
      {/* 快捷问题模板 */}
      <Card p={4}>
        <Text fontSize="sm" color="gray.600" mb={3}>快速分析</Text>
        <Wrap gap={2}>
          {quickQuestionTemplates.map((template, index) => (
            <WrapItem key={index}>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleQuickQuestion(template)}
                isLoading={isAnalyzing}
                leftIcon={<FiBrain size={14} />}
              >
                {template}
              </Button>
            </WrapItem>
          ))}
        </Wrap>
      </Card>
      
      {/* 自定义问题输入 */}
      <Card p={4}>
        <VStack align="stretch" gap={3}>
          <Text fontSize="sm" color="gray.600">自定义分析问题</Text>
          <HStack>
            <Input
              value={currentQuestion}
              onChange={(e) => setCurrentQuestion(e.target.value)}
              placeholder="描述您想了解的协作问题..."
              size="md"
            />
            <Button
              onClick={() => handleAnalyze()}
              isLoading={isAnalyzing}
              colorScheme="blue"
              isDisabled={!currentQuestion.trim()}
              leftIcon={<FiBrain size={16} />}
            >
              分析
            </Button>
          </HStack>
        </VStack>
      </Card>
      
      {/* 加载状态 */}
      {isAnalyzing && (
        <Card p={6}>
          <VStack gap={4}>
            <Spinner size="lg" color="blue.500" />
            <Text color="gray.600">AI正在分析协作数据...</Text>
          </VStack>
        </Card>
      )}
      
      {/* 错误状态 */}
      {analysisError && (
        <Alert status="error">
          <AlertIcon />
          <AlertTitle>分析失败</AlertTitle>
          <AlertDescription>{analysisError}</AlertDescription>
        </Alert>
      )}
      
      {/* 分析结果展示 */}
      {currentAnalysis && !isAnalyzing && (
        <VStack align="stretch" gap={6}>
          {/* 协作洞察概览 */}
          <CollaborationInsightCard 
            insight={currentAnalysis.analysis}
            showDetails={true}
          />
          
          {/* 建议操作 */}
          {currentAnalysis.recommendations.length > 0 && (
            <ActionableSuggestions
              recommendations={currentAnalysis.recommendations}
              onActionClick={(recommendation) => {
                console.log('Executing recommendation:', recommendation);
              }}
            />
          )}
          
          {/* 风险评估 */}
          {currentAnalysis.riskAssessment.length > 0 && (
            <RiskAssessmentCard
              risks={currentAnalysis.riskAssessment}
              showDetails={true}
            />
          )}
        </VStack>
      )}
    </VStack>
  );
};

export { AIInsightsPanel };