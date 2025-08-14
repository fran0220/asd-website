import { createBrowserRouter, Navigate } from "react-router-dom"
import { MarketingLayout } from "../components/layout/MarketingLayout"
import { AppLayout } from "../components/layout/AppLayout"
import { ProtectedRoute } from "../components/system/ProtectedRoute"
import { LandingPage } from "../pages/marketing/LandingPage"
import { AuthPage } from "../pages/AuthPage"
import { RegisterPage } from "../pages/auth/RegisterPage"
import { MatchingPage } from "../pages/app/MatchingPage"
import { CollaborationPage } from "../pages/app/CollaborationPage"
import { OrganizationWorkspace } from "../pages/app/OrganizationWorkspace"
import { AIAssistantPage } from "../pages/app/AIAssistantPage"
import { FeaturesPage } from "../pages/app/FeaturesPage"
import { ScaleAssessmentCenter } from "../pages/features/ScaleAssessmentCenter"
import { ScaleFormPage } from "../pages/features/ScaleFormPage"
import { ScaleResultsPage } from "../pages/features/ScaleResultsPage"
import { MultimodalAnalysisPage } from "../pages/features/MultimodalAnalysisPage"
import { AnalysisProgressPage } from "../pages/features/AnalysisProgressPage"
import { MultimodalResultsPage } from "../pages/features/MultimodalResultsPage"
import { AnalysisResultsPage } from "../pages/features/AnalysisResultsPage"
import ProfilePage from "../pages/app/ProfilePage"

export const router = createBrowserRouter([
  {
    path: "/",
    element: <MarketingLayout />,
    children: [
      {
        index: true,
        element: <LandingPage />
      },
      {
        path: "auth",
        element: <AuthPage />
      },
      {
        path: "register",
        element: <RegisterPage />
      }
    ]
  },
  {
    path: "/app",
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/app/matching" replace />
      },
      {
        path: "matching",
        element: <MatchingPage />
      },
      {
        path: "collaboration", 
        element: <CollaborationPage />
      },
      {
        path: "organization/:organizationId",
        element: <OrganizationWorkspace />
      },
      {
        path: "ai-assistant",
        element: <AIAssistantPage />
      },
      {
        path: "features",
        element: <FeaturesPage />
      },
      {
        path: "profile",
        element: <ProfilePage />
      }
    ]
  },
  {
    path: "/scale-assessment",
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <ScaleAssessmentCenter />
      },
      {
        path: ":scaleId/form",
        element: <ScaleFormPage />
      },
      {
        path: ":scaleId/results",
        element: <ScaleResultsPage />
      }
    ]
  },
  {
    path: "/multimodal-analysis",
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <MultimodalAnalysisPage />
      },
      {
        path: "progress",
        element: <AnalysisProgressPage />
      },
      {
        path: "results",
        element: <MultimodalResultsPage />
      }
    ]
  },
  {
    path: "/analysis-results",
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <AnalysisResultsPage />
      }
    ]
  },
])