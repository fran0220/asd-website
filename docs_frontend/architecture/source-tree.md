# Project Structure

To ensure code maintainability, scalability, and team collaboration efficiency, the frontend project will follow principles of Feature-Driven and Domain-Driven Design (DDD). We will create the following structure within the `asd-frontend/` directory:

```plaintext
/asd-frontend
├── public/                  # Static assets, like favicons, robots.txt
├── src/
│   ├── api/                 # API request layer, encapsulating all backend interactions
│   ├── assets/              # Non-code assets like images, fonts
│   ├── components/          # UI component library
│   │   ├── layout/          # Page layout components (e.g., Navbar, Sidebar, Footer)
│   │   ├── shared/          # Reusable atomic components (Button, Input, Card)
│   │   └── system/          # System-level components (e.g., ErrorBoundary, Router)
│   ├── config/              # Application configuration (environment variables, route table)
│   ├── features/            # **Core business feature modules (organized by domain)**
│   │   ├── auth/            # User authentication (login, register, forgot password)
│   │   ├── collaboration/   # Collaboration management (organizations, courses, payments)
│   │   ├── matching/        # Matching and consultation
│   │   └── profile/         # User profile management
│   ├── hooks/               # Custom React Hooks
│   ├── lib/                 # Configuration or wrappers for third-party libraries (e.g., axios instance)
│   ├── pages/               # Page-level components (routing entry points)
│   │   ├── marketing/       # **Marketing Pages**
│   │   │   ├── LandingPage.tsx
│   │   │   └── components/
│   │   ├── app/             # **Core Application Pages**
│   │   │   ├── MatchingPage.tsx
│   │   │   ├── CollaborationPage.tsx
│   │   │   └── ...
│   │   └── AuthPage.tsx
│   ├── providers/           # React Context Providers (Theme, Auth, AI)
│   ├── services/            # Cross-feature application services (e.g., notification service)
│   ├── store/               # Global state management (Zustand)
│   ├── styles/              # Global styles and Chakra UI theme
│   ├── types/               # Global TypeScript type definitions
│   ├── utils/               # General utility functions
│   ├── App.tsx              # Application root component
│   └── main.tsx             # Application entry point
├── .eslintrc.cjs
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts