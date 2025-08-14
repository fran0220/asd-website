import { Stack, Heading, Text, Button } from "@chakra-ui/react"
import type { FC } from "react"
import LoginForm from "./LoginForm"
import type { LoginFormData } from "./LoginForm"
import RoleSelection from "./RoleSelection"
import type { UserRole } from "./RoleSelection"
import RegistrationWizard from "./RegistrationWizard"
import type { RegistrationData } from "./RegistrationWizard"

type AuthMode = "login" | "register" | "role-selection"

interface AuthPageContentProps {
  authMode: AuthMode
  selectedRole: UserRole | null
  onLogin: (data: LoginFormData) => Promise<void>
  onRoleSelect: (role: UserRole) => void
  onRegistration: (data: RegistrationData) => Promise<void>
  onForgotPassword: () => void
  onModeSwitch: (mode: AuthMode) => void
}

export const AuthPageContent: FC<AuthPageContentProps> = ({
  authMode,
  selectedRole,
  onLogin,
  onRoleSelect,
  onRegistration,
  onForgotPassword,
  onModeSwitch,
}) => {
  switch (authMode) {
    case "login":
      return (
        <Stack gap={6}>
          <Stack gap={4} textAlign="center">
            <Heading size="xl" color="gray.800">
              欢迎回来
            </Heading>
            <Text color="gray.600">
              登录您的账户
            </Text>
          </Stack>

          <LoginForm 
            onSubmit={onLogin}
            onForgotPassword={onForgotPassword}
          />

          <Text textAlign="center" fontSize="sm" color="gray.600">
            还没有账户？{" "}
            <Button
              variant="plain"
              size="sm"
              onClick={() => onModeSwitch("role-selection")}
              color="blue.600"
            >
              立即注册
            </Button>
          </Text>
        </Stack>
      )

    case "role-selection":
      return (
        <Stack gap={6}>
          <Stack gap={4} textAlign="center">
            <Heading size="xl" color="gray.800">
              选择您的身份
            </Heading>
            <Text color="gray.600">
              请选择您的用户类型以开始注册流程
            </Text>
          </Stack>

          <RoleSelection onRoleSelect={onRoleSelect} />

          <Text textAlign="center" fontSize="sm" color="gray.600">
            已有账户？{" "}
            <Button
              variant="plain"
              size="sm"
              onClick={() => onModeSwitch("login")}
              color="blue.600"
            >
              立即登录
            </Button>
          </Text>
        </Stack>
      )

    case "register":
      return (
        <Stack gap={6}>
          <Stack gap={4} textAlign="center">
            <Heading size="xl" color="gray.800">
              创建账户
            </Heading>
            <Text color="gray.600">
              完成注册流程
            </Text>
          </Stack>

          {selectedRole && (
            <RegistrationWizard 
              role={selectedRole}
              onComplete={onRegistration}
              onCancel={() => onModeSwitch("role-selection")}
            />
          )}

          <Text textAlign="center" fontSize="sm" color="gray.600">
            <Button
              variant="plain"
              size="sm"
              onClick={() => onModeSwitch("role-selection")}
              color="blue.600"
            >
              返回选择身份
            </Button>
          </Text>
        </Stack>
      )

    default:
      return null
  }
}

export default AuthPageContent