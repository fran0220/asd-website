import { Stack, Text, Box } from "@chakra-ui/react"
import type { FC } from "react"
import type { UserRole } from "./RoleSelection"

interface RegistrationStepProps {
  step: "account" | "profile" | "role-specific" | "review"
  role: UserRole
}

export const RegistrationStep: FC<RegistrationStepProps> = ({ step, role }) => {
  const renderStepContent = () => {
    switch (step) {
      case "account":
        return (
          <Stack gap={4}>
            <Text fontWeight="semibold" color="gray.700">
              创建您的账户
            </Text>
            {/* Account form will be implemented in task 2.2/2.3 */}
            <Box p={4} bg="gray.50" borderRadius="md" textAlign="center">
              <Text color="gray.500">账户信息表单待实现</Text>
            </Box>
          </Stack>
        )

      case "profile":
        return (
          <Stack gap={4}>
            <Text fontWeight="semibold" color="gray.700">
              完善基本资料
            </Text>
            {/* Profile form will be implemented in task 2.2/2.3 */}
            <Box p={4} bg="gray.50" borderRadius="md" textAlign="center">
              <Text color="gray.500">基本资料表单待实现</Text>
            </Box>
          </Stack>
        )

      case "role-specific":
        return (
          <Stack gap={4}>
            <Text fontWeight="semibold" color="gray.700">
              {role === "parent" ? "儿童档案信息" : "专业资质信息"}
            </Text>
            {/* Role-specific forms will be implemented in task 2.2/2.3 */}
            <Box p={4} bg="gray.50" borderRadius="md" textAlign="center">
              <Text color="gray.500">
                {role === "parent" ? "儿童档案表单待实现" : "专业资质表单待实现"}
              </Text>
            </Box>
          </Stack>
        )

      case "review":
        return (
          <Stack gap={4}>
            <Text fontWeight="semibold" color="gray.700">
              确认注册信息
            </Text>
            {/* Review section will be implemented in task 2.2/2.3 */}
            <Box p={4} bg="gray.50" borderRadius="md" textAlign="center">
              <Text color="gray.500">信息确认界面待实现</Text>
            </Box>
          </Stack>
        )

      default:
        return null
    }
  }

  return <>{renderStepContent()}</>
}

export default RegistrationStep