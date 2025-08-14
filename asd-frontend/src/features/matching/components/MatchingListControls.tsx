import { chakra, VStack, HStack, Button, Spinner, Text } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";

interface MatchingListControlsProps extends HTMLChakraProps<"div"> {
  useSearchMode: boolean;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  isFetching: boolean;
  allItemsCount: number;
  onFetchNextPage: () => void;
}

const MatchingListControls: FC<MatchingListControlsProps> = (props) => {
  const { 
    useSearchMode, 
    hasNextPage, 
    isFetchingNextPage, 
    isFetching, 
    allItemsCount, 
    onFetchNextPage,
    ...rest 
  } = props;

  return (
    <chakra.div {...rest}>
      <VStack gap="4" align="center" py="4">
        {/* Load More Trigger - only in display mode */}
        {!useSearchMode && hasNextPage && (
          <chakra.div>
            {isFetchingNextPage ? (
              <HStack gap="2">
                <Spinner size="sm" color="brand.500" />
                <Text fontSize="sm" color="gray.600">
                  加载更多...
                </Text>
              </HStack>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={onFetchNextPage}
                disabled={isFetching}
              >
                加载更多
              </Button>
            )}
          </chakra.div>
        )}
        
        {/* End of list indicator */}
        {!useSearchMode && !hasNextPage && allItemsCount > 10 && (
          <Text fontSize="sm" color="gray.500">
            已显示全部内容
          </Text>
        )}
        
        {/* Search results summary */}
        {useSearchMode && allItemsCount > 0 && (
          <VStack gap="2" align="center">
            <Text fontSize="sm" color="gray.500">
              找到 {allItemsCount} 个匹配结果
            </Text>
          </VStack>
        )}
      </VStack>
    </chakra.div>
  );
};

export { MatchingListControls };