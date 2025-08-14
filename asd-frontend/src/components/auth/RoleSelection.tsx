import { chakra } from "@chakra-ui/react"
import type { HTMLChakraProps } from "@chakra-ui/react"
import { 
  Stack,
  Button,
  Text,
  HStack,
  Box
} from "@chakra-ui/react"
import type { FC } from "react"
import { useState } from "react"

interface RoleSelectionProps extends HTMLChakraProps<"div"> {
  onRoleSelect?: (role: UserRole) => void
}

export type UserRole = "parent" | "professional"

interface RoleOption {
  id: UserRole
  title: string
  description: string
  icon: string
  features: string[]
}

const roleOptions: RoleOption[] = [
  {
    id: "parent",
    title: "家长用户",
    description: "为孩子寻找专业心理健康支持",
    icon: "👨‍👩‍👧‍👦",
    features: [
      "创建和管理儿童档案",
      "寻找合适的专业人员",
      "预约咨询和评估",
      "跟踪孩子的成长进展"
    ]
  },
  {
    id: "professional", 
    title: "专业人员",
    description: "提供专业的心理健康服务",
    icon: "👩‍⚕️",
    features: [
      "展示专业资质和经验",
      "管理咨询时间安排",
      "提供在线咨询服务",
      "跟踪和记录治疗进展"
    ]
  }
]

const RoleSelection: FC<RoleSelectionProps> = (props) => {
  const { onRoleSelect, ...rest } = props
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null)

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role)
  }

  const handleContinue = () => {
    if (selectedRole && onRoleSelect) {
      onRoleSelect(selectedRole)
    }
  }

  return (
    <chakra.div {...rest}>
      <Stack gap={6}>
        <Stack gap={4}>
          {roleOptions.map((role) => (
            <Box
              key={role.id}
              p={6}
              borderWidth="2px"
              borderColor={selectedRole === role.id ? "blue.500" : "gray.200"}
              borderRadius="lg"
              cursor="pointer"
              bg={selectedRole === role.id ? "blue.50" : "white"}
              onClick={() => handleRoleSelect(role.id)}
              transition="all 0.2s"
              _hover={{
                borderColor: selectedRole === role.id ? "blue.600" : "gray.300",
                bg: selectedRole === role.id ? "blue.100" : "gray.50"
              }}
            >
              <HStack gap={4} align="start">
                <Text fontSize="3xl" lineHeight="1">
                  {role.icon}
                </Text>
                
                <Stack gap={3} flex="1">
                  <Stack gap={1}>
                    <Text fontWeight="semibold" fontSize="lg" color="gray.800">
                      {role.title}
                    </Text>
                    <Text color="gray.600" fontSize="sm">
                      {role.description}
                    </Text>
                  </Stack>

                  <Stack gap={1}>
                    {role.features.map((feature, index) => (
                      <HStack key={index} gap={2} align="start">
                        <Text color="blue.500" fontSize="xs" lineHeight="1.5" mt="1px">
                          ✓
                        </Text>
                        <Text fontSize="sm" color="gray.600" lineHeight="1.5">
                          {feature}
                        </Text>
                      </HStack>
                    ))}
                  </Stack>
                </Stack>
                
                {selectedRole === role.id && (
                  <Box
                    w="20px"
                    h="20px"
                    borderRadius="full"
                    bg="blue.500"
                    color="white"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    fontSize="xs"
                    fontWeight="bold"
                  >
                    ✓
                  </Box>
                )}
              </HStack>
            </Box>
          ))}
        </Stack>

        <Button
          colorPalette="blue"
          size="lg"
          width="100%"
          onClick={handleContinue}
          disabled={!selectedRole}
        >
          继续注册
        </Button>

        <Text fontSize="xs" color="gray.500" textAlign="center">
          您可以在注册后的个人资料中修改身份类型
        </Text>
      </Stack>
    </chakra.div>
  )
}

export default RoleSelection