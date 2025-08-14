# 知行启赋 前端架构文档

## 1. 模板与框架选择

根据产品需求文档（PRD）和对现有代码库的初步分析，本项目将基于 **Vite + React** 进行开发。Vite 作为一个现代化的构建工具，为我们提供了极速的冷启动和模块热更新（HMR），非常适合构建一个高性能、可扩展的单页应用（SPA）。

我们将不使用独立的启动模板（如 Create React App），而是在独立的 `asd-frontend/` 目录中进行开发。

## 2. 前端技术栈

本项目将采用一套现代、高效且高度可扩展的前端技术栈，以满足产品需求文档（PRD）中定义的复杂功能和高性能要求。

**技术栈详情表**

| Category | Technology | Version | Purpose | Rationale |
| :--- | :--- | :--- | :--- | :--- |
| **框架 (Framework)** | React | 18+ | 构建用户界面的核心库。 | 行业标准，生态成熟，满足复杂的单页应用（SPA）需求。 |
| **构建工具 (Build Tool)** | Vite | 5+ | 下一代前端开发与构建工具。 | 提供极速的冷启动和模块热更新（HMR），显著提升开发效率。 |
| **UI 库 (UI Library)** | Chakra UI | 3+ | 提供一整套可组合、可访问的 UI 组件。 | 遵循 WAI-ARIA 标准，与我们的设计系统方法高度契合，可通过主题化轻松定制。 |
| **状态管理 (State)** | Zustand + React Query | 4+ / 5+ | 分层管理客户端与服务端状态。 | Zustand 轻量、简单，适合全局客户端状态；React Query 是处理异步服务端状态的最佳实践，能有效管理缓存、重试和数据同步。 |
| **路由 (Routing)** | React Router | 6+ | 标准的 React 应用路由解决方案。 | 功能强大，支持代码分割和懒加载，满足 SPA 的复杂路由需求。 |
| **认证 (Authentication)** | Better Auth | 最新 | 提供完整的用户认证和组织管理功能。 | 深度集成组织、邀请、角色和权限管理，完美契合本项目复杂的协作模型。 |
| **AI 集成 (AI Integration)** | CopilotKit | 最新 | 提供前端 AI 聊天和智能体功能。 | 通过 `useCopilotReadable` 和 `useCopilotAction`，能将 AI 与应用状态和功能深度融合，实现真正的智能协作。 |
| **样式 (Styling)** | Chakra UI (CSS-in-JS) | - | 组件内联样式和主题化。 | 与组件库无缝集成，支持响应式和主题化，开发体验优秀。 |
| **测试 (Testing)** | Vitest + React Testing Library | 最新 | 单元和组件测试。 | Vitest 与 Vite 生态无缝集成，性能优越；RTL 鼓励编写面向用户的测试。 |
| **表单处理 (Forms)** | React Hook Form | 7+ | 高性能、灵活的表单解决方案。 | 与组件库解耦，性能出色，能轻松处理复杂的表单验证和状态管理。 |

## 3. 项目结构

为了确保代码的可维护性、可扩展性和团队协作效率，前端项目将遵循功能驱动（Feature-Driven）和领域驱动设计（DDD）相结合的原则进行组织。我们将在 `asd-frontend/` 目录下创建以下结构：

```plaintext
/asd-frontend
├── public/                  # 静态资源，如 favicons, robots.txt
├── src/
│   ├── api/                 # API 请求层，封装所有与后端的交互
│   ├── assets/              # 图片、字体等非代码资源
│   ├── components/          # UI 组件库
│   │   ├── layout/          # 页面布局组件 (如 Navbar, Sidebar, Footer)
│   │   ├── shared/          # 可在应用中随处复用的原子组件 (Button, Input, Card)
│   │   └── system/          # 系统级组件 (如 ErrorBoundary, Router)
│   ├── config/              # 应用配置 (环境变量、路由表)
│   ├── features/            # **核心业务功能模块 (按领域划分)**
│   │   ├── auth/            # 用户认证 (登录、注册、忘记密码)
│   │   ├── collaboration/   # 协作管理 (组织、课程、支付)
│   │   ├── matching/        # 匹配与咨询
│   │   └── profile/         # 用户个人资料管理
│   ├── hooks/               # 自定义 React Hooks
│   ├── lib/                 # 第三方库的配置或封装 (如 axios 实例)
│   ├── pages/               # 页面级组件 (路由入口)
│   │   ├── marketing/       # **营销页面**
│   │   │   ├── LandingPage.tsx
│   │   │   └── components/
│   │   ├── app/             # **应用核心页面**
│   │   │   ├── MatchingPage.tsx
│   │   │   ├── CollaborationPage.tsx
│   │   │   └── ...
│   │   └── AuthPage.tsx
│   ├── providers/           # React Context Providers (主题、认证、AI)
│   ├── services/            # 跨功能的应用服务 (如通知服务)
│   ├── store/               # 全局状态管理 (Zustand)
│   ├── styles/              # 全局样式和 Chakra UI 主题
│   ├── types/               # 全局 TypeScript 类型定义
│   ├── utils/               # 通用工具函数
│   ├── App.tsx              # 应用根组件
│   └── main.tsx             # 应用入口文件
├── .eslintrc.cjs
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 4. 组件标准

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

## 5. 状态管理 (State Management)

本项目采用分层式的状态管理策略，以清晰地分离不同类型的状态，确保应用的可维护性和性能。

**1. 核心原则**

-   **服务端状态 vs. 客户端状态:** 严格区分来自后端的异步数据（服务端状态）和纯粹在前端维护的 UI 状态（客户端状态）。
-   **React Query 为主:** 优先使用 React Query 管理所有与服务器的交互。只有当数据不适合放入缓存或需要在多个组件间共享非服务端状态时，才考虑使用 Zustand。
-   **原子化 Store:** Zustand 的 store 应保持小而专注，每个 store 只负责一个特定的领域（如 `authStore`, `uiStore`）。

**2. 状态管理库**

-   **React Query (TanStack Query):** 用于管理所有服务端状态，包括数据获取、缓存、重新验证和乐观更新。
-   **Zustand:** 用于管理全局客户端状态，例如用户认证信息、UI 主题、当前激活的组织等。

**3. Store 结构 (Zustand)**

我们将在 `src/store/` 目录下创建多个独立的 store 文件，每个文件负责一个特定的状态领域。

**示例: `authStore.ts`**

这个 store 将负责管理用户的认证状态和当前激活的组织信息，这些信息由 Better Auth 客户端提供，并需要在整个应用中共享。

```typescript
import { create } from 'zustand';
import { User, Organization } from 'better-auth'; // 假设的类型

interface AuthState {
  user: User | null;
  activeOrganization: Organization | null;
  setUser: (user: User | null) => void;
  setActiveOrganization: (org: Organization | null) => void;
  clearAuthState: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  activeOrganization: null,
  setUser: (user) => set({ user }),
  setActiveOrganization: (org) => set({ activeOrganization: org }),
  clearAuthState: () => set({ user: null, activeOrganization: null }),
}));
```

**4. React Query 缓存策略**

React Query 的默认缓存策略（`stale-while-revalidate`）非常适合我们的应用场景。我们将主要依赖其默认配置，但在特定情况下会进行调整：

-   **`staleTime`:** 对于不经常变化的数据（如用户个人资料），我们会设置一个较长的 `staleTime`（例如 5 分钟），以减少不必要的背景 refetch。
-   **`cacheTime`:** 默认的 5 分钟缓存垃圾回收时间是合理的。
-   **Query Keys:** 我们将采用结构化的 Query Keys，通常是数组形式，例如 `['collaborations', { orgId: '123' }]`，以便于精确地进行缓存失效和更新。

**5. 状态集成方案**

-   **认证状态:** Better Auth 的 `useSession` 和 `useActiveOrganization` Hooks 的返回值将被同步到 `useAuthStore` 中，以便在非组件上下文（如 API 请求拦截器）中使用。
-   **AI 对话状态:** CopilotKit 内部管理其对话历史。我们将使用 `useCopilotChat` Hook 来以编程方式与 AI 交互，而不需要将其状态放入全局 store。
-   **实时通信 (SSE):** SSE 事件将在一个专门的 `NotificationService` 中被监听，该服务会直接调用 React Query 的 `queryClient.setQueryData` 来实时更新相关的缓存数据（如聊天消息、通知列表），从而驱动 UI 自动刷新。

## 6. API 集成 (API Integration)

为了实现前后端的顺畅通信，并遵循“胖后端-瘦前端”的原则，我们将建立一个标准化的 API 集成层。

**1. API 客户端配置**

我们将在 `src/lib/axios.ts` 中创建一个全局的 Axios 实例。这个实例将负责：

-   **统一 Base URL:** 从环境变量 (`VITE_API_BASE_URL`) 中读取后端 API 的根路径（例如 `http://localhost:3000/api/v1`）。
-   **请求拦截器:** 在每个请求发送前，自动附加认证所需的 Cookie 或 Token。
-   **响应拦截器:** 统一处理来自后端的成功和错误响应，为 React Query 提供一致的数据结构。

```typescript
// src/lib/axios.ts
import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  withCredentials: true, // 确保跨域请求能携带 Cookie
});

// 请求拦截器 (示例)
apiClient.interceptors.request.use((config) => {
  // 如果未来需要 Token 认证，可以在这里附加
  return config;
});

// 响应拦截器 (示例)
apiClient.interceptors.response.use(
  (response) => response.data, // 直接返回 data 字段
  (error) => {
    // 统一错误处理逻辑
    return Promise.reject(error.response?.data || error);
  }
);

export default apiClient;
```

**2. API 服务模板 (Service Template)**

所有的 API 请求都将封装在 `src/features/[featureName]/api.ts` 文件中。每个文件将导出一系列使用 React Query 的自定义 Hooks。

**示例: 获取协作项目列表 (`useGetCollaborations`)**

这个 Hook 将封装获取特定组织下协作项目列表的逻辑。

```typescript
// src/features/collaboration/api.ts
import { useQuery } from '@tanstack/react-query';
import apiClient from '@/lib/axios';
import { Collaboration } from '@/types'; // 假设的类型

// 1. 定义获取数据的函数
const getCollaborations = async (organizationId: string): Promise<Collaboration[]> => {
  return apiClient.get(`/collaborations`, { params: { organizationId } });
};

// 2. 创建自定义 Hook
export const useGetCollaborations = (organizationId: string) => {
  return useQuery<Collaboration[], Error>({
    queryKey: ['collaborations', organizationId], // 结构化的 Query Key
    queryFn: () => getCollaborations(organizationId),
    enabled: !!organizationId, // 只有当 organizationId 存在时才执行查询
  });
};
```

**3. 统一错误处理**

-   **API 层:** Axios 响应拦截器会捕获所有网络和服务器错误，并将其转化为一个标准的错误对象。
-   **UI 层:** React Query 的 `useQuery` 和 `useMutation` Hooks 会在其返回的 `error` 对象中提供这个错误。我们将创建一个全局的 `ApiErrorBoundary` 或在每个页面/组件中使用 `error` 对象来向用户显示统一的 Toast 错误消息，这完全符合 PRD 中 `NFR11` 的要求。

## 7. 路由 (Routing)

应用的路由系统将使用 `React Router v6` 进行构建，采用中心化的路由配置，并实现基于认证状态的路由保护。

**1. 路由配置 (`src/config/routes.tsx`)**

我们将在一个中心文件中定义所有的路由规则，以便于管理和查阅。该配置将利用 `createBrowserRouter` 来创建路由实例。

```typescript
// src/config/routes.tsx
import { createBrowserRouter, Navigate } from 'react-router-dom';
import MarketingLayout from '@/components/layout/MarketingLayout';
import AppLayout from '@/components/layout/AppLayout';
import LandingPage from '@/pages/marketing/LandingPage';
import AuthPage from '@/pages/AuthPage';
import MatchingPage from '@/pages/app/MatchingPage';
import CollaborationPage from '@/pages/app/CollaborationPage';
// ... import other pages

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MarketingLayout />,
    children: [
      { index: true, element: <LandingPage /> },
      { path: 'login', element: <AuthPage /> },
      { path: 'register', element: <AuthPage /> },
    ],
  },
  {
    path: '/app',
    element: <ProtectedRoute><AppLayout /></ProtectedRoute>,
    children: [
      { index: true, element: <Navigate to="/app/matching" replace /> },
      { path: 'matching', element: <MatchingPage /> },
      { path: 'collaboration', element: <CollaborationPage /> },
      // ... other protected app routes
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />, // 404 Not Found Page
  }
]);
```

**2. 路由布局 (Layouts)**

-   **`MarketingLayout`:** 用于公共页面（如营销首页、登录/注册页），不包含需要认证的导航元素。
-   **`AppLayout`:** 用于应用核心页面，包含主导航栏（Tab 栏）、页头等，并通过 `Outlet` 渲染子路由内容。

**3. 受保护路由 (Protected Routes)**

我们将创建一个 `ProtectedRoute` 组件，用于包裹所有需要用户登录才能访问的路由。该组件会检查用户的认证状态（通过 `useAuthStore`），如果用户未登录，则重定向到登录页面。

```typescript
// src/components/system/ProtectedRoute.tsx
import { FC, ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';

interface ProtectedRouteProps {
  children: ReactNode;
}

const ProtectedRoute: FC<ProtectedRouteProps> = ({ children }) => {
  const user = useAuthStore((state) => state.user);
  const location = useLocation();

  if (!user) {
    // 用户未登录，重定向到登录页，并保存当前位置以便登录后返回
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
```

**4. 404 (Not Found) 页面**

路由配置的末尾会有一个通配符路由 `*`，它将匹配所有未定义的路径，并渲染一个统一的 `NotFoundPage` 组件，为用户提供清晰的反馈。

## 8. 样式指南 (Styling Guidelines)

本项目的样式系统完全基于 Chakra UI 的主题化能力，所有设计决策均源自 `docs/front-end-spec.md`。核心样式将在 `src/styles/theme.ts` 文件中进行中心化管理。

**1. 样式化方法 (Styling Approach)**

-   **首选主题化:** 优先通过扩展 Chakra UI 的主题来定义颜色、字体、间距和组件变体。
-   **次选样式 Props:** 对于一次性的、非重用的样式，直接在组件上使用 Chakra UI 的样式 props (如 `bg`, `p`, `color`)。
-   **避免 `css` Prop:** 尽量避免使用 `css` prop 或创建独立的 CSS 文件，以保持样式的一致性和可维护性。

**2. 全局主题变量 (`src/styles/theme.ts`)**

以下是根据 `front-end-spec.md` 规范定义的核心主题对象：

```typescript
// src/styles/theme.ts
import { extendTheme } from '@chakra-ui/react';

const theme = extendTheme({
  // **2.1 调色板 (Color Palette)**
  colors: {
    brand: {
      primary: '#2B6CB0', // 主色调
      // 可以在这里扩展 50-900 的色阶
    },
    semantic: {
      success: '#38A169',
      warning: '#DD6B20',
      error: '#C53030',
    },
    // Chakra UI 的默认 gray 色盘已满足 Neutrals 的需求
  },

  // **2.2 字体排印 (Typography)**
  fonts: {
    heading: "'Nunito', sans-serif",
    body: "'Nunito', sans-serif",
  },
  fontSizes: {
    xs: '0.75rem',  // 12px
    sm: '0.875rem', // 14px
    md: '1rem',     // 16px (base)
    lg: '1.125rem', // 18px
    xl: '1.25rem',  // 20px
    '2xl': '1.5rem',  // 24px (H1)
    // ... 可根据需要扩展更多尺寸
  },

  // **2.3 响应式断点 (Breakpoints)**
  breakpoints: {
    sm: '30em',  // 480px
    md: '48em',  // 768px
    lg: '62em',  // 992px
    xl: '80em',  // 1280px
  },

  // **2.4 组件覆盖 (Component Overrides)**
  components: {
    Button: {
      baseStyle: {
        fontWeight: 'bold',
      },
      variants: {
        solid: (props: any) => ({
          bg: props.colorScheme === 'brand' ? 'brand.primary' : undefined,
        }),
      },
    },
    // 在这里可以继续为 InfoCard, ChatTab 等核心组件定义样式
  },
});

export default theme;
```

**3. 暗黑模式 (Dark Mode)**

我们将利用 Chakra UI 内置的暗黑模式支持和 `semanticTokens`。在 `theme.ts` 中，我们会为 `colors` 和其他需要适应暗黑模式的 token 定义 `_dark` 状态，Chakra UI 会自动根据系统或用户偏好进行切换。

## 9. 测试要求 (Testing Requirements)

为了确保应用的健壮性、可靠性和高性能，我们将实施一个全面的测试金字塔策略，覆盖从单元测试到端到端测试的各个层面。

**1. 测试工具**

-   **测试运行器:** Vitest - 与 Vite 构建工具无缝集成，提供快速的测试执行。
-   **组件测试:** React Testing Library - 鼓励编写面向用户的测试，确保组件在真实使用场景下的行为正确。
-   **端到端 (E2E) 测试:** Playwright - 提供强大的跨浏览器测试能力，用于验证关键用户流程。
-   **代码覆盖率:** Vitest Coverage (内置 c8/v8) - 用于追踪和报告代码覆盖率。

**2. 测试策略**

-   **单元测试 (Unit Tests):**
    -   **范围:** 重点测试独立的工具函数 (`utils`)、自定义 Hooks (`hooks`) 和复杂的业务逻辑函数。
    -   **目标:** 确保代码片段的逻辑正确性。
    -   **覆盖率要求:** 核心业务逻辑的代码覆盖率应达到 **80%** 以上。

-   **组件测试 (Component Tests):**
    -   **范围:** 测试 `components` 和 `features` 目录下的所有 UI 组件。
    -   **目标:** 验证组件的渲染、交互和可访问性是否符合预期。测试应模拟用户行为（如点击、输入），而不是测试组件的内部实现细节。
    -   **示例 (`PrimaryButton.test.tsx`):**
        ```typescript
        import { render, screen } from '@testing-library/react';
        import userEvent from '@testing-library/user-event';
        import PrimaryButton from '@/components/shared/PrimaryButton';

        test('renders button and handles click', async () => {
          const handleClick = vi.fn();
          render(<PrimaryButton onClick={handleClick}>Click Me</PrimaryButton>);

          const button = screen.getByRole('button', { name: /click me/i });
          expect(button).toBeInTheDocument();

          await userEvent.click(button);
          expect(handleClick).toHaveBeenCalledTimes(1);
        });
        ```

-   **集成测试 (Integration Tests):**
    -   **范围:** 测试多个组件协同工作的场景，特别是涉及 React Query 数据获取和 Zustand 状态变更的页面或复杂功能模块。
    -   **目标:** 确保组件之间的数据流和状态同步是正确的。API 请求应使用 Mock Service Worker (MSW) 进行拦截和模拟。

-   **端到端 (E2E) 测试:**
    -   **范围:** 覆盖 `docs/prd.md` 和 `docs/front-end-spec.md` 中定义的核心用户流程。
    -   **关键流程包括:**
        1.  新用户（家长/专家）的完整注册流程。
        2.  用户登录和登出。
        3.  在“匹配页面”进行筛选和发起聊天。
        4.  在“合作页面”创建和管理一个合作项目。
    -   **目标:** 模拟真实用户在真实浏览器环境中的操作，确保整个应用的端到端流程是通畅的。

**3. 性能测试**

-   我们将集成 Web Vitals 监控，并使用 Lighthouse 定期进行性能审计，确保应用性能符合 PRD 中定义的目标（FCP < 3s, Interaction Response < 100ms）。

## 10. 环境配置 (Environment Configuration)

本项目使用环境变量来管理不同部署环境下的配置。所有环境变量都将通过 Vite 的 `import.meta.env` 机制注入到应用中。

**1. 环境变量文件**

-   `.env`: 用于存储所有环境共享的、非敏感的默认值。**此文件应提交到版本控制。**
-   `.env.local`: 用于覆盖 `.env` 中的值，存储本地开发环境的特定配置。**此文件不应提交到版本控制。**
-   `.env.production`: 用于生产环境的特定配置。

**2. 必需的环境变量**

以下是应用运行所需的核心环境变量列表。请在 `.env.local` 文件中进行配置。

```env
# .env.local

# 1. 后端 API 的根 URL
# 用于 Axios 实例和 Better Auth 客户端，指向后端服务的地址。
# 示例: http://localhost:8000
VITE_API_BASE_URL=

# 2. CopilotKit Runtime 的 URL
# 指向处理 AI 聊天和 Action 的后端服务地址。
# 示例: http://localhost:8000/api/copilotkit
VITE_COPILOTKIT_RUNTIME_URL=

# 3. (可选) Copilot Cloud 公钥
# 如果使用 Copilot Cloud 的高级功能（如可观测性），需要提供此密钥。
VITE_COPILOTKIT_PUBLIC_API_KEY=
```

**3. 类型安全**

为了在代码中实现环境变量的类型安全和自动补全，我们将在 `src/vite-env.d.ts` 文件中定义其类型。

```typescript
// src/vite-env.d.ts
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  readonly VITE_COPILOTKIT_RUNTIME_URL: string;
  readonly VITE_COPILOTKIT_PUBLIC_API_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
```

## 11. 前端开发者标准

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