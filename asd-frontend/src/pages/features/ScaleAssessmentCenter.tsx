import { chakra, SimpleGrid, Button } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FaArrowLeft } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { ScaleSelectionCard } from "@/components/features/ScaleSelectionCard";
import { getScaleMetadata } from "@/data/scales";

interface ScaleAssessmentCenterProps extends HTMLChakraProps<"div"> {}

const ScaleAssessmentCenter: FC<ScaleAssessmentCenterProps> = (props) => {
  const { ...rest } = props;
  const navigate = useNavigate();
  const scalesData = getScaleMetadata();

  const handleBack = () => {
    navigate("/app/features");
  };

  return (
    <chakra.div 
      display="flex"
      flexDirection="column"
      minH="100vh"
      p="8"
      {...rest}
    >
      <chakra.div mb="6">
        <Button 
          variant="ghost" 
          leftIcon={<FaArrowLeft />}
          onClick={handleBack}
          mb="4"
        >
          返回功能页面
        </Button>
        
        <chakra.div textAlign="center" mb="8">
          <chakra.h1 fontSize="3xl" fontWeight="bold" mb="4">
            量表测评中心
          </chakra.h1>
          <chakra.p color="gray.600" fontSize="lg" maxW="2xl" mx="auto">
            选择专业的心理测评量表，获得标准化评估结果和AI深度分析报告
          </chakra.p>
        </chakra.div>
      </chakra.div>

      <SimpleGrid 
        columns={{ base: 1, md: 2, lg: 3 }} 
        gap="6"
        maxW="1200px"
        mx="auto"
        w="full"
      >
        {scalesData.map((scale) => (
          <ScaleSelectionCard 
            key={scale.id}
            scale={scale}
          />
        ))}
      </SimpleGrid>
    </chakra.div>
  );
};

export { ScaleAssessmentCenter };