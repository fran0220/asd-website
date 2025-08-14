import { forwardRef } from "react"
import { Alert as ChakraAlert } from "@chakra-ui/react"

export interface AlertProps {
  status?: "success" | "error" | "warning" | "info"
  size?: "sm" | "md" | "lg"
  variant?: "subtle" | "solid" | "outline"
  children: React.ReactNode
}

export const Alert = forwardRef<HTMLDivElement, AlertProps>((props, ref) => {
  const { children, status = "info", ...rest } = props

  return (
    <ChakraAlert.Root status={status} ref={ref} {...rest}>
      <ChakraAlert.Indicator />
      <ChakraAlert.Content>
        {children}
      </ChakraAlert.Content>
    </ChakraAlert.Root>
  )
})