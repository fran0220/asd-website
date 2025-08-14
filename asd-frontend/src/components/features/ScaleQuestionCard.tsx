import { chakra, Card, RadioGroup } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import type { ScaleQuestion } from "@/data/scales/types";

interface ScaleQuestionCardProps extends HTMLChakraProps<"div"> {
  question: ScaleQuestion;
  currentResponse: number | undefined;
  onOptionSelect: (value: string) => void;
}

const ScaleQuestionCard: FC<ScaleQuestionCardProps> = (props) => {
  const { question, currentResponse, onOptionSelect, ...rest } = props;

  return (
    <chakra.div flex="1" display="flex" alignItems="center" justifyContent="center" {...rest}>
      <Card.Root maxW="2xl" w="full">
        <Card.Body gap="6">
          <chakra.div>
            <chakra.h2 fontSize="lg" fontWeight="semibold" mb="3">
              {question.text}
            </chakra.h2>
            {question.description && (
              <chakra.p fontSize="sm" color="gray.600" mb="4">
                {question.description}
              </chakra.p>
            )}
          </chakra.div>

          <RadioGroup
            value={currentResponse?.toString() || ""}
            onValueChange={onOptionSelect}
          >
            <chakra.div display="flex" flexDirection="column" gap="3">
              {question.options.map((option) => (
                <RadioGroup.Item 
                  key={option.value} 
                  value={option.value.toString()}
                  p="4"
                  border="1px solid"
                  borderColor="gray.200"
                  borderRadius="md"
                  cursor="pointer"
                  _hover={{ bg: "gray.50" }}
                  _checked={{ 
                    bg: "blue.50", 
                    borderColor: "blue.500" 
                  }}
                >
                  <chakra.div>
                    <RadioGroup.ItemText fontWeight="medium">
                      {option.label}
                    </RadioGroup.ItemText>
                    {option.description && (
                      <chakra.p fontSize="sm" color="gray.600" mt="1">
                        {option.description}
                      </chakra.p>
                    )}
                  </chakra.div>
                </RadioGroup.Item>
              ))}
            </chakra.div>
          </RadioGroup>
        </Card.Body>
      </Card.Root>
    </chakra.div>
  );
};

export { ScaleQuestionCard };