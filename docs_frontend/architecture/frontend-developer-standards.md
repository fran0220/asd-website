# 11. 前端开发者标准

为了确保代码质量、一致性和长期可维护性，所有开发者都应遵循以下标准。

**1. 关键编码规则 (Critical Coding Rules)**

-   **类型安全优先:** 杜绝使用 `any` 类型。所有函数参数、返回值和复杂对象都必须有明确的 TypeScript 类型定义。
-   **Props 解构:** 组件的 props 必须在函数签名中进行解构，并为可选 props 提供默认值。
-   **常量枚举:** 对于重复使用的字符串字面量（如事件名、状态值），应使用 `const` 枚举进行定义。
-   **绝对路径导入:** 项目内部模块的导入必须使用基于 `tsconfig.json` 中 `paths` 配置的绝对路径（例如 `@/components/shared/Button`），禁止使用相对路径（`../../components/...`）。
-   **环境变量访问:** 只能通过 `import.meta.env.VITE_...` 的方式访问环境变量，禁止在代码中硬编码任何配置。
-   **错误处理:** 所有 API 请求都必须处理 `error` 状态，并向用户提供清晰的反馈，禁止“静默失败”。

**2. 快速参考 (Quick Reference)**

-   **开发服务器:**
    ```bash
    pnpm dev
    ```
-   **生产构建:**
    ```bash
    pnpm build
    ```
-   **运行测试:**
    ```bash
    pnpm test
    ```
-   **代码格式化与检查:**
    ```bash
    pnpm lint
    pnpm format
    ```
-   **关键文件命名约定:**
    -   组件: `PascalCase.tsx` (e.g., `UserInfoCard.tsx`)
    -   Hooks: `useCamelCase.ts` (e.g., `useAuth.ts`)
    -   API 服务: `api.ts` (位于 `features` 目录下)
    -   Store: `camelCaseStore.ts` (e.g., `authStore.ts`)
-   **项目特定模式:**
    -   **获取服务端数据:** 始终使用 React Query 的自定义 Hook (`use...`)。
    -   **修改服务端数据:** 始终使用 React Query 的 `useMutation`。
    -   **访问全局状态:** 始终通过相应的 Zustand store Hook (`use...Store`) 获取。