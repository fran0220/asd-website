# 7. 路由 (Routing)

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
