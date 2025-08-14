import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react"

const config = defineConfig({
  theme: {
    tokens: {
      colors: {
        brand: {
          50: { value: "#e6f3ff" },
          100: { value: "#cce7ff" }, 
          200: { value: "#99cfff" },
          300: { value: "#66b7ff" },
          400: { value: "#339fff" },
          500: { value: "#2B6CB0" }, // Primary brand color
          600: { value: "#235a96" },
          700: { value: "#1b477c" },
          800: { value: "#133462" },
          900: { value: "#0b2148" },
          950: { value: "#05152f" },
        },
      },
      fonts: {
        heading: { value: `Nunito, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif` },
        body: { value: `Nunito, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif` },
      },
      breakpoints: {
        sm: { value: "480px" },
        md: { value: "768px" }, 
        lg: { value: "992px" },
        xl: { value: "1280px" },
      },
    },
    semanticTokens: {
      colors: {
        brand: {
          solid: { value: "{colors.brand.500}" },
          contrast: { value: "white" },
          fg: { 
            value: { 
              _light: "{colors.brand.700}", 
              _dark: "{colors.brand.300}" 
            } 
          },
          muted: { value: "{colors.brand.100}" },
          subtle: { value: "{colors.brand.50}" },
          emphasized: { value: "{colors.brand.600}" },
          focusRing: { value: "{colors.brand.500}" },
        },
      },
    },
  },
})

export const system = createSystem(defaultConfig, config);