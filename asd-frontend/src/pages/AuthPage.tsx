import { 
  Box, 
  Container, 
  Stack,
  Button,
  Text,
  Heading,
  Center,
  Spinner
} from "@chakra-ui/react"
import { useState, useEffect } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import AuthPageContent from "../components/auth/AuthPageContent"
import type { LoginFormData } from "../components/auth/LoginForm"
import type { UserRole } from "../components/auth/RoleSelection"
import type { RegistrationData } from "../components/auth/RegistrationWizard"
import { authClient } from "../lib/auth-client"
import { useAuth } from "../hooks/useAuth"

type AuthMode = "login" | "register" | "role-selection"

export function AuthPage() {
  const [authMode, setAuthMode] = useState<AuthMode>("login")
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null)
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, isLoading } = useAuth()

  // Redirect authenticated users
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      const from = (location.state as { from?: { pathname?: string } })?.from?.pathname || "/app"
      navigate(from, { replace: true })
    }
  }, [isAuthenticated, isLoading, navigate, location.state])

  const handleBackToHome = () => {
    navigate("/")
  }

  const handleLogin = async (data: LoginFormData) => {
    const { error } = await authClient.signIn.email({
      email: data.email,
      password: data.password,
      rememberMe: data.rememberMe,
      callbackURL: "/app"
    })
    
    if (error) {
      throw new Error(error.message || "登录失败")
    }
    
    navigate("/app")
  }

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role)
    setAuthMode("register")
  }

  const handleRegistration = async (data: RegistrationData) => {
    const { error } = await authClient.signUp.email({
      email: data.accountInfo.email,
      password: data.accountInfo.password,
      name: data.basicProfile.name,
      callbackURL: "/app"
    })
    
    if (error) {
      throw new Error(error.message || "注册失败")
    }
    
    // If successful, user is automatically signed in (default behavior)
    navigate("/app")
  }

  const handleForgotPassword = () => {
    // This will be implemented later with magic link plugin
    alert("忘记密码功能待实现")
  }

  // Show loading while checking authentication
  if (isLoading) {
    return (
      <Box minHeight="100vh" bg="gray.50" display="flex" alignItems="center">
        <Container maxWidth="md">
          <Center>
            <Spinner size="lg" color="blue.500" />
            <Text ml={3} color="gray.600">检查登录状态...</Text>
          </Center>
        </Container>
      </Box>
    )
  }


  return (
    <Box minHeight="100vh" bg="gray.50" display="flex" alignItems="center">
      <Container maxWidth="md">
        <Stack gap={8}>
          <Box
            bg="white"
            p={8}
            borderRadius="xl"
            boxShadow="0 4px 20px rgba(0,0,0,0.05)"
            width="100%"
          >
            <AuthPageContent
              authMode={authMode}
              selectedRole={selectedRole}
              onLogin={handleLogin}
              onRoleSelect={handleRoleSelect}
              onRegistration={handleRegistration}
              onForgotPassword={handleForgotPassword}
              onModeSwitch={setAuthMode}
            />
          </Box>

          <Stack gap={2} alignItems="center">
            <Button
              variant="ghost"
              size="md"
              onClick={handleBackToHome}
            >
              返回首页
            </Button>

            <Text fontSize="xs" color="gray.500" textAlign="center" maxWidth="300px">
              注册即表示您同意我们的服务条款和隐私政策
            </Text>
          </Stack>
        </Stack>
      </Container>
    </Box>
  )
}