import { HStack, Button } from "@chakra-ui/react"
import type { FC } from "react"

interface RegistrationWizardNavigationProps {
  currentStepIndex: number
  totalSteps: number
  isLoading: boolean
  isFormValid: boolean
  onPrevious: () => void
  onNext: () => void
  onComplete: () => void
  onCancel: () => void
}

export const RegistrationWizardNavigation: FC<RegistrationWizardNavigationProps> = ({
  currentStepIndex,
  totalSteps,
  isLoading,
  isFormValid,
  onPrevious,
  onNext,
  onComplete,
  onCancel,
}) => {
  const isFirstStep = currentStepIndex === 0
  const isLastStep = currentStepIndex === totalSteps - 1

  return (
    <HStack justify="space-between">
      <Button
        variant="ghost"
        onClick={isFirstStep ? onCancel : onPrevious}
        disabled={isLoading}
      >
        {isFirstStep ? "取消" : "上一步"}
      </Button>

      <HStack gap={2}>
        {isLastStep ? (
          <Button
            colorPalette="blue"
            onClick={onComplete}
            loading={isLoading}
            loadingText="注册中..."
            disabled={!isFormValid}
          >
            完成注册
          </Button>
        ) : (
          <Button
            colorPalette="blue"
            onClick={onNext}
            disabled={isLoading}
          >
            下一步
          </Button>
        )}
      </HStack>
    </HStack>
  )
}

export default RegistrationWizardNavigation