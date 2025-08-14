# 4. 组件标准

所有组件的设计和实现都必须严格遵循 `docs/front-end-spec.md` 中定义的 UI/UX 规范。

**1. 组件模板 (Component Template)**

每个新的 React 组件都应遵循以下模板，以确保一致性、类型安全和可维护性。此模板基于 Chakra UI 的工厂函数 `chakra`，以实现最佳的样式 props 支持。

```typescript
import { chakra, As, HTMLChakraProps } from "@chakra-ui/react";
import { FC } from "react";

// 1. 定义 Props 接口，继承 HTMLChakraProps 以接收样式 props
interface CustomComponentProps extends HTMLChakraProps<"div"> {
  // 在这里定义组件的特定 props
  variant?: "primary" | "secondary";
}

// 2. 创建组件，使用 chakra 工厂函数包裹
const CustomComponent: FC<CustomComponentProps> = (props) => {
  const { children, variant = "primary", ...rest } = props;

  // 3. 使用 chakra("element") 并传入 rest props
  return (
    <chakra.div {...rest}>
      {/* 组件内部逻辑 */}
      {children}
    </chakra.div>
  );
};

export default CustomComponent;
```

**2. 命名约定 (Naming Conventions)**

-   **组件文件:** 使用 `PascalCase` 命名，例如 `PrimaryButton.tsx`。
-   **样式文件:** 如果需要单独的样式文件，使用 `kebab-case`，例如 `primary-button.styles.ts`。
-   **Hooks:** 使用 `use` 前缀和 `camelCase`，例如 `useUserDetails.ts`。
-   **类型定义:** 在组件文件中，Props 接口应为 `ComponentNameProps`，例如 `PrimaryButtonProps`。

**3. 核心组件实现原则**

根据 `front-end-spec.md`，以下核心组件将作为我们设计系统的基础，并在 `src/components/shared/` 目录下优先实现：

-   `PrimaryButton`: 用于所有主要的号召性用语（CTA）。
-   `InfoCard`: 用于在列表中展示用户或需求。
-   `ChatTab`: 用于匹配页面的上下文聊天体验。

所有这些组件都将基于 Chakra UI 进行封装和样式化，确保与 `src/styles/theme.ts` 中定义的主题（如主色调 `#2B6CB0`）保持一致。
