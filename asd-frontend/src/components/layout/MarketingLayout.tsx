import { Box } from "@chakra-ui/react"
import { Outlet } from "react-router-dom"

export function MarketingLayout() {
  return (
    <Box
      minHeight="100vh"
      display="flex"
      flexDirection="column"
    >
      <Outlet />
    </Box>
  )
}