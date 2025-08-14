import type { FC, ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { Spinner, Center, Text } from "@chakra-ui/react";

interface ProtectedRouteProps {
  children: ReactNode;
  requiredAuth?: boolean;
}

const ProtectedRoute: FC<ProtectedRouteProps> = ({ 
  children, 
  requiredAuth = true 
}) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <Center minH="100vh">
        <Spinner size="lg" color="blue.500" />
        <Text ml={3} color="gray.600">验证用户身份...</Text>
      </Center>
    );
  }

  if (requiredAuth && !isAuthenticated) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  if (!requiredAuth && isAuthenticated) {
    return <Navigate to="/app/matching" replace />;
  }

  return <>{children}</>;
};

export { ProtectedRoute };