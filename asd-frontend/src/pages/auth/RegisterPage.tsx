import { 
  Box, 
  Container, 
  Heading, 
  Text, 
  Button, 
  Stack,
  Input
} from "@chakra-ui/react"
import { Field } from "../../components/ui/field"
import { useNavigate } from "react-router-dom"

export function RegisterPage() {
  const navigate = useNavigate()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // TODO: Implement registration logic
    console.log("Registration submitted")
  }

  const handleBackToHome = () => {
    navigate("/")
  }

  return (
    <Box minHeight="100vh" bg="gray.50" display="flex" alignItems="center">
      <Container maxWidth="md">
        <Stack gap={8}>
          <Stack gap={4} textAlign="center">
            <Heading size="xl" color="gray.800">
              欢迎加入我们
            </Heading>
            <Text color="gray.600">
              开始您的心理健康之旅
            </Text>
          </Stack>

          <Box
            bg="white"
            p={8}
            borderRadius="xl"
            boxShadow="0 4px 20px rgba(0,0,0,0.05)"
            width="100%"
          >
            <form onSubmit={handleSubmit}>
              <Stack gap={6}>
                <Field label="邮箱地址">
                  <Input 
                    type="email" 
                    placeholder="输入您的邮箱地址"
                    required
                  />
                </Field>

                <Field label="密码">
                  <Input 
                    type="password" 
                    placeholder="设置您的密码"
                    required
                  />
                </Field>

                <Field label="确认密码">
                  <Input 
                    type="password" 
                    placeholder="再次输入密码"
                    required
                  />
                </Field>

                <Button
                  type="submit"
                  colorPalette="blue"
                  size="lg"
                  width="100%"
                >
                  注册账户
                </Button>

                <Button
                  variant="ghost"
                  size="md"
                  onClick={handleBackToHome}
                >
                  返回首页
                </Button>
              </Stack>
            </form>
          </Box>

          <Text fontSize="sm" color="gray.500" textAlign="center">
            注册即表示您同意我们的服务条款和隐私政策
          </Text>
        </Stack>
      </Container>
    </Box>
  )
}