# 6. API 集成 (API Integration)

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
