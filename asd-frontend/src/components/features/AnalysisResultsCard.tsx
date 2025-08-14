import { Card, Button } from "@chakra-ui/react";
import { chakra } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FaChartLine, FaArrowRight } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

interface AnalysisResultsCardProps extends HTMLChakraProps<"div"> {}

const AnalysisResultsCard: FC<AnalysisResultsCardProps> = (props) => {
  const { ...rest } = props;
  const navigate = useNavigate();

  const handleClick = () => {
    navigate("/analysis-results");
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
          bg="green.100" 
          borderRadius="full" 
          display="flex"
          alignItems="center"
          justifyContent="center"
          color="green.600"
        >
          <FaChartLine size="32" />
        </chakra.div>
        
        <chakra.div>
          <Card.Title fontSize="xl" fontWeight="bold" mb="2">
            AI分析结果
          </Card.Title>
          <Card.Description color="gray.600" lineHeight="1.6">
            查看和管理所有已完成的分析报告，包括量表测评和多模态分析的历史记录，快速检索和对比过往评估结果。
          </Card.Description>
        </chakra.div>
      </Card.Body>
      
      <Card.Footer pt="0">
        <Button 
          variant="outline" 
          size="sm" 
          rightIcon={<FaArrowRight />}
          w="full"
          onClick={(e) => {
            e.stopPropagation();
            handleClick();
          }}
        >
          查看结果
        </Button>
      </Card.Footer>
    </Card.Root>
  );
};

export { AnalysisResultsCard };