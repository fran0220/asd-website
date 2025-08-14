import { Card, Button } from "@chakra-ui/react";
import { chakra } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FaClipboardCheck, FaArrowRight } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

interface ScaleAssessmentCardProps extends HTMLChakraProps<"div"> {}

const ScaleAssessmentCard: FC<ScaleAssessmentCardProps> = (props) => {
  const { ...rest } = props;
  const navigate = useNavigate();

  const handleClick = () => {
    navigate("/scale-assessment");
  };

  return (
    <Card.Root 
      cursor="pointer"
      transition="transform 0.2s, box-shadow 0.2s"
      _hover={{
        transform: "translateY(-4px)",
        shadow: "lg"
      }}
      onClick={handleClick}
      {...rest}
    >
      <Card.Body gap="4">
        <chakra.div 
          w="16" 
          h="16" 
          bg="blue.100" 
          borderRadius="full" 
          display="flex"
          alignItems="center"
          justifyContent="center"
          color="blue.600"
        >
          <FaClipboardCheck size="32" />
        </chakra.div>
        
        <chakra.div>
          <Card.Title fontSize="xl" fontWeight="bold" mb="2">
            量表测评
          </Card.Title>
          <Card.Description color="gray.600" lineHeight="1.6">
            使用专业量表进行心理健康评估，包含CARS、ADOS、M-CHAT等多种标准化测评工具，获得即时的AI深度分析报告。
          </Card.Description>
        </chakra.div>
      </Card.Body>
      
      <Card.Footer pt="0">
        <Button 
          variant="outline" 
          size="sm" 
          rightIcon={<FaArrowRight />}
          w="full"
        >
          开始测评
        </Button>
      </Card.Footer>
    </Card.Root>
  );
};

export { ScaleAssessmentCard };