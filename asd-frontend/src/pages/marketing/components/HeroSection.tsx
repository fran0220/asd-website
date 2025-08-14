import { 
  Box, 
  Button, 
  Heading, 
  Text, 
  Stack,
  Container
} from "@chakra-ui/react"

interface HeroSectionProps {
  onSignUp: () => void
}

export function HeroSection({ onSignUp }: HeroSectionProps) {
  return (
    <Box
      minHeight="100vh"
      display="flex"
      alignItems="center"
      justifyContent="center"
      position="relative"
      background="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
    >
      {/* Stars Effect Background */}
      <Box
        position="absolute"
        top={0}
        left={0}
        right={0}
        bottom={0}
        opacity={0.6}
        backgroundImage={`
          radial-gradient(2px 2px at 20px 30px, #eee, transparent),
          radial-gradient(2px 2px at 40px 70px, rgba(255,255,255,0.8), transparent),
          radial-gradient(1px 1px at 90px 40px, #fff, transparent),
          radial-gradient(1px 1px at 130px 80px, rgba(255,255,255,0.6), transparent),
          radial-gradient(2px 2px at 160px 30px, #ddd, transparent)
        `}
        backgroundRepeat="repeat"
        backgroundSize="200px 100px"
        animation="sparkle 20s linear infinite"
      />
      
      <Container maxWidth="4xl" zIndex={1}>
        <Stack gap={8} textAlign="center" color="white">
          <Heading
            fontSize={{ base: "3xl", md: "5xl", lg: "6xl" }}
            fontWeight="bold"
            lineHeight="1.2"
            maxWidth="800px"
          >
            连接心灵，共创未来
          </Heading>
          
          <Text
            fontSize={{ base: "lg", md: "xl", lg: "2xl" }}
            maxWidth="600px"
            opacity={0.9}
            lineHeight="1.6"
          >
            专业的心理健康平台，为您提供安全、私密、个性化的心理支持服务
          </Text>
          
          <Stack gap={4}>
            <Button
              size="lg"
              colorPalette="blue"
              variant="solid"
              px={8}
              py={6}
              fontSize="xl"
              fontWeight="bold"
              onClick={onSignUp}
              _hover={{
                transform: "translateY(-2px)",
                boxShadow: "0 8px 25px rgba(0,0,0,0.3)"
              }}
              transition="all 0.3s ease"
            >
              立即开始体验
            </Button>
            
            <Text fontSize="sm" opacity={0.8}>
              免费注册，专业服务，隐私保护
            </Text>
          </Stack>
        </Stack>
      </Container>

      <style>
        {`
          @keyframes sparkle {
            0% { transform: translateY(0px); }
            100% { transform: translateY(-100px); }
          }
        `}
      </style>
    </Box>
  )
}