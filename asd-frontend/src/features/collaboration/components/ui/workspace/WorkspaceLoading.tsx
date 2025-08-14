import {
  chakra,
  Container,
  VStack,
  Box,
  Spinner,
  Text
} from "@chakra-ui/react";
import type { HTMLChakraProps, FC } from "react";

type WorkspaceLoadingProps = HTMLChakraProps<"div">

const WorkspaceLoading: FC<WorkspaceLoadingProps> = (props) => {
  const { ...rest } = props;

  return (
    <chakra.div {...rest}>
      <Container maxW="7xl" py={{ base: "6", md: "8" }}>
        <Box textAlign="center" py="12">
          <VStack gap="4">
            <Spinner size="lg" color="blue.500" />
            <Text color="gray.500">加载工作空间...</Text>
          </VStack>
        </Box>
      </Container>
    </chakra.div>
  );
};

export { WorkspaceLoading };