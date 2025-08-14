import {
  chakra,
  Container,
  VStack,
  Alert,
  Button,
  Text
} from "@chakra-ui/react";
import type { HTMLChakraProps, FC } from "react";
import { FiArrowLeft } from "react-icons/fi";
import { Link as RouterLink } from "react-router-dom";

interface WorkspaceErrorProps extends HTMLChakraProps<"div"> {
  error?: Error | null;
  type?: 'error' | 'notFound';
}

const WorkspaceError: FC<WorkspaceErrorProps> = (props) => {
  const { error, type = 'error', ...rest } = props;

  if (type === 'notFound') {
    return (
      <chakra.div {...rest}>
        <Container maxW="7xl" py={{ base: "6", md: "8" }}>
          <Alert status="warning" variant="subtle" rounded="md">
            <VStack align="start" gap="3">
              <Text fontWeight="600">工作空间不存在</Text>
              <Text fontSize="sm">
                您无权访问此工作空间，或工作空间不存在。
              </Text>
              <Button
                as={RouterLink}
                to="/app/collaboration"
                size="sm"
                leftIcon={<FiArrowLeft />}
                variant="outline"
              >
                返回合作中心
              </Button>
            </VStack>
          </Alert>
        </Container>
      </chakra.div>
    );
  }

  return (
    <chakra.div {...rest}>
      <Container maxW="7xl" py={{ base: "6", md: "8" }}>
        <Alert status="error" variant="subtle" rounded="md">
          <VStack align="start" gap="1">
            <Text fontWeight="600">加载失败</Text>
            <Text fontSize="sm">
              {error?.message || '无法访问工作空间，请稍后重试'}
            </Text>
          </VStack>
        </Alert>
      </Container>
    </chakra.div>
  );
};

export { WorkspaceError };