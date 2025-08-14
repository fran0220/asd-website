import { chakra, Button, Progress } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FaArrowLeft } from "react-icons/fa";
import type { Scale } from "@/data/scales/types";

interface ScaleFormHeaderProps extends HTMLChakraProps<"div"> {
  scale: Scale;
  currentQuestion: number;
  totalQuestions: number;
  onBack: () => void;
}

const ScaleFormHeader: FC<ScaleFormHeaderProps> = (props) => {
  const { scale, currentQuestion, totalQuestions, onBack, ...rest } = props;
  
  const progress = ((currentQuestion + 1) / totalQuestions) * 100;

  return (
    <chakra.div mb="6" {...rest}>
      <Button 
        variant="ghost" 
        leftIcon={<FaArrowLeft />}
        onClick={onBack}
        mb="4"
      >
        返回量表中心
      </Button>
      
      <chakra.div textAlign="center" mb="6">
        <chakra.h1 fontSize="2xl" fontWeight="bold" mb="2">
          {scale.metadata.name}
        </chakra.h1>
        <chakra.p fontSize="sm" color="gray.600">
          {scale.metadata.fullName}
        </chakra.p>
      </chakra.div>

      <chakra.div mb="6">
        <chakra.div display="flex" justifyContent="space-between" alignItems="center" mb="2">
          <chakra.span fontSize="sm" color="gray.600">
            题目 {currentQuestion + 1} / {totalQuestions}
          </chakra.span>
          <chakra.span fontSize="sm" color="gray.600">
            {Math.round(progress)}% 完成
          </chakra.span>
        </chakra.div>
        <Progress value={progress} size="sm" colorPalette="blue" />
      </chakra.div>
    </chakra.div>
  );
};

export { ScaleFormHeader };