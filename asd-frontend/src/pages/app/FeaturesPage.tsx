import { chakra, SimpleGrid, HStack } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { ScaleAssessmentCard } from "@/components/features/ScaleAssessmentCard";
import { MultimodalAnalysisCard } from "@/components/features/MultimodalAnalysisCard";
import { AnalysisResultsCard } from "@/components/features/AnalysisResultsCard";
import { NotificationBadge } from "@/components/features/NotificationBadge";

type FeaturesPageProps = HTMLChakraProps<"div">

const FeaturesPage: FC<FeaturesPageProps> = (props) => {
  const { ...rest } = props;

  return (
    <chakra.div 
      display="flex"
      flexDirection="column"
      minH="100vh"
      p="8"
      {...rest}
    >
      <HStack mb="8" justify="space-between" align="flex-start">
        <chakra.div textAlign="center" flex="1">
          <chakra.h1 fontSize="3xl" fontWeight="bold" mb="4">
            功能页面
          </chakra.h1>
          <chakra.p color="gray.600" fontSize="lg">
            探索应用的各种实用功能和工具
          </chakra.p>
        </chakra.div>
        <NotificationBadge />
      </HStack>

      <SimpleGrid 
        columns={{ base: 1, md: 2, lg: 3 }} 
        gap="6"
        maxW="1200px"
        mx="auto"
        w="full"
      >
        <ScaleAssessmentCard />
        <MultimodalAnalysisCard />
        <AnalysisResultsCard />
      </SimpleGrid>
    </chakra.div>
  );
};

export { FeaturesPage };