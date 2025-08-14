import { chakra, Text } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";

interface SummaryData {
  totalCount: number;
  typeBreakdown: {
    scale: number;
    multimodal: number;
  };
  riskBreakdown: {
    low: number;
    moderate: number;
    high: number;
  };
}

interface AnalysisResultsSummaryProps extends HTMLChakraProps<"div"> {
  summary: SummaryData | null;
}

const AnalysisResultsSummary: FC<AnalysisResultsSummaryProps> = ({ summary, ...rest }) => {
  if (!summary) return null;

  return (
    <chakra.div mt="8" textAlign="center" {...rest}>
      <Text fontSize="sm" color="gray.500">
        总计分析报告：{summary.totalCount} 条
        （量表：{summary.typeBreakdown.scale}，多模态：{summary.typeBreakdown.multimodal}）
      </Text>
    </chakra.div>
  );
};

export { AnalysisResultsSummary };