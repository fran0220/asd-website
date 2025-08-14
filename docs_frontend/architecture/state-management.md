# 5. 状态管理 (State Management)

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
