import { 
  Box, 
  Container, 
  Heading, 
  Text, 
  SimpleGrid,
  Stack,
  Button
} from "@chakra-ui/react"
import { useNavigate } from "react-router-dom"

interface FeatureCardProps {
  title: string
  description: string
  backgroundGradient: string
  features: string[]
  onLearnMore: () => void
}

function FeatureCard({ 
  title, 
  description, 
  backgroundGradient, 
  features, 
  onLearnMore 
}: FeatureCardProps) {
  return (
    <Box
      borderRadius="xl"
      overflow="hidden"
      background={backgroundGradient}
      color="white"
      p={8}
      position="relative"
      minHeight="400px"
      display="flex"
      flexDirection="column"
      justifyContent="space-between"
      _hover={{
        transform: "translateY(-8px)",
        boxShadow: "0 20px 40px rgba(0,0,0,0.1)"
      }}
      transition="all 0.3s ease"
    >
      {/* Background Pattern */}
      <Box
        position="absolute"
        top={0}
        right={0}
        width="100px"
        height="100px"
        opacity={0.2}
        backgroundImage={`
          radial-gradient(2px 2px at 20px 30px, #fff, transparent),
          radial-gradient(2px 2px at 40px 70px, rgba(255,255,255,0.8), transparent)
        `}
        backgroundRepeat="repeat"
        backgroundSize="50px 50px"
      />
      
      <Stack gap={6} alignItems="flex-start" zIndex={1}>
        <Heading size="lg" fontWeight="bold">
          {title}
        </Heading>
        
        <Text fontSize="md" lineHeight="1.6" opacity={0.9}>
          {description}
        </Text>
        
        <Stack gap={3} alignItems="flex-start" width="100%">
          {features.map((feature, index) => (
            <Box key={index} display="flex" alignItems="center">
              <Box
                width="6px"
                height="6px"
                borderRadius="full"
                bg="white"
                mr={3}
                opacity={0.8}
              />
              <Text fontSize="sm" opacity={0.9}>
                {feature}
              </Text>
            </Box>
          ))}
        </Stack>
      </Stack>
      
      <Button
        variant="outline"
        colorScheme="whiteAlpha"
        borderColor="rgba(255,255,255,0.3)"
        _hover={{
          bg: "rgba(255,255,255,0.1)",
          borderColor: "rgba(255,255,255,0.5)"
        }}
        onClick={onLearnMore}
        alignSelf="flex-start"
      >
        了解更多
      </Button>
    </Box>
  )
}

export function FeaturesSection() {
  const navigate = useNavigate()

  const handleLearnMore = (feature: string) => {
    console.log(`Learn more about ${feature}`)
    // Could navigate to specific feature pages in the future
  }

  const handleGetStarted = () => {
    navigate("/register")
  }

  const features = [
    {
      title: "智能匹配系统",
      description: "基于AI技术的专业匹配算法，根据您的需求、性格特征和偏好，为您推荐最适合的心理咨询师。",
      backgroundGradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      features: [
        "多维度评估分析",
        "个性化推荐算法", 
        "匹配成功率95%+",
        "持续优化匹配"
      ]
    },
    {
      title: "专业合作网络",
      description: "汇聚全球顶尖心理健康专家，提供多元化的专业服务，满足不同层次的心理健康需求。",
      backgroundGradient: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)",
      features: [
        "500+认证咨询师",
        "多专业领域覆盖",
        "严格资质审核",
        "持续专业培训"
      ]
    },
    {
      title: "AI智能助手",
      description: "24/7在线AI助手提供即时支持，通过自然语言处理技术，为您提供个性化的心理健康建议。",
      backgroundGradient: "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)",
      features: [
        "24小时在线服务",
        "智能情绪识别",
        "个性化建议推送",
        "紧急情况响应"
      ]
    }
  ]

  return (
    <Box py={20} bg="white">
      <Container maxWidth="6xl">
        <Stack gap={16}>
          {/* Section Header */}
          <Stack gap={4} textAlign="center" maxWidth="600px">
            <Heading 
              size="2xl" 
              color="gray.800"
              fontSize={{ base: "2xl", md: "4xl" }}
            >
              核心功能特色
            </Heading>
            <Text 
              fontSize={{ base: "lg", md: "xl" }} 
              color="gray.600"
              lineHeight="1.6"
            >
              三大核心功能模块，全方位保障您的心理健康
            </Text>
          </Stack>

          {/* Features Grid */}
          <SimpleGrid 
            columns={{ base: 1, lg: 3 }} 
            gap={8}
            width="100%"
          >
            {features.map((feature, index) => (
              <FeatureCard
                key={index}
                title={feature.title}
                description={feature.description}
                backgroundGradient={feature.backgroundGradient}
                features={feature.features}
                onLearnMore={() => handleLearnMore(feature.title)}
              />
            ))}
          </SimpleGrid>

          {/* Call to Action */}
          <Box
            textAlign="center"
            p={8}
            borderRadius="xl"
            bg="gray.50"
            width="100%"
            maxWidth="500px"
          >
            <Stack gap={4}>
              <Heading size="lg" color="gray.800">
                准备开始您的心理健康之旅？
              </Heading>
              <Text color="gray.600">
                立即注册，体验我们的专业服务
              </Text>
              <Button
                size="lg"
                colorPalette="blue"
                px={8}
                _hover={{
                  transform: "translateY(-2px)",
                  boxShadow: "0 8px 25px rgba(0,0,0,0.1)"
                }}
                transition="all 0.3s ease"
                onClick={handleGetStarted}
              >
                免费开始
              </Button>
            </Stack>
          </Box>
        </Stack>
      </Container>
    </Box>
  )
}