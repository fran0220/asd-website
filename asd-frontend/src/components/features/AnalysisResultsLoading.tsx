import { chakra, Button, VStack, SimpleGrid, Skeleton } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FaArrowLeft } from "react-icons/fa";

interface AnalysisResultsLoadingProps extends HTMLChakraProps<"div"> {
  onBack: () => void;
}

const AnalysisResultsLoading: FC<AnalysisResultsLoadingProps> = ({ onBack, ...rest }) => {
  return (
    <chakra.div p="8" {...rest}>
      <Button variant="ghost" leftIcon={<FaArrowLeft />} onClick={onBack} mb="6">
        返回功能页面
      </Button>
      <VStack gap="6">
        <Skeleton height="60px" width="100%" />
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap="6" width="100%">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Skeleton key={i} height="200px" />
          ))}
        </SimpleGrid>
      </VStack>
    </chakra.div>
  );
};

export { AnalysisResultsLoading };