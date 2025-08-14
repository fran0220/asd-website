import { Provider } from "./components/ui/provider"
import { RouterProvider } from "react-router-dom"
import { router } from "./config/routes"
import { CopilotKit } from "@copilotkit/react-core"

function App() {
  return (
    <Provider>
      <CopilotKit 
        // For development - replace with actual Copilot Cloud API key or self-hosted endpoint
        runtimeUrl={import.meta.env.VITE_COPILOT_RUNTIME_URL || "/api/copilotkit"}
      >
        <RouterProvider router={router} />
      </CopilotKit>
    </Provider>
  )
}

export default App
