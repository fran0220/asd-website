import { Box } from "@chakra-ui/react"
import { useNavigate } from "react-router-dom"
import { HeroSection } from "./components/HeroSection"
import { ValueProposition } from "./components/ValueProposition"
import { FeaturesSection } from "./components/FeaturesSection"
import { TestimonialsSection } from "./components/TestimonialsSection"

export function LandingPage() {
  const navigate = useNavigate()

  const handleSignUp = () => {
    navigate("/register")
  }


  return (
    <Box>
      {/* Hero Section */}
      <HeroSection onSignUp={handleSignUp} />
      
      {/* Value Proposition Section */}
      <ValueProposition />

      {/* Features Section */}
      <FeaturesSection />

      {/* Testimonials Section */}
      <TestimonialsSection />
      
      {/* Additional CTA Button for scrolling users */}
      <Box
        position="fixed"
        bottom={8}
        right={8}
        zIndex={1000}
      >
        {/* This could be enhanced with scroll detection */}
      </Box>
    </Box>
  )
}