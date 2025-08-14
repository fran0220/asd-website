# 2. 前端技术栈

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
