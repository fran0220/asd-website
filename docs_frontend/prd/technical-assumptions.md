# Technical Assumptions

## Repository Structure: Monorepo

基于项目简介和现有后端架构分析，推荐采用Monorepo结构来管理前端应用：

**理由分析：**
- 与现有后端Hono.js + Prisma架构保持一致的开发体验
- 便于前后端代码的统一管理和版本控制
- 支持共享类型定义和工具配置
- 简化CI/CD流程和部署管理

**目录结构建议：**
```
/website (当前工作目录)
├── asd-frontend/ (前端应用)
│   ├── src/
│   ├── public/
│   └── package.json
├── asd-backend/ (现有后端)
└── shared/ (共享类型和工具)
```

## Service Architecture

**前端架构：单页应用(SPA) + 微前端模块化**

基于项目需求和技术栈分析，推荐以下服务架构：

**核心架构决策：**
- **主应用架构**：React 18 SPA，基于Vite构建
- **模块化设计**：按功能域组织代码（auth、collaboration、chat、ai-assistant）
- **状态管理**：Zustand + React Query的混合架构
- **路由管理**：React Router v6，支持代码分割和懒加载

**与后端集成策略：**
- RESTful API集成，完全兼容现有8个协作域端点
- Better Auth客户端SDK深度集成
- CopilotKit前端组件集成
- SSE实时通信客户端实现

**部署架构：**
- 静态资源CDN部署
- 与后端API的CORS配置集成
- 支持PWA功能的Service Worker

## Testing Requirements

**全面测试金字塔策略**

考虑到项目的复杂性和AI集成的特殊性，推荐实施完整的测试策略：

**单元测试（Unit Testing）：**
- 使用Vitest作为测试运行器（与Vite生态一致）
- React Testing Library进行组件测试
- 覆盖率目标：核心业务逻辑 > 80%

**集成测试（Integration Testing）：**
- API集成测试，验证与后端8个协作域的完整交互
- Better Auth认证流程的端到端测试
- CopilotKit AI助手功能的集成测试

**端到端测试（E2E Testing）：**
- Playwright进行关键用户流程测试
- 移动端设备的跨浏览器测试
- 性能测试和可访问性测试

**AI功能专项测试：**
- CopilotKit对话功能的回归测试
- AI响应质量的自动化评估
- 上下文感知功能的准确性测试

## 后端API完整覆盖分析

**经过全面后端API分析，发现以下关键技术集成要求：**

### 1. 用户注册系统完整集成 (`/api/v1/auth/register/*`)
**发现：4个独立角色注册流程，每个角色都有专门的端点**
- **家长注册** (`/parent/*`) - 3个端点：注册、邮箱验证、统计
- **教师注册** (`/teacher/*`) - 4个端点：注册、邮箱验证、统计、能力分析
- **督导注册** (`/supervisor/*`) - 4个端点：注册、邮箱验证、统计、能力分析
- **教师+督导注册** (`/teacher-supervisor/*`) - 4个端点：注册、邮箱验证、统计、综合能力分布

**前端技术要求：**
- 实现4套独立的注册流程UI
- 角色特定的表单验证和业务逻辑
- 专业认证申请界面和状态管理
- 注册统计和能力分析数据可视化

### 2. SSE实时通信系统集成 (`/api/v1/sse/*`)
**发现：完整的8端点SSE实时通信系统，远超预期复杂度**
- `GET /connect` - SSE连接建立，支持多频道订阅
- `POST /chat/broadcast` - 聊天消息实时广播
- `POST /chat/typing` - 输入状态实时广播
- `POST /notification/send` - 个人通知推送
- `POST /system/announce` - 系统公告广播
- `POST /channel/subscription` - 频道订阅管理
- `GET /stats` - SSE服务统计
- `GET /health` - SSE健康检查

**前端技术要求：**
- **EventSource API集成**：实现SSE客户端连接管理
- **多频道订阅系统**：支持general、chat、notification等频道
- **实时消息处理**：聊天消息、通知、系统公告的统一处理
- **连接状态管理**：断线重连、心跳检测、离线消息缓存
- **输入状态同步**：实时显示其他用户的输入状态

### 3. CopilotKit AI服务完整集成 (`/api/copilotkit`)
**发现：12个端点的完整AI服务系统，包含持久化和记忆管理**

**核心AI端点：**
- `ALL /copilotkit` - 主AI对话端点（支持所有HTTP方法）
- `GET /copilotkit/health` - AI服务健康检查

**记忆管理端点：**
- `GET /copilotkit/memories` - 用户记忆查询和搜索
- `GET /copilotkit/memory-status` - 记忆系统状态
- `GET /copilotkit/memory-health` - 记忆系统健康检查（管理员）

**持久化聊天管理端点：**
- `GET /copilotkit/threads` - 聊天线程列表（支持分页、归档）
- `POST /copilotkit/threads` - 创建新聊天线程
- `GET /copilotkit/threads/:id` - 获取线程详情
- `PUT /copilotkit/threads/:id` - 更新线程信息
- `DELETE /copilotkit/threads/:id` - 删除线程
- `GET /copilotkit/threads/:id/messages` - 获取消息历史（支持分页）
- `GET /copilotkit/threads/stats` - 用户聊天统计

**前端技术要求：**
- **CopilotKit React组件深度集成**：不仅是基础对话，还需要完整的聊天管理界面
- **聊天线程管理界面**：类似ChatGPT的对话历史管理
- **记忆系统可视化**：用户记忆查询、搜索、状态展示
- **上下文感知对话**：基于用户角色和历史记忆的智能对话
- **持久化状态管理**：聊天历史、线程状态的本地缓存和同步

### 4. 协作管理系统详细集成 (`/api/v1/collaboration/*`)
**确认：8个端点的完整协作管理系统**
- 支付管理：`POST /payments`、`GET /payments`
- 课程管理：`POST /courses`、`GET /courses`、`GET /courses/:id`
- 收入管理：`GET /earnings`、`GET /earnings/details`
- 用户资料：`GET /profiles/:userId`

### 5. 缺失的关键系统集成

**匹配系统** (`/api/v1/matching/*`)：
- 展示API（智能排序）
- 搜索API（筛选功能）
- 需要实现专业人士展示和搜索界面

**用户资料系统** (`/api/v1/profile/*`)：
- 基础资料管理、偏好设置、通知设置、安全设置
- 儿童档案管理（家长专用）
- 协作需求管理、专业设置管理
- 需要实现完整的用户资料管理界面

## 修正后的技术架构决策

### 状态管理架构升级
**原假设不足：** 简单的Zustand + React Query无法处理如此复杂的实时状态
**修正方案：**
- **Zustand** - 全局应用状态（用户信息、主题设置）
- **React Query** - 服务端状态缓存（API数据、分页）
- **EventSource状态管理** - SSE实时数据的专门状态层
- **CopilotKit状态集成** - AI对话状态与应用状态的同步

### 实时通信架构
**原假设不足：** 未充分考虑SSE实时通信的复杂性
**修正方案：**
- **EventSource连接池管理** - 支持多频道订阅和连接复用
- **消息队列系统** - 离线消息缓存和批量处理
- **状态同步机制** - 实时数据与本地状态的一致性保证

### AI集成架构升级
**原假设不足：** 严重低估了CopilotKit集成的复杂度
**修正方案：**
- **多层AI界面设计** - 基础对话 + 聊天管理 + 记忆可视化
- **上下文管理系统** - 用户角色、历史记忆、当前会话的统一管理
- **AI状态持久化** - 聊天历史、用户偏好的本地存储策略

## Additional Technical Assumptions and Requests

**开发环境和工具链：**
- **包管理器**：pnpm（高效的依赖管理，与后端保持一致）
- **代码质量**：ESLint + Prettier + TypeScript严格模式
- **Git工作流**：基于feature分支的开发流程
- **CI/CD**：GitHub Actions，与现有后端流程集成

**性能和监控：**
- **性能监控**：Web Vitals集成，实时性能数据收集
- **错误监控**：Sentry集成，前端错误追踪和报警
- **分析工具**：用户行为分析，支持产品迭代决策

**安全和合规：**
- **内容安全策略**：严格的CSP配置，防止XSS攻击
- **数据加密**：敏感数据的客户端加密存储
- **隐私保护**：GDPR合规的用户数据处理机制

**第三方服务集成：**
- **文件存储**：与后端阿里云OSS的完整集成
- **地图服务**：高德地图API，支持地理位置匹配功能
- **推送服务**：Web Push API，支持浏览器原生推送通知

**移动端特殊考虑：**
- **PWA功能**：离线缓存、添加到主屏幕、推送通知
- **触摸优化**：手势识别、滑动操作、长按菜单
- **网络适配**：弱网环境下的优雅降级和重试机制

## 基于文档分析的深度技术集成要求

### CopilotKit完整集成架构
**基于官方文档分析，CopilotKit提供的能力远超预期：**

**1. 多层AI服务架构**
- **Direct-to-LLM模式** - 基础AI对话和后端Actions
- **CoAgents模式** - 深度嵌入的LangGraph智能体
- **Agent Framework集成** - 支持LangChain、CrewAI、Autogen2等
- **MCP支持** - 多智能体协调和外部编排

**2. 前端React组件生态**
```typescript
// 核心组件集成要求
import { CopilotKit } from "@copilotkit/react-core";
import { CopilotPopup, CopilotSidebar } from "@copilotkit/react-ui";
import { useCopilotAction, useCopilotReadable } from "@copilotkit/react-core";

// 高级功能组件
import { CopilotTextarea } from "@copilotkit/react-textarea";
import { CopilotChat } from "@copilotkit/react-ui";
```

**3. 上下文注入系统**
- **应用状态同步** - 自动同步app state、用户输入、环境数据
- **AGUI协议** - 智能体动作与用户界面的实时同步
- **Context-aware支持** - 基于用户角色和历史的智能对话

### Better Auth Organization深度集成
**基于官方文档，Better Auth Organization功能极其丰富：**

**1. 完整的组织管理体系**
```typescript
// 组织生命周期管理
await authClient.organization.create({ name, slug, logo });
await authClient.organization.update({ data: { name, logo, metadata } });
await authClient.organization.delete({ organizationId });

// 活跃组织管理
await authClient.organization.setActive({ organizationId });
const { data: activeOrg } = authClient.useActiveOrganization();
```

**2. 邀请和成员管理系统**
```typescript
// 邀请流程
await authClient.organization.inviteMember({ email, role, teamId });
await authClient.organization.acceptInvitation({ invitationId });

// 成员管理
await authClient.organization.removeMember({ memberIdOrEmail });
await authClient.organization.updateMemberRole({ memberId, role });
```

**3. 权限和访问控制**
```typescript
// 自定义权限系统
import { createAccessControl } from "better-auth/plugins/access";
const ac = createAccessControl({
  project: ["create", "share", "update", "delete"],
  collaboration: ["initiate", "manage", "terminate"]
} as const);

// 权限检查
const canCreate = await authClient.organization.hasPermission({
  permissions: { project: ["create"] }
});
```

**4. Teams功能（可选）**
```typescript
// 团队管理
await authClient.organization.createTeam({ name, organizationId });
await authClient.organization.listTeams({ query: { organizationId } });
```

### 前端技术栈深度集成要求

**1. 状态管理架构升级**
```typescript
// 多层状态管理架构
interface AppState {
  // Better Auth状态层
  auth: {
    user: User | null;
    session: Session | null;
    activeOrganization: Organization | null;
  };
  
  // CopilotKit状态层
  copilot: {
    activeThread: string | null;
    chatHistory: Message[];
    aiContext: AIContext;
  };
  
  // SSE实时状态层
  realtime: {
    connections: Map<string, EventSource>;
    messageQueue: Message[];
    typingUsers: Set<string>;
  };
  
  // 应用业务状态层
  app: {
    currentView: string;
    collaborations: Collaboration[];
    notifications: Notification[];
  };
}
```

**2. React Hooks集成策略**
```typescript
// Better Auth Hooks
const { data: session } = authClient.useSession();
const { data: organizations } = authClient.useListOrganizations();
const { data: activeOrg } = authClient.useActiveOrganization();

// CopilotKit Hooks
const { data: threads } = useCopilotThreads();
const { messages, sendMessage } = useCopilotChat();

// 自定义业务Hooks
const { sseConnection, isConnected } = useSSEConnection();
const { collaborations, createCollaboration } = useCollaborations();
```

**3. 组件架构设计**
```typescript
// 顶层Provider架构
<CopilotKit runtimeUrl="/api/copilotkit">
  <BetterAuthProvider>
    <SSEProvider>
      <AppStateProvider>
        <App />
      </AppStateProvider>
    </SSEProvider>
  </BetterAuthProvider>
</CopilotKit>

// 核心业务组件
<OrganizationSwitcher />
<CollaborationDashboard />
<AIAssistantPanel />
<RealTimeNotifications />
```

### 移动端优化策略

**1. PWA功能完整实现**
```typescript
// Service Worker配置
const swConfig = {
  cacheStrategies: {
    api: 'NetworkFirst',
    static: 'CacheFirst',
    copilotkit: 'StaleWhileRevalidate'
  },
  offlineSupport: {
    chatHistory: true,
    organizationData: true,
    userProfile: true
  }
};
```

**2. 性能优化策略**
```typescript
// 代码分割策略
const CopilotChat = lazy(() => import('./components/CopilotChat'));
const OrganizationManager = lazy(() => import('./components/OrganizationManager'));
const CollaborationTools = lazy(() => import('./components/CollaborationTools'));

// 内存管理
const chatHistoryLimit = 100; // 限制聊天历史条数
const sseReconnectStrategy = 'exponential-backoff';
const imageOptimization = 'webp-with-fallback';
```

## 关键技术风险和缓解策略

**高风险项：**
1. **SSE连接稳定性** - 移动端网络切换时的连接保持
2. **CopilotKit性能** - 大量聊天历史对移动端内存的影响
3. **状态同步复杂性** - 实时数据、缓存数据、用户输入的一致性
4. **Better Auth Organization复杂性** - 多组织、多角色、多权限的状态管理
5. **AI上下文管理** - 用户角色、组织上下文、历史记忆的统一管理

**缓解策略：**
1. **渐进式功能实现** - 优先实现核心功能，高级功能分阶段上线
2. **性能监控和优化** - 实时监控关键指标，及时优化性能瓶颈
3. **降级方案设计** - 网络异常时的功能降级和用户体验保证
4. **状态持久化策略** - 关键状态的本地存储和恢复机制
5. **错误边界和重试机制** - 组件级错误处理和自动重试逻辑

## 开发阶段技术验证要求

**Phase 1: 技术可行性验证**
- CopilotKit + Chakra UI + Better Auth的集成原型
- SSE实时通信的移动端稳定性测试
- 多组织状态管理的性能基准测试

**Phase 2: 核心功能实现**
- Better Auth多角色注册流程
- CopilotKit AI助手基础功能
- SSE实时消息系统

**Phase 3: 高级功能集成**
- 组织权限和访问控制
- AI记忆和上下文管理
- 完整的协作工作流

**Phase 4: 性能优化和部署**
- 移动端性能优化
- PWA功能实现
- 生产环境部署和监控
