import { chakra, Button, Spinner } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FaSync, FaExclamationTriangle } from "react-icons/fa";

interface AnalysisData {
  analysis: string;
  recommendations: string[];
  riskLevel: string;
  keyFindings?: string[];
}

interface ScaleAnalysisResultsProps extends HTMLChakraProps<"div"> {
  analysis: AnalysisData | null;
  isLoading: boolean;
  onRetry: () => void;
}

const ScaleAnalysisResults: FC<ScaleAnalysisResultsProps> = (props) => {
  const { analysis, isLoading, onRetry, ...rest } = props;

  if (isLoading) {
    return (
      <chakra.div 
        display="flex" 
        flexDirection="column" 
        alignItems="center" 
        justifyContent="center"
        p="8"
        textAlign="center"
        {...rest}
      >
        <Spinner size="lg" colorPalette="blue" mb="4" />
        <chakra.h3 fontSize="lg" fontWeight="semibold" mb="2">
          正在生成AI分析报告...
        </chakra.h3>
        <chakra.p color="gray.600">
          请稍候，我们的AI专家正在分析您的测评结果
        </chakra.p>
      </chakra.div>
    );
  }

  if (!analysis) {
    return (
      <chakra.div 
        display="flex" 
        flexDirection="column" 
        alignItems="center" 
        justifyContent="center"
        p="8"
        textAlign="center"
        {...rest}
      >
        <FaExclamationTriangle size="48" color="orange" />
        <chakra.h3 fontSize="lg" fontWeight="semibold" mb="2" mt="4">
          AI分析暂时不可用
        </chakra.h3>
        <chakra.p color="gray.600" mb="4">
          无法获取AI深度分析报告，请稍后重试
        </chakra.p>
        <Button 
          variant="outline" 
          leftIcon={<FaSync />} 
          onClick={onRetry}
          colorPalette="orange"
        >
          重新获取分析
        </Button>
      </chakra.div>
    );
  }

  return (
    <chakra.div {...rest}>
      {/* Risk Level */}
      <chakra.div mb="6">
        <chakra.h3 fontSize="lg" fontWeight="semibold" mb="2">
          风险等级
        </chakra.h3>
        <chakra.div
          p="3"
          borderRadius="md"
          bg={analysis.riskLevel === 'high' ? 'red.50' : 
              analysis.riskLevel === 'medium' ? 'yellow.50' : 'green.50'}
          border="1px solid"
          borderColor={analysis.riskLevel === 'high' ? 'red.200' : 
                      analysis.riskLevel === 'medium' ? 'yellow.200' : 'green.200'}
        >
          <chakra.span
            fontWeight="bold"
            color={analysis.riskLevel === 'high' ? 'red.700' : 
                   analysis.riskLevel === 'medium' ? 'yellow.700' : 'green.700'}
          >
            {analysis.riskLevel === 'high' ? '高风险' :
             analysis.riskLevel === 'medium' ? '中等风险' : '低风险'}
          </chakra.span>
        </chakra.div>
      </chakra.div>

      {/* AI Analysis */}
      <chakra.div mb="6">
        <chakra.h3 fontSize="lg" fontWeight="semibold" mb="3">
          AI分析报告
        </chakra.h3>
        <chakra.div
          p="4"
          bg="blue.50"
          borderRadius="md"
          border="1px solid"
          borderColor="blue.200"
        >
          <chakra.p lineHeight="1.6" color="gray.700">
            {analysis.analysis}
          </chakra.p>
        </chakra.div>
      </chakra.div>

      {/* Key Findings */}
      {analysis.keyFindings && analysis.keyFindings.length > 0 && (
        <chakra.div mb="6">
          <chakra.h3 fontSize="lg" fontWeight="semibold" mb="3">
            关键发现
          </chakra.h3>
          <chakra.ul pl="4">
            {analysis.keyFindings.map((finding, index) => (
              <chakra.li key={index} mb="2" listStyleType="disc">
                {finding}
              </chakra.li>
            ))}
          </chakra.ul>
        </chakra.div>
      )}

      {/* AI Recommendations */}
      <chakra.div>
        <chakra.h3 fontSize="lg" fontWeight="semibold" mb="3">
          AI专业建议
        </chakra.h3>
        <chakra.ul pl="4">
          {analysis.recommendations.map((recommendation, index) => (
            <chakra.li key={index} mb="2" listStyleType="disc">
              {recommendation}
            </chakra.li>
          ))}
        </chakra.ul>
      </chakra.div>

      {/* Disclaimer */}
      <chakra.div 
        mt="6" 
        p="3" 
        bg="gray.50" 
        borderRadius="md" 
        fontSize="sm" 
        color="gray.600"
      >
        <chakra.strong>免责声明：</chakra.strong>
        此AI分析仅供参考，不能替代专业医疗诊断。如有疑虑，请咨询合格的医疗专业人员。
      </chakra.div>
    </chakra.div>
  );
};

export { ScaleAnalysisResults };