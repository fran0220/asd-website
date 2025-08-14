import { forwardRef } from "react"
import { Progress as ChakraProgress } from "@chakra-ui/react"

export interface ProgressProps {
  value?: number
  max?: number
  size?: "xs" | "sm" | "md" | "lg"
  colorPalette?: string
  striped?: boolean
  animated?: boolean
}

export const Progress = forwardRef<HTMLDivElement, ProgressProps>((props, ref) => {
  const { value, max = 100, ...rest } = props

  return (
    <ChakraProgress.Root value={value} max={max} ref={ref} {...rest}>
      <ChakraProgress.Track>
        <ChakraProgress.Range />
      </ChakraProgress.Track>
    </ChakraProgress.Root>
  )
})