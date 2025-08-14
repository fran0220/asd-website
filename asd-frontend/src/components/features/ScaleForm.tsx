import { useState } from "react";
import { chakra, Button } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FaArrowLeft, FaArrowRight, FaCheck } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { getScale } from "@/data/scales";
import type { ScaleResponse } from "@/data/scales/types";
import { ScoringEngine } from "@/utils/scales/scoringEngine";
import { ScaleFormHeader } from "./ScaleFormHeader";
import { ScaleQuestionCard } from "./ScaleQuestionCard";

interface ScaleFormProps extends HTMLChakraProps<"div"> {
  scaleId: string;
}

const ScaleForm: FC<ScaleFormProps> = (props) => {
  const { scaleId, ...rest } = props;
  const navigate = useNavigate();
  const scale = getScale(scaleId);
  
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [responses, setResponses] = useState<Record<string, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!scale) {
    return (
      <chakra.div p="8" textAlign="center">
        <chakra.h1 fontSize="2xl" fontWeight="bold" mb="4">
          量表未找到
        </chakra.h1>
        <Button onClick={() => navigate("/scale-assessment")} leftIcon={<FaArrowLeft />}>
          返回量表中心
        </Button>
      </chakra.div>
    );
  }

  const question = scale.questions[currentQuestion];
  const currentResponse = responses[question.id];

  const handleOptionSelect = (value: string) => {
    setResponses(prev => ({
      ...prev,
      [question.id]: parseFloat(value)
    }));
  };

  const handleNext = () => {
    if (currentQuestion < scale.questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      handleSubmit();
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const scaleResponses: ScaleResponse[] = Object.entries(responses).map(([questionId, value]) => ({
        questionId,
        value
      }));

      const result = ScoringEngine.calculateScores(scaleId, scaleResponses);
      if (result) {
        // Navigate to results page with the result data
        navigate(`/scale-assessment/${scaleId}/results`, { 
          state: { result } 
        });
      }
    } catch (error) {
      console.error('Error calculating results:', error);
      // Handle error appropriately
    } finally {
      setIsSubmitting(false);
    }
  };

  const isLastQuestion = currentQuestion === scale.questions.length - 1;
  const canProceed = currentResponse !== undefined;

  return (
    <chakra.div 
      display="flex"
      flexDirection="column"
      minH="100vh"
      p="8"
      {...rest}
    >
      <ScaleFormHeader
        scale={scale}
        currentQuestion={currentQuestion}
        totalQuestions={scale.questions.length}
        onBack={() => navigate("/scale-assessment")}
      />

      <ScaleQuestionCard
        question={question}
        currentResponse={currentResponse}
        onOptionSelect={handleOptionSelect}
      />

      {/* Navigation */}
      <chakra.div display="flex" justifyContent="space-between" mt="6">
        <Button
          variant="outline"
          leftIcon={<FaArrowLeft />}
          onClick={handlePrevious}
          isDisabled={currentQuestion === 0}
        >
          上一题
        </Button>

        <Button
          colorPalette="blue"
          rightIcon={isLastQuestion ? <FaCheck /> : <FaArrowRight />}
          onClick={handleNext}
          isDisabled={!canProceed}
          loading={isSubmitting}
        >
          {isLastQuestion ? '完成测评' : '下一题'}
        </Button>
      </chakra.div>
    </chakra.div>
  );
};

export { ScaleForm };