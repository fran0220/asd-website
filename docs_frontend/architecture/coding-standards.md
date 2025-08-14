# Frontend Developer Standards

This document outlines the coding standards, conventions, and best practices that all frontend developers on the "知行启赋" project must adhere to. These standards are designed to ensure code quality, consistency, and maintainability.

## Component Standards

All component design and implementation must strictly follow the UI/UX specifications defined in `docs/front-end-spec.md`.

### 1. Component Template

Every new React component should follow this template to ensure consistency, type safety, and maintainability. This template is based on Chakra UI's factory function `chakra` for optimal style props support.

```typescript
import { chakra, As, HTMLChakraProps } from "@chakra-ui/react";
import { FC } from "react";

// 1. Define the Props interface, extending HTMLChakraProps to accept style props
interface CustomComponentProps extends HTMLChakraProps<"div"> {
  // Define component-specific props here
  variant?: "primary" | "secondary";
}

// 2. Create the component, wrapped with the chakra factory function
const CustomComponent: FC<CustomComponentProps> = (props) => {
  const { children, variant = "primary", ...rest } = props;

  // 3. Use chakra("element") and pass the rest of the props
  return (
    <chakra.div {...rest}>
      {/* Component internal logic */}
      {children}
    </chakra.div>
  );
};

export default CustomComponent;
```

### 2. Naming Conventions

-   **Component Files:** Use `PascalCase`, e.g., `PrimaryButton.tsx`.
-   **Style Files:** If a separate style file is needed, use `kebab-case`, e.g., `primary-button.styles.ts`.
-   **Hooks:** Use the `use` prefix and `camelCase`, e.g., `useUserDetails.ts`.
-   **Type Definitions:** In component files, the Props interface should be `ComponentNameProps`, e.g., `PrimaryButtonProps`.

## Critical Coding Rules

1.  **Type Safety First:** The use of the `any` type is forbidden. All function parameters, return values, and complex objects must have explicit TypeScript type definitions.
2.  **Props Destructuring:** Component props must be destructured in the function signature, with default values provided for optional props.
3.  **Constant Enums:** For frequently used string literals (like event names, status values), `const` enums should be used.
4.  **Absolute Path Imports:** Imports of internal project modules must use absolute paths based on the `paths` configuration in `tsconfig.json` (e.g., `@/components/shared/Button`), and relative paths (`../../components/...`) are forbidden.
5.  **Environment Variable Access:** Environment variables must only be accessed via `import.meta.env.VITE_...`. Hardcoding any configuration in the code is forbidden.
6.  **Error Handling:** All API requests must handle the `error` state and provide clear feedback to the user. "Silent failures" are forbidden.

## Quick Reference

-   **Development Server:**
    ```bash
    pnpm dev
    ```
-   **Production Build:**
    ```bash
    pnpm build
    ```
-   **Run Tests:**
    ```bash
    pnpm test
    ```
-   **Code Formatting and Linting:**
    ```bash
    pnpm lint
    pnpm format
    ```
-   **Key File Naming Conventions:**
    -   Components: `PascalCase.tsx` (e.g., `UserInfoCard.tsx`)
    -   Hooks: `useCamelCase.ts` (e.g., `useAuth.ts`)
    -   API Services: `api.ts` (located in `features` directory)
    -   Store: `camelCaseStore.ts` (e.g., `authStore.ts`)
-   **Project-Specific Patterns:**
    -   **Fetching Server Data:** Always use a custom React Query Hook (`use...`).
    -   **Modifying Server Data:** Always use React Query's `useMutation`.
    -   **Accessing Global State:** Always access state via the corresponding Zustand store Hook (`use...Store`).