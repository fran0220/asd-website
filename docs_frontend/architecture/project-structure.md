# 3. 项目结构
根据产品需求文档（PRD）和对现有代码库的初步分析，本项目将基于 **Vite + React** 进行开发。Vite 作为一个现代化的构建工具，为我们提供了极速的冷启动和模块热更新（HMR），非常适合构建一个高性能、可扩展的单页应用（SPA）。

我们将不使用独立的启动模板（如 Create React App），而是在独立的 `asd-frontend/` 目录中进行开发。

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
