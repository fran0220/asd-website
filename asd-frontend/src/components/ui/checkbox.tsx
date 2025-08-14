import { forwardRef } from "react"
import { Checkbox as ChakraCheckbox } from "@chakra-ui/react"

export interface CheckboxProps {
  checked?: boolean
  defaultChecked?: boolean
  onChange?: (event: { target: { checked: boolean } }) => void
  disabled?: boolean
  size?: "xs" | "sm" | "md" | "lg"
  colorPalette?: string
  children?: React.ReactNode
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>((props, ref) => {
  const { children, checked, onChange, ...rest } = props

  return (
    <ChakraCheckbox.Root 
      checked={checked}
      onCheckedChange={(details) => {
        if (onChange) {
          onChange({ target: { checked: details.checked === true } })
        }
      }}
      {...rest}
    >
      <ChakraCheckbox.HiddenInput ref={ref} />
      <ChakraCheckbox.Control>
        <ChakraCheckbox.Indicator />
      </ChakraCheckbox.Control>
      {children && (
        <ChakraCheckbox.Label>{children}</ChakraCheckbox.Label>
      )}
    </ChakraCheckbox.Root>
  )
})