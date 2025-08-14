# Frontend Tech Stack

This document outlines the key technologies, frameworks, and libraries selected for the frontend development of the "知行启赋" project. The choices are based on the requirements detailed in the PRD and the architectural principles established in the main architecture document.

## Technology Stack Table

| Category | Technology | Version | Purpose | Rationale |
| :--- | :--- | :--- | :--- | :--- |
| **Framework** | React | 18+ | To build the user interface. | Industry standard, mature ecosystem, meets complex SPA requirements. |
| **Build Tool** | Vite | 5+ | Next-gen frontend development and build tool. | Provides extremely fast cold starts and HMR, significantly improving development efficiency. |
| **UI Library** | Chakra UI | 3+ | Provides a comprehensive set of composable and accessible UI components. | Follows WAI-ARIA standards, highly compatible with our design system approach, and easily customizable via theming. |
| **State Management** | Zustand + React Query | 4+ / 5+ | To manage client-side and server-side state in layers. | Zustand is lightweight and simple for global client state; React Query is the best practice for handling asynchronous server state, effectively managing cache, retries, and data synchronization. |
| **Routing** | React Router | 6+ | Standard routing solution for React applications. | Powerful, supports code splitting and lazy loading, meeting complex SPA routing needs. |
| **Authentication** | Better Auth | Latest | Provides complete user authentication and organization management. | Deeply integrates organization, invitation, role, and permission management, perfectly fitting the project's complex collaboration model. |
| **AI Integration** | CopilotKit | Latest | Provides frontend AI chat and agent capabilities. | Enables deep integration of AI with application state and functions via `useCopilotReadable` and `useCopilotAction` for true intelligent collaboration. |
| **Styling** | Chakra UI (CSS-in-JS) | - | Component-inline styling and theming. | Seamlessly integrates with the component library, supports responsiveness and theming, providing an excellent developer experience. |
| **Testing** | Vitest + React Testing Library | Latest | Unit and component testing. | Vitest integrates seamlessly with the Vite ecosystem and offers superior performance; RTL encourages writing user-oriented tests. |
| **Form Handling** | React Hook Form | 7+ | High-performance, flexible form solution. | Decoupled from component libraries, excellent performance, and easily handles complex form validation and state management. |
| **Package Manager**| pnpm | 8+ | Dependency management | Fast, efficient in disk space usage, and consistent with the backend. |