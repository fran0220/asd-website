import { chakra, Container, VStack, Spinner, Alert } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useAuth } from "../../hooks/useAuth";
import { MatchingPageHeader } from "./components/MatchingPageHeader";
import { MatchingPageContent } from "./components/MatchingPageContent";
import { ChatTabSystem } from "../../features/matching/components/ChatTabSystem";
import { useMatchingPageLogic } from "./hooks/useMatchingPageLogic";
import type { UserRole } from "../../features/matching/types";

type MatchingPageProps = HTMLChakraProps<"div">

const MatchingPage: FC<MatchingPageProps> = (props) => {
  const { ...rest } = props;
  const { user, isLoading: authLoading, error: authError } = useAuth();
  
  // Get user role from auth, fallback to 'parent' if not available
  const userRole = (user?.role as UserRole) || 'parent';
  
  // Get all matching page logic from custom hook
  const matchingLogic = useMatchingPageLogic(userRole);
  
  const isLoading = authLoading;
  const error = authError;

  // Loading state
  if (isLoading) {
    return (
      <Container maxW="container.lg" py="8">
        <VStack justify="center" align="center" minH="50vh" gap="4">
          <Spinner size="lg" color="brand.500" />
          <chakra.p color="gray.600">加载中...</chakra.p>
        </VStack>
      </Container>
    );
  }

  // Error state
  if (error) {
    return (
      <Container maxW="container.lg" py="8">
        <Alert.Root status="error" borderRadius="md">
          <Alert.Title>加载失败，请稍后重试</Alert.Title>
        </Alert.Root>
      </Container>
    );
  }

  // User not found (shouldn't happen with ProtectedRoute)
  if (!user) {
    return (
      <Container maxW="container.lg" py="8">
        <Alert.Root status="warning" borderRadius="md">
          <Alert.Title>请先登录</Alert.Title>
        </Alert.Root>
      </Container>
    );
  }


  return (
    <chakra.div {...rest}>
      <Container maxW="container.lg" py="8">
        <VStack gap="6" align="stretch">
          <MatchingPageHeader 
            userRole={userRole}
            isAISearchMode={matchingLogic.isAISearchMode}
            onToggleSearchMode={matchingLogic.handleToggleSearchMode}
          />

          <MatchingPageContent
            userRole={userRole}
            {...matchingLogic}
          />
        </VStack>
      </Container>

      {/* Chat Tab System */}
      <ChatTabSystem />
    </chakra.div>
  );
};

export { MatchingPage };