import { chakra, HStack, Box, Button } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import type { UserRole } from "../../../features/matching/types";

interface MatchingPageHeaderProps extends HTMLChakraProps<"div"> {
  userRole: UserRole;
  isAISearchMode: boolean;
  onToggleSearchMode: () => void;
}

const MatchingPageHeader: FC<MatchingPageHeaderProps> = (props) => {
  const { userRole, isAISearchMode, onToggleSearchMode, ...rest } = props;

  return (
    <chakra.div {...rest}>
      <HStack justify="space-between" align="flex-start" mb="4">
        <Box>
          <chakra.h1 fontSize="2xl" fontWeight="bold" mb="2">
            匹配
          </chakra.h1>
          <chakra.p color="gray.600">
            {userRole === 'professional' 
              ? '发现适合您专业技能的家长需求'
              : '找到合适的专业顾问为您提供服务'
            }
          </chakra.p>
        </Box>
        
        {/* Search Mode Toggle */}
        <Button
          size="sm"
          colorScheme={isAISearchMode ? "blue" : "gray"}
          variant={isAISearchMode ? "solid" : "outline"}
          onClick={onToggleSearchMode}
        >
          {isAISearchMode ? "AI智能搜索" : "传统筛选"}
        </Button>
      </HStack>
    </chakra.div>
  );
};

export { MatchingPageHeader };