import { Card, Button } from "@chakra-ui/react";
import { chakra } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FaVideo, FaArrowRight } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

type MultimodalAnalysisCardProps = HTMLChakraProps<"div">;

const MultimodalAnalysisCard: FC<MultimodalAnalysisCardProps> = (props) => {
  const { ...rest } = props;
  const navigate = useNavigate();

  const handleClick = () => {
    navigate("/multimodal-analysis");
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
          bg="purple.100" 
          borderRadius="full" 
          display="flex"
          alignItems="center"
          justifyContent="center"
          color="purple.600"
        >
          <FaVideo size="32" />
        </chakra.div>
        
        <chakra.div>
          <Card.Title fontSize="xl" fontWeight="bold" mb="2">
            多模态DSM-5测评
          </Card.Title>
          <Card.Description color="gray.600" lineHeight="1.6">
            通过上传或录制视频、音频和图像进行多模态分析，基于DSM-5标准提供AI驱动的专业行为观察和评估报告。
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
          开始分析
        </Button>
      </Card.Footer>
    </Card.Root>
  );
};

export { MultimodalAnalysisCard };