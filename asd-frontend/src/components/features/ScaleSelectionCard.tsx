import { Card, Button, Badge } from "@chakra-ui/react";
import { chakra } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FaClock, FaChild, FaPlay } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

import type { ScaleMetadata } from "@/data/scales/types";

interface ScaleSelectionCardProps extends HTMLChakraProps<"div"> {
  scale: ScaleMetadata & { enabled: boolean };
}

const ScaleSelectionCard: FC<ScaleSelectionCardProps> = (props) => {
  const { scale, ...rest } = props;
  const navigate = useNavigate();

  const handleStart = () => {
    navigate(`/scale-assessment/${scale.id}/form`);
  };

  return (
    <Card.Root
      variant="outline"
      transition="transform 0.2s, box-shadow 0.2s"
      _hover={{
        transform: "translateY(-2px)",
        shadow: "md"
      }}
      opacity={scale.enabled ? 1 : 0.6}
      {...rest}
    >
      <Card.Body gap="4">
        <chakra.div display="flex" justifyContent="space-between" alignItems="start">
          <chakra.div>
            <Card.Title fontSize="lg" fontWeight="bold" mb="1">
              {scale.name}
            </Card.Title>
            <chakra.p fontSize="sm" color="gray.600" mb="3">
              {scale.fullName}
            </chakra.p>
          </chakra.div>
          {scale.enabled && (
            <Badge colorPalette="green" variant="solid" size="sm">
              可用
            </Badge>
          )}
        </chakra.div>
        
        <Card.Description 
          fontSize="sm" 
          color="gray.700" 
          lineHeight="1.5"
          mb="4"
        >
          {scale.description}
        </Card.Description>
        
        <chakra.div display="flex" flexWrap="wrap" gap="4" mb="4">
          <chakra.div display="flex" alignItems="center" gap="2">
            <FaChild color="gray" size="14" />
            <chakra.span fontSize="sm" color="gray.600">
              {scale.ageRange}
            </chakra.span>
          </chakra.div>
          <chakra.div display="flex" alignItems="center" gap="2">
            <FaClock color="gray" size="14" />
            <chakra.span fontSize="sm" color="gray.600">
              {scale.duration}
            </chakra.span>
          </chakra.div>
        </chakra.div>
      </Card.Body>
      
      <Card.Footer pt="0">
        <Button 
          variant="solid"
          colorPalette="blue"
          size="sm" 
          leftIcon={<FaPlay />}
          w="full"
          isDisabled={!scale.enabled}
          onClick={handleStart}
        >
          {scale.enabled ? "开始测评" : "暂未开放"}
        </Button>
      </Card.Footer>
    </Card.Root>
  );
};

export { ScaleSelectionCard };