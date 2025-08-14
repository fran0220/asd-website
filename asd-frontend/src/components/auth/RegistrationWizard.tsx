import { chakra } from "@chakra-ui/react"
import type { HTMLChakraProps } from "@chakra-ui/react"
import { 
  Stack,
  Button,
  Text,
  HStack,
  Box
} from "@chakra-ui/react"
import { Alert } from "../ui/alert"
import { Progress } from "../ui/progress"
import RegistrationStep from "./RegistrationStep"
import RegistrationWizardNavigation from "./RegistrationWizardNavigation"
import type { FC } from "react"
import { useState } from "react"
import type { UserRole } from "./RoleSelection"

interface RegistrationWizardProps extends HTMLChakraProps<"div"> {
  role: UserRole
  onComplete?: (data: RegistrationData) => Promise<void>
  onCancel?: () => void
}

export interface RegistrationData {
  role: UserRole
  accountInfo: {
    email: string
    password: string
    confirmPassword: string
  }
  basicProfile: {
    name: string
    phone?: string
    location?: string
  }
  roleSpecific: ParentData | ProfessionalData
}

export interface ParentData {
  children: Array<{
    name: string
    age: number
    gender: "male" | "female" | "other"
    concerns?: string
  }>
}

export interface ProfessionalData {
  professionalInfo: {
    title: string
    specializations: string[]
    experience: number
    education: string
  }
  credentials: {
    licenseNumber?: string
    certifications: string[]
  }
}

type RegistrationStep = "account" | "profile" | "role-specific" | "review"

const steps: { id: RegistrationStep; title: string }[] = [
  { id: "account", title: "账户信息" },
  { id: "profile", title: "基本资料" },
  { id: "role-specific", title: "详细信息" },
  { id: "review", title: "确认信息" }
]

const RegistrationWizard: FC<RegistrationWizardProps> = (props) => {
  const { role, onComplete, onCancel, ...rest } = props
  const [currentStep, setCurrentStep] = useState<RegistrationStep>("account")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string>("")
  
  const [registrationData, setRegistrationData] = useState<Partial<RegistrationData>>({
    role,
    accountInfo: {
      email: "",
      password: "",
      confirmPassword: ""
    },
    basicProfile: {
      name: "",
      phone: "",
      location: ""
    },
    roleSpecific: role === "parent" 
      ? { children: [] } 
      : { 
          professionalInfo: {
            title: "",
            specializations: [],
            experience: 0,
            education: ""
          },
          credentials: {
            licenseNumber: "",
            certifications: []
          }
        }
  })

  const currentStepIndex = steps.findIndex(step => step.id === currentStep)
  const progress = ((currentStepIndex + 1) / steps.length) * 100

  const updateRegistrationData = (section: keyof RegistrationData, data: any) => {
    setRegistrationData(prev => ({
      ...prev,
      [section]: { ...prev[section], ...data }
    }))
  }

  const handleNext = () => {
    const currentIndex = steps.findIndex(step => step.id === currentStep)
    if (currentIndex < steps.length - 1) {
      setCurrentStep(steps[currentIndex + 1].id)
    }
  }

  const handlePrevious = () => {
    const currentIndex = steps.findIndex(step => step.id === currentStep)
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1].id)
    }
  }

  const handleComplete = async () => {
    if (!onComplete || !isFormValid()) return
    
    setIsLoading(true)
    setError("")

    try {
      await onComplete(registrationData as RegistrationData)
    } catch (err) {
      setError(err instanceof Error ? err.message : "注册失败，请稍后重试")
    } finally {
      setIsLoading(false)
    }
  }

  const isFormValid = (): boolean => {
    // Basic validation - this would be expanded in real implementation
    if (!registrationData.accountInfo?.email || !registrationData.accountInfo?.password) {
      return false
    }
    if (registrationData.accountInfo.password !== registrationData.accountInfo.confirmPassword) {
      return false
    }
    if (!registrationData.basicProfile?.name) {
      return false
    }
    return true
  }


  return (
    <chakra.div {...rest}>
      <Stack gap={6}>
        {error && (
          <Alert status="error" size="sm">
            {error}
          </Alert>
        )}

        {/* Progress indicator */}
        <Stack gap={2}>
          <HStack justify="space-between" alignItems="center">
            <Text fontSize="sm" fontWeight="medium" color="gray.600">
              第 {currentStepIndex + 1} 步，共 {steps.length} 步
            </Text>
            <Text fontSize="sm" color="gray.500">
              {steps[currentStepIndex].title}
            </Text>
          </HStack>
          <Progress value={progress} colorPalette="blue" size="sm" />
        </Stack>

        {/* Step content */}
        <Box minH="300px">
          <RegistrationStep step={currentStep} role={role} />
        </Box>

        {/* Navigation buttons */}
        <RegistrationWizardNavigation
          currentStepIndex={currentStepIndex}
          totalSteps={steps.length}
          isLoading={isLoading}
          isFormValid={isFormValid()}
          onPrevious={handlePrevious}
          onNext={handleNext}
          onComplete={handleComplete}
          onCancel={onCancel || (() => {})}
        />
      </Stack>
    </chakra.div>
  )
}

export default RegistrationWizard