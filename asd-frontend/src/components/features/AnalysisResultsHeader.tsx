import { chakra, Button } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FaArrowLeft } from "react-icons/fa";

interface AnalysisResultsHeaderProps extends HTMLChakraProps<"div"> {
  onBack: () => void;
}

const AnalysisResultsHeader: FC<AnalysisResultsHeaderProps> = ({ onBack, ...rest }) => {
  return (
    <chakra.div mb="6" {...rest}>
      <Button 
        variant="ghost" 
        leftIcon={<FaArrowLeft />}
        onClick={onBack}
        mb="4"
      >
        返回功能页面
      </Button>
      
      <chakra.div textAlign="center" mb="6">
        <chakra.h1 fontSize="3xl" fontWeight="bold" mb="2">
          AI分析结果中心
        </chakra.h1>
        <chakra.p color="gray.600" fontSize="lg">
          查看和管理所有历史分析报告
        </chakra.p>
      </chakra.div>
    </chakra.div>
  );
};

export { AnalysisResultsHeader };