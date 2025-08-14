import { 
  Box, 
  Container, 
  Heading, 
  Text, 
  SimpleGrid,
  Stack
} from "@chakra-ui/react"
import type { ReactNode } from "react"

interface ValueItemProps {
  icon: ReactNode
  title: string
  description: string
}

function ValueItem({ icon, title, description }: ValueItemProps) {
  return (
    <Stack gap={4} textAlign="center">
      <Box
        p={4}
        borderRadius="full"
        background="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
        color="white"
      >
        {icon}
      </Box>
      <Heading size="md" color="gray.800">
        {title}
      </Heading>
      <Text color="gray.600" lineHeight="1.6">
        {description}
      </Text>
    </Stack>
  )
}

// Simple SVG icons as components
const HeartIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
  </svg>
)

const ShieldIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,1L3,5V11C3,16.55 6.84,21.74 12,23C17.16,21.74 21,16.55 21,11V5L12,1M12,7C13.4,7 14.8,8.6 14.8,10V11.5C15.4,11.5 16,12.1 16,12.5V16.5C16,17.1 15.4,17.5 14.8,17.5H9.2C8.6,17.5 8,17.1 8,16.5V12.5C8,12.1 8.6,11.5 9.2,11.5V10C9.2,8.6 10.6,7 12,7M12,8.2C11.2,8.2 10.5,8.7 10.5,10V11.5H13.5V10C13.5,8.7 12.8,8.2 12,8.2Z"/>
  </svg>
)

const StarIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.46,13.97L5.82,21L12,17.27Z"/>
  </svg>
)

export function ValueProposition() {
  return (
    <Box py={20} bg="gray.50">
      <Container maxWidth="6xl">
        <Stack gap={16}>
          {/* Section Header */}
          <Stack gap={4} textAlign="center" maxWidth="600px">
            <Heading 
              size="2xl" 
              color="gray.800"
              fontSize={{ base: "2xl", md: "4xl" }}
            >
              为什么选择我们？
            </Heading>
            <Text 
              fontSize={{ base: "lg", md: "xl" }} 
              color="gray.600"
              lineHeight="1.6"
            >
              我们致力于为每一位用户提供专业、安全、个性化的心理健康服务
            </Text>
          </Stack>

          {/* Value Items Grid */}
          <SimpleGrid 
            columns={{ base: 1, md: 3 }} 
            gap={12}
            width="100%"
          >
            <ValueItem
              icon={<HeartIcon />}
              title="专业可靠"
              description="由经验丰富的心理健康专家团队提供专业指导，确保每一次咨询都有质量保障"
            />
            
            <ValueItem
              icon={<ShieldIcon />}
              title="隐私保护"
              description="采用端到端加密技术，严格保护您的个人信息和咨询内容，让您安心分享"
            />
            
            <ValueItem
              icon={<StarIcon />}
              title="个性化服务"
              description="基于AI技术的个性化匹配系统，为您推荐最适合的专家和治疗方案"
            />
          </SimpleGrid>

          {/* Statistics Section */}
          <SimpleGrid 
            columns={{ base: 2, md: 4 }} 
            gap={8}
            width="100%"
            pt={8}
          >
            {[
              { number: "10000+", label: "用户信任" },
              { number: "500+", label: "专业咨询师" },
              { number: "95%", label: "满意度" },
              { number: "24/7", label: "服务支持" }
            ].map((stat, index) => (
              <Stack key={index} gap={2} textAlign="center">
                <Heading 
                  size="xl" 
                  color="purple.600"
                  fontSize={{ base: "2xl", md: "3xl" }}
                >
                  {stat.number}
                </Heading>
                <Text color="gray.600" fontWeight="medium">
                  {stat.label}
                </Text>
              </Stack>
            ))}
          </SimpleGrid>
        </Stack>
      </Container>
    </Box>
  )
}