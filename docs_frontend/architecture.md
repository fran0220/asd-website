# 知行启赋 Architecture Document

## Template and Framework Selection

Based on the analysis of the PRD and UI/UX Specification, this project will be built from a clean foundation using the **Vite + React (TypeScript) starter**.

We are **not** using a pre-built UI theme or a comprehensive starter template that includes pre-designed pages. Instead, we will build our components from scratch using the Chakra UI library, guided by our custom UI/UX specification.

This approach provides maximum flexibility and ensures that the final product is perfectly tailored to our specific requirements, while still benefiting from Vite's exceptional development experience and performance.

### Change Log

| Date | Version | Description | Author |
| :--- | :--- | :--- | :--- |
| 2025-08-09 | 1.0 | Initial creation of the Frontend Architecture Document. | Winston (Architect) |

## Frontend Tech Stack

### Technology Stack Table
| Category | Technology | Version | Purpose | Rationale |
| :--- | :--- | :--- | :--- | :--- |
| **Framework** | React | 18+ | 构建用户界面的核心框架 | 强大的生态系统、组件化模型、团队熟悉度。 |
| **UI Library** | Chakra UI | 2+ | 提供高质量、可定制、无障碍的UI组件 | 优秀的开发体验、与设计系统高度契合、内置无障碍支持。 |
| **State Management** | Zustand + React Query | 4+ / 5+ | 管理客户端状态和服务端缓存 | Zustand轻量、简单；React Query是处理API交互的最佳实践。 |
| **Routing** | React Router | 6+ | 处理应用内的页面导航 | React社区的标准选择，功能强大，支持代码分割。 |
| **Build Tool** | Vite | 5+ | 开发服务器与项目构建工具 | 顶级的开发服务器性能和极快的构建速度。 |
| **Styling** | Chakra UI (Styled System) | - | 组件样式化 | 提供了一致、可预测、类型安全的方式来编写样式。 |
| **Testing** | Vitest, RTL, Playwright | Latest | 单元、集成和端到端测试 | 完整的测试金字塔覆盖，与Vite生态系统无缝集成。 |
| **Language** | TypeScript | 5+ | 为JavaScript添加类型系统 | 提升代码质量、可维护性和开发效率。 |
| **Package Manager**| pnpm | 8+ | 依赖管理 | 速度快，磁盘空间效率高，与后端保持一致。 |
## Project Structure

我们将采用“按功能域 (feature-based)”的目录结构。这种结构将高内聚的逻辑（如组件、hooks、API调用）组织在一起，使得代码更容易查找、理解和维护。它还将“营销站点”和“核心应用”清晰地分离开来。

```plaintext
/src
├── api/                # API层：封装所有与后端的HTTP请求
│   ├── auth.ts
│   ├── collaboration.ts
│   └── ...
├── assets/             # 静态资源：图片、字体等
├── components/         # 全局共享的、无业务逻辑的UI组件
│   ├── layout/         # 页面布局组件 (AppShell, MarketingHeader)
│   └── ui/             # 基础UI元素 (Button, Card, Input)
├── config/             # 项目配置：路由、主题、常量
├── features/           # **核心目录**: 按功能/页面组织的业务模块
│   ├── auth/           # 认证功能 (注册、登录)
│   ├── matching/       # 匹配页面功能
│   ├── collaboration/  # 合作页面功能
│   ├── ai-assistant/   # AI助手页面功能
│   ├── pro-tools/      # 专业功能页面 (分析工具)
│   └── marketing/      # **新增**: 营销站点功能
│       ├── components/ # 营销页面特有的组件 (Hero, Testimonials)
│       └── index.ts    # 营销首页 (Landing Page)
├── hooks/              # 全局共享的自定义React Hooks
├── lib/                # 第三方库的配置或封装
├── pages/              # 顶层页面组件，用于路由定义
├── providers/          # React Context Providers
├── store/              # 全局状态管理 (Zustand stores)
├── styles/             # 全局样式和Chakra UI主题定义
├── types/              # 全局TypeScript类型定义
└── utils/              # 全局工具函数
```

## Component Standards

### **组件模板 (Component Template)**
所有新的React组件都应遵循以下模板。它包含了TypeScript类型定义、Props解构和React.FC类型，确保了组件的类型安全和可预测性。

```typescript
import React from 'react';
import { Box, Text } from '@chakra-ui/react';

// 1. Props类型定义：使用 'Props' 后缀
type MyComponentProps = {
  title: string;
  children: React.ReactNode;
};

// 2. 使用 React.FC 类型并解构 props
const MyComponent: React.FC<MyComponentProps> = ({ title, children }) => {
  return (
    <Box p={4} borderWidth="1px" borderRadius="md">
      <Text fontWeight="bold">{title}</Text>
      <Box mt={2}>
        {children}
      </Box>
    </Box>
  );
};

export default MyComponent;
```

### **命名约定 (Naming Conventions)**
-   **组件文件 & 导出**: `PascalCase` (e.g., `UserProfileCard.tsx`, `export const UserProfileCard = ...`)
-   **自定义Hooks**: `useCamelCase` (e.g., `useUserData.ts`, `export const useUserData = ...`)
-   **API服务文件**: `camelCase.api.ts` (e.g., `user.api.ts`)
-   **类型/接口**: `PascalCase` 并以 `Props` 或 `Type` 结尾 (e.g., `UserProfileCardProps`, `UserType`)
-   **普通函数/变量**: `camelCase`

## Frontend Developer Standards

### **关键编码规则 (Critical Coding Rules)**
1.  **API请求隔离**: 严禁在React组件中直接调用`axios`或`fetch`。所有的API请求都必须通过`src/api/`目录下的服务层函数进行封装。
2.  **状态只读**: 严禁直接修改状态（`state`）。对于Zustand，必须在`set`函数的回调中使用`immer`来修改；对于React State，必须使用`setState`函数。
3.  **无业务逻辑的UI组件**: `src/components/ui/`目录下的组件必须是纯粹的、无业务逻辑的“哑”组件。所有业务逻辑都应存在于`src/features/`目录中。
4.  **环境变量访问**: 严禁在代码中硬编码任何密钥、URL或其他配置。所有配置都必须通过环境变量（`import.meta.env.VITE_...`）来访问。
5.  **测试同行**: 所有新功能（feature）的合并请求（Pull Request）都必须包含相应的单元或集成测试，并达到80%的代码覆盖率目标。

### **快速参考 (Quick Reference)**
-   **常用命令**:
    -   `pnpm dev`: 启动本地开发服务器
    -   `pnpm build`: 构建生产版本
    -   `pnpm test`: 运行所有测试
-   **文件命名**:
    -   组件: `PascalCase.tsx`
    -   Hooks: `useCamelCase.ts`
    -   API服务: `camelCase.api.ts`
-   **关键模式**:
    -   **获取服务端数据**: 在组件中使用`useQuery({ queryKey: ['...'], queryFn: ... })`。
    -   **修改服务端数据**: 在组件中使用`useMutation({ mutationFn: ... })`。
    -   **访问全局UI状态**: `const { isOpen, open } = useUIStore();`

## Environment Configuration

我们将使用Vite内置的环境变量功能，通过在项目根目录下的 `.env` 文件来管理配置。为了安全，`.env` 文件本身不应提交到版本控制中，但我们会提供一个 `.env.example` 文件作为模板。

### **环境变量模板 (`.env.example`)**

```plaintext
# ----------------------------------
# App Configuration
# ----------------------------------
# 应用的公开标题
VITE_APP_TITLE="知行启赋"

# ----------------------------------
# API Endpoints
# ----------------------------------
# 后端API的基础URL
# 在本地开发时，这通常指向本地后端服务 (e.g., http://localhost:8082/api)
# 在生产环境中，这会指向生产API域名
VITE_API_BASE_URL=/api

# ----------------------------------
# Third-Party Services
# ----------------------------------
# 如果我们使用任何需要API Key的第三方服务（如地图、分析工具），
# 它们的Key应该在这里定义。
# VITE_GOOGLE_MAPS_API_KEY=
```

## Testing Requirements

我们将遵循测试金字塔模型，平衡单元测试、集成测试和端到端测试的投入，以实现最高的质量保障效率。

### **组件测试模板 (Component Test Template)**
所有UI组件都应附带一个测试文件，使用`Vitest`和`React Testing Library`进行测试。

```typescript
// src/components/ui/MyComponent.test.tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import MyComponent from './MyComponent';

describe('MyComponent', () => {
  // 测试1：组件是否能正确渲染
  it('should render the title and children correctly', () => {
    // Arrange: 准备测试环境和数据
    const titleText = 'Test Title';
    const childText = 'Hello World';

    // Act: 执行操作（渲染组件）
    render(<MyComponent title={titleText}>{childText}</MyComponent>);

    // Assert: 验证结果
    expect(screen.getByText(titleText)).toBeInTheDocument();
    expect(screen.getByText(childText)).toBeInTheDocument();
  });

  // 测试2：用户交互是否符合预期
  it('should call the onClick handler when the button is clicked', async () => {
    // Arrange
    const onClickMock = vi.fn();
    const user = userEvent.setup();
    render(<MyComponent onClick={onClickMock}>Click Me</MyComponent>);
    const button = screen.getByRole('button', { name: /click me/i });

    // Act
    await user.click(button);

    // Assert
    expect(onClickMock).toHaveBeenCalledTimes(1);
  });
});
```

### **测试最佳实践 (Testing Best Practices)**
1.  **单元测试 (Unit Tests)**: 重点测试单个组件或工具函数的逻辑是否正确。使用`Vitest`。
2.  **集成测试 (Integration Tests)**: 测试多个组件之间的交互是否符合预期（例如，一个表单和它的提交按钮）。使用`React Testing Library`。
3.  **端到端测试 (E2E Tests)**: 模拟真实用户，测试完整的用户流程是否通畅（例如，从登录到发起合作）。使用`Playwright`。
4.  **覆盖率目标**: 核心业务逻辑的代码覆盖率目标为**80%**。
5.  **测试结构**: 遵循**Arrange-Act-Assert (AAA)**模式来组织测试用例。
6.  **Mock外部依赖**: 在测试中，所有外部依赖（如API请求、路由、全局状态）都必须被Mock，以确保测试的独立性和稳定性。

## Styling Guidelines

### **样式化方法 (Styling Approach)**
-   **核心原则**: 我们将**完全拥抱Chakra UI的样式化系统**。
-   **主要方式**: 通过**样式属性 (Style Props)** 直接在组件上编写样式，例如 `<Box color="blue.500" mt={4}>`。
-   **禁止项**: 为了保持代码库的整洁和可预测性，**禁止使用**全局CSS文件（`*.css`）、CSS Modules或任何其他样式化方案（如styled-components, Tailwind CSS等）。所有样式都应通过Chakra UI的系统来管理。

### **全局主题变量 (Global Theme Variables)**
所有与品牌相关的设计决策（颜色、字体、间距等）都将被定义在一个集中的`theme.ts`文件中。这使得全局样式的修改变得简单和安全。

```typescript
// src/styles/theme.ts
import { extendTheme } from '@chakra-ui/react';

const theme = extendTheme({
  // 1. 颜色 (Colors)
  colors: {
    brand: {
      primary: '#2B6CB0', // 主色：温暖的蓝色
      // 可以定义一个完整的色板
      50: '#EBF8FF',
      100: '#BEE3F8',
      // ...
      900: '#1A365D',
    },
    semantic: {
      success: '#38A169', // 成功：柔和的绿色
      warning: '#DD6B20', // 警告：柔和的橙色
      error: '#C53030',   // 错误：红色
    },
  },

  // 2. 字体 (Typography)
  fonts: {
    heading: `'Nunito', sans-serif`,
    body: `'Nunito', sans-serif`,
  },
  fontSizes: {
    '2xl': '24px',
    'xl': '20px',
    'lg': '18px',
    'md': '16px',
    'sm': '14px',
  },

  // 3. 间距 (Spacing)
  // 我们将使用Chakra UI的默认4px倍数间距系统

  // 4. 全局组件样式
  components: {
    Button: {
      // 为所有按钮设置默认属性
      baseStyle: {
        fontWeight: 'bold',
        borderRadius: 'md', // 默认圆角
      },
      // 定义变体
      variants: {
        solid: (props: any) => ({
          bg: 'brand.primary',
          color: 'white',
          _hover: {
            bg: 'brand.700',
          },
        }),
      },
    },
  },
});

export default theme;
```

## Routing

我们将使用`React Router`库来管理应用的所有路由。核心策略是区分公共路由和需要认证的私有路由，并对所有页面启用代码分割（懒加载）以优化性能。

### **路由配置 (Route Configuration)**
下面是一个路由配置的示例，展示了如何组织路由、实现懒加载和创建受保护的路由。

```typescript
// src/config/routes.tsx
import React, { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';

// 路由守卫组件
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

// 使用 React.lazy 进行代码分割
const LandingPage = lazy(() => import('@/features/marketing'));
const LoginPage = lazy(() => import('@/features/auth/login'));
const RegisterPage = lazy(() => import('@/features/auth/register'));
const MatchingPage = lazy(() => import('@/features/matching'));
const CollaborationPage = lazy(() => import('@/features/collaboration'));
// ... 其他页面

const AppLayout = ({ children }: { children: React.ReactNode }) => (
  <div>
    {/* 这里是包含底部导航栏的应用主布局 */}
    <main>{children}</main>
  </div>
);

export const router = createBrowserRouter([
  // --- 公共路由 ---
  { path: '/', element: <Suspense fallback={<>Loading...</>}><LandingPage /></Suspense> },
  { path: '/login', element: <Suspense fallback={<>Loading...</>}><LoginPage /></Suspense> },
  { path: '/register', element: <Suspense fallback={<>Loading...</>}><RegisterPage /></Suspense> },

  // --- 私有路由 (应用核心) ---
  {
    path: '/app',
    element: <ProtectedRoute><AppLayout /></ProtectedRoute>,
    children: [
      { path: 'matching', element: <Suspense fallback={<>Loading...</>}><MatchingPage /></Suspense> },
      { path: 'collaboration', element: <Suspense fallback={<>Loading...</>}><CollaborationPage /></Suspense> },
      // ... 其他私有路由
      { path: '', element: <Navigate to="matching" replace /> }, // 默认子路由
    ],
  },
]);
```

## API Integration

我们将创建一个集中的、可重用的API客户端来处理所有与后端的HTTP通信。这将使我们能够在一个地方管理基础URL、认证头和全局错误处理。

### **API客户端配置 (API Client Configuration)**
我们将使用`axios`库来创建一个API客户端实例。这个实例将被配置为自动处理基于Cookie的认证和后端返回的标准化错误格式。

```typescript
// src/lib/api-client.ts
import axios from 'axios';
import { useUIStore } from '@/store/useUIStore'; // 用于显示Toast通知

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true, // 允许跨域请求携带Cookie
});

// 响应拦截器：用于全局错误处理
apiClient.interceptors.response.use(
  (response) => {
    // 后端返回 success: true，直接返回数据
    return response.data.data;
  },
  (error) => {
    // 处理网络错误或后端返回的错误
    const errorMessage = error.response?.data?.error || 'An unexpected error occurred.';
    
    // 使用UI store来触发一个全局的错误Toast通知
    useUIStore.getState().showToast({
      title: 'Error',
      description: errorMessage,
      status: 'error',
    });

    return Promise.reject(error);
  }
);

export default apiClient;
```

### **服务模板 (Service Template)**
每个功能域的API请求都将被封装在自己的服务文件中。这些服务将与React Query的`useQuery`和`useMutation` hooks结合使用。

```typescript
// src/api/user.api.ts
import apiClient from '@/lib/api-client';
import { UserType, UserProfileUpdatePayload } from '@/types/user.types';

// 使用React Query获取数据的函数
export const getUserProfile = async (userId: string): Promise<UserType> => {
  return apiClient.get(`/v1/profiles/${userId}`);
};

// 使用React Query进行数据变更的函数
export const updateUserProfile = async (payload: UserProfileUpdatePayload): Promise<UserType> => {
  return apiClient.put('/v1/profiles/me', payload);
};
```

## State Management

我们将采用分层、各司其职的策略来管理状态：

-   **React Query**: **默认选项**，用于管理所有与**服务端交互**的状态。包括数据获取、缓存、重新验证和变更。它将是我们的“异步状态”或“服务器缓存”层。
-   **Zustand**: 用于管理**纯客户端**的、需要跨多个组件共享的**全局状态**。例如：UI主题（亮/暗模式）、通知队列、未保存的表单状态等。

### **Store结构 (Store Structure)**
所有Zustand stores都应存放在`src/store`目录下，并按功能域进行组织。

```plaintext
/src
└── store/
    ├── useAuthStore.ts     # 存放与用户认证会话相关的状态
    ├── useUIStore.ts       # 存放全局UI状态 (e.g., isSidebarOpen)
    └── useChatStore.ts     # 存放匹配页面聊天Tab的状态
```

### **状态管理模板 (State Management Template)**
所有Zustand stores都应遵循以下包含TypeScript和中间件的最佳实践模板。

```typescript
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

// 1. 定义 State 和 Actions 的类型接口
interface AuthState {
  accessToken: string | null;
  isAuthenticated: boolean;
  status: 'idle' | 'loading' | 'authenticated' | 'unauthenticated';
}

interface AuthActions {
  setToken: (token: string) => void;
  clearAuth: () => void;
  setStatus: (status: AuthState['status']) => void;
}

// 2. 创建 store
export const useAuthStore = create<AuthState & AuthActions>()(
  // 使用 immer 中间件来安全地修改状态
  immer((set) => ({
    // State
    accessToken: null,
    isAuthenticated: false,
    status: 'idle',

    // Actions
    setToken: (token) => {
      set((state) => {
        state.accessToken = token;
        state.isAuthenticated = true;
        state.status = 'authenticated';
      });
    },
    clearAuth: () => {
      set((state) => {
        state.accessToken = null;
        state.isAuthenticated = false;
        state.status = 'unauthenticated';
      });
    },
    setStatus: (status) => {
      set((state) => {
        state.status = status;
      });
    },
  }))
);
```