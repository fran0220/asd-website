import { chakra } from "@chakra-ui/react"
import type { HTMLChakraProps } from "@chakra-ui/react"
import { 
  Stack,
  Button,
  Input,
  HStack
} from "@chakra-ui/react"
import { Alert } from "../ui/alert"
import { Checkbox } from "../ui/checkbox"
import { Field } from "../ui/field"
import type { FC } from "react"
import { useState } from "react"

interface LoginFormProps extends Omit<HTMLChakraProps<"div">, "onSubmit"> {
  onSubmit?: (data: LoginFormData) => Promise<void>
  onForgotPassword?: () => void
}

export interface LoginFormData {
  email: string
  password: string
  rememberMe: boolean
}

const LoginForm: FC<LoginFormProps> = (props) => {
  const { onSubmit, onForgotPassword, ...rest } = props
  const [formData, setFormData] = useState<LoginFormData>({
    email: "",
    password: "",
    rememberMe: false
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string>("")

  const handleInputChange = (field: keyof LoginFormData, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
    // Clear error when user starts typing
    if (error) {
      setError("")
    }
  }

  const validateForm = (): string | null => {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    
    if (!formData.email.trim()) {
      return "请输入邮箱地址"
    }
    if (!emailPattern.test(formData.email)) {
      return "请输入有效的邮箱地址"
    }
    if (!formData.password.trim()) {
      return "请输入密码"
    }
    if (formData.password.length < 8) {
      return "密码至少需要8个字符"
    }
    if (formData.password.length > 128) {
      return "密码不能超过128个字符"
    }
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }

    setIsLoading(true)
    setError("")

    try {
      if (onSubmit) {
        await onSubmit(formData)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "登录失败，请稍后重试")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <chakra.div {...rest}>
      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          {error && (
            <Alert status="error" size="sm">
              {error}
            </Alert>
          )}

          <Field label="邮箱地址">
            <Input
              type="email"
              placeholder="输入您的邮箱地址"
              value={formData.email}
              onChange={(e) => handleInputChange("email", e.target.value)}
              disabled={isLoading}
            />
          </Field>

          <Field label="密码">
            <Input
              type="password"
              placeholder="输入您的密码"
              value={formData.password}
              onChange={(e) => handleInputChange("password", e.target.value)}
              disabled={isLoading}
            />
          </Field>

          <HStack justify="space-between" alignItems="center">
            <Checkbox
              checked={formData.rememberMe}
              onChange={(e) => handleInputChange("rememberMe", e.target.checked)}
              disabled={isLoading}
              size="sm"
            >
              记住我
            </Checkbox>

            <Button
              variant="plain"
              size="sm"
              onClick={onForgotPassword}
              disabled={isLoading}
              color="blue.600"
            >
              忘记密码？
            </Button>
          </HStack>

          <Button
            type="submit"
            colorPalette="blue"
            size="lg"
            width="100%"
            loading={isLoading}
            loadingText="登录中..."
          >
            登录
          </Button>
        </Stack>
      </form>
    </chakra.div>
  )
}

export default LoginForm