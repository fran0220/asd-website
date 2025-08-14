import { 
  Box, 
  Container, 
  Heading, 
  Text, 
  SimpleGrid,
  Stack
} from "@chakra-ui/react"
import { Avatar } from "../../../components/ui/avatar"

interface TestimonialCardProps {
  content: string
  author: string
  role: string
  avatarBg: string
}

function TestimonialCard({ content, author, role, avatarBg }: TestimonialCardProps) {
  return (
    <Box
      bg="white"
      p={8}
      borderRadius="xl"
      boxShadow="0 4px 20px rgba(0,0,0,0.05)"
      border="1px solid"
      borderColor="gray.100"
      _hover={{
        transform: "translateY(-4px)",
        boxShadow: "0 8px 30px rgba(0,0,0,0.1)"
      }}
      transition="all 0.3s ease"
    >
      <Stack gap={6} alignItems="flex-start">
        <Text
          fontSize="md"
          lineHeight="1.8"
          color="gray.700"
          fontStyle="italic"
          position="relative"
        >
          "{content}"
        </Text>
        
        <Stack direction="row" gap={4}>
          <Avatar name={author} colorPalette={avatarBg.split('.')[0]} />
          <Stack gap={0} alignItems="flex-start">
            <Text fontWeight="semibold" color="gray.800">
              {author}
            </Text>
            <Text fontSize="sm" color="gray.500">
              {role}
            </Text>
          </Stack>
        </Stack>
      </Stack>
    </Box>
  )
}

// Star Rating Component
function StarRating({ rating }: { rating: number }) {
  return (
    <Stack direction="row" gap={1}>
      {[...Array(5)].map((_, i) => (
        <svg
          key={i}
          width="20px"
          height="20px"
          viewBox="0 0 24 24"
          fill={i < rating ? "gold" : "lightgray"}
        >
          <path d="M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.46,13.97L5.82,21L12,17.27Z"/>
        </svg>
      ))}
    </Stack>
  )
}

export function TestimonialsSection() {
  const testimonials = [
    {
      content: "这个平台让我找到了真正理解我的咨询师。隐私保护做得很好，让我能够放心地分享内心的想法。AI助手的建议也很实用。",
      author: "张小姐",
      role: "企业管理者",
      avatarBg: "purple.500"
    },
    {
      content: "作为一名学生，心理压力很大。这里的免费AI服务帮助了我很多，专业咨询师也很耐心。真正体现了心理健康的公益属性。",
      author: "李同学", 
      role: "大学生",
      avatarBg: "blue.500"
    },
    {
      content: "平台的匹配系统很智能，推荐的咨询师非常适合我的情况。整个咨询过程专业、温暖，让我重新找回了生活的动力。",
      author: "王先生",
      role: "IT工程师", 
      avatarBg: "green.500"
    }
  ]

  const benefits = [
    {
      icon: "🔒",
      title: "完全隐私保护",
      description: "端到端加密，严格遵循隐私保护法规，您的信息绝对安全"
    },
    {
      icon: "🎯",
      title: "AI免费服务",
      description: "基础AI心理支持完全免费，体现我们对社会公益的承诺"
    },
    {
      icon: "🌟",
      title: "专业品质保证",
      description: "所有咨询师均通过严格认证，确保专业服务质量"
    },
    {
      icon: "💚",
      title: "社会责任担当",
      description: "致力于让心理健康服务惠及更多人群，推动社会心理健康发展"
    }
  ]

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
              用户的信任与认可
            </Heading>
            <Text 
              fontSize={{ base: "lg", md: "xl" }} 
              color="gray.600"
              lineHeight="1.6"
            >
              听听我们用户的真实体验，感受专业服务的力量
            </Text>
            <StarRating rating={5} />
            <Text color="gray.500" fontSize="sm">
              基于10,000+用户评价
            </Text>
          </Stack>

          {/* Testimonials Grid */}
          <SimpleGrid 
            columns={{ base: 1, md: 3 }} 
            gap={8}
            width="100%"
          >
            {testimonials.map((testimonial, index) => (
              <TestimonialCard
                key={index}
                content={testimonial.content}
                author={testimonial.author}
                role={testimonial.role}
                avatarBg={testimonial.avatarBg}
              />
            ))}
          </SimpleGrid>

          {/* Benefits Section */}
          <Box
            width="100%"
            bg="white"
            borderRadius="2xl"
            p={12}
            boxShadow="0 4px 20px rgba(0,0,0,0.05)"
          >
            <Stack gap={12}>
              <Stack gap={4} textAlign="center">
                <Heading size="xl" color="gray.800">
                  我们的承诺与保障
                </Heading>
                <Text color="gray.600" fontSize="lg">
                  隐私保护 · 公益服务 · 专业品质
                </Text>
              </Stack>

              <SimpleGrid 
                columns={{ base: 1, md: 2, lg: 4 }} 
                gap={8}
                width="100%"
              >
                {benefits.map((benefit, index) => (
                  <Stack key={index} gap={4} textAlign="center">
                    <Text fontSize="3xl">{benefit.icon}</Text>
                    <Heading size="sm" color="gray.800">
                      {benefit.title}
                    </Heading>
                    <Text 
                      color="gray.600" 
                      fontSize="sm" 
                      lineHeight="1.6"
                      textAlign="center"
                    >
                      {benefit.description}
                    </Text>
                  </Stack>
                ))}
              </SimpleGrid>
            </Stack>
          </Box>
        </Stack>
      </Container>
    </Box>
  )
}