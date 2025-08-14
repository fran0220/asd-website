# 知行启赋 Product Requirements Document (PRD)

## Goals and Background Context

### Goals

- 建立AI驱动的智能协作匹配平台，连接家长与专业人士（教师/督导员）
- 实现85%以上的AI匹配算法准确率，用户满意度评分4.5+/5.0
- 上线6个月内获得10,000+注册用户（家长：专业人员 = 7:3）
- 通过CopilotKit AI助手生态提供24/7智能协作指导和个性化建议
- 构建移动端优先的协作工具，实现月活跃协作关系数量2,000+
- 建立完整的协作生命周期管理体系，平均协作周期3个月以上
- 实现平台月收入50万元以上，成为目标城市协作匹配领域的领先平台

### Background Context

当前家长与专业人士（教师/督导员）的协作存在匹配效率低下、协作质量参差不齐、技术支持不足等多重挑战。传统的线下推荐方式效率低，覆盖面有限，存在严重的信息不对称问题。现有平台缺乏AI辅助功能，移动端体验差，无法形成完整的用户画像和服务记录。

"知行启赋"通过AI驱动的技术创新和移动端优先的设计理念，提供全面的协作匹配解决方案。平台将集成CopilotKit AI助手生态、基于Chakra UI的响应式界面、Better Auth无缝认证系统，与现有Hono.js + Prisma + PostgreSQL后端架构深度集成，建立高效、智能、可持续的协作生态系统。

### Change Log

| Date | Version | Description | Author |
|------|---------|-------------|---------|
| 2025-01-09 | 1.0 | 初始PRD创建，基于项目简介文档 | Product Manager |

## Requirements

### Functional

FR1: 用户必须能够通过Better Auth多种方式注册和登录（邮箱密码、邮箱OTP、魔法链接），支持家长、教师、督导员、教师+督导员、管理员五种角色
FR2: 家长用户必须能够通过专门的注册流程创建账户和儿童档案，自动建立协作团队组织
FR3: 专业人员必须能够通过角色特定的注册流程创建专业档案，包括资质认证申请和专业能力声明
FR4: 系统必须基于Better Auth Organization插件提供协作团队管理，支持邀请、成员管理、权限控制
FR5: CopilotKit AI助手必须集成到前端界面，提供上下文感知的协作指导和智能对话
FR6: 用户必须能够通过协作发起系统发布需求或展示服务，支持双向匹配模式
FR7: 系统必须提供基于SSE的实时通信功能，支持消息推送和状态更新
FR8: 专业人员必须能够管理课程安排，包括创建课程、查看课程列表、课程详情管理
FR9: 系统必须提供支付管理功能，支持课程付费、支付记录查询、收入统计
FR10: 用户必须能够查看团队成员资料，支持跨组织的用户信息展示
FR11: 系统必须提供文件管理功能，支持头像上传、文档管理、OSS集成
FR12: 前端必须完全适配Better Auth的Cookie认证机制，支持会话管理和自动刷新

### Non Functional

NFR1: 前端应用必须与后端API完全兼容，支持所有已实现的8个协作域端点
NFR2: 必须完全集成Better Auth客户端SDK，支持所有认证方式和组织管理功能
NFR3: CopilotKit集成必须使用标准的/api/copilotkit端点，响应时间小于2秒
NFR4: 前端必须支持后端的统一错误响应格式和成功响应结构
NFR5: 移动端优先设计必须适配Chakra UI组件库，确保触摸友好的交互体验
NFR6: 必须支持后端的CORS配置，包括localhost:5173开发端口和生产域名
NFR7: 前端路由必须与后端API路径保持一致，支持/api/v1/*和/api/auth/*端点
NFR8: 必须实现与后端SSE实时通信的完整集成，支持连接管理和消息处理
NFR9: 前端状态管理必须支持Better Auth会话状态和组织上下文的同步
NFR10: 应用性能必须满足移动端要求：首屏加载<3秒，交互响应<100ms，内存使用<100MB

**架构与协作原则 (Architecture & Collaboration Principles)**
NFR11: **统一错误处理**: 应用必须实现一个全局统一的前端错误处理机制。所有面向用户的API错误都应通过一致的、用户友好的Toast消息形式进行展示。
NFR12: **后端权威原则**: 应用应遵循“胖后端-瘦前端”的架构原则。所有业务逻辑、数据验证和权限控制必须由后端强制执行。前端仅负责UI展示和用户交互，并完全信任后端的API响应。

## Data Requirements

本章节从产品层面定义了应用的核心数据实体及其关系，为后端数据库和API设计提供高层次的指导。

### Core Data Entities

| 实体 (Entity) | 描述 |
| :--- | :--- |
| **User** | 平台的用户账户，包含登录凭证和所有角色的共同信息。 |
| **Organization** | 协作的基本单元，由至少一名家长和一名专业人员组成。 |
| **ChildProfile** | 家长用户关联的儿童档案，包含基本信息和发展状况。 |
| **ProfessionalProfile** | 专业人员的档案，包含专业领域、经验、服务能力和认证信息。 |
| **CollaborationNeed** | 由家长发布的具体协作需求。 |
| **Course** | 由专业人员在特定组织内创建和提供的服务产品。 |
| **Collaboration** | 代表一个已建立的、具体的合作关系或项目。 |
| **Message** | 用户之间在特定上下文中（如匹配咨询、合作项目）发送的消息。 |
| **Payment** | 家长为购买课程而产生的支付记录。 |
| **AnalysisReport** | 由AI生成的专业分析报告（包括量表和多模态分析）。 |

### Key Relationships

- 一个 **User** 可以拥有不同的角色（家长、专业人员）。
- 一个 **User** 可以属于多个 **Organization**，并在其中拥有特定角色。
- 一个 **Organization** 包含多个 **User** (成员)。
- 一个家长 **User** 可以拥有多个 **ChildProfile**。
- 一个专业人员 **User** 拥有一个 **ProfessionalProfile**。
- 一个 **CollaborationNeed** 由一个家长 **User** 发布。
- 一个 **Course** 由一个专业人员 **User** 在一个 **Organization** 内部创建。
- 一个 **Collaboration** 关联了至少两个 **User** 和一个 **Organization**。
- 一个 **Payment** 关联了一个家长 **User**、一个 **Course** 和一个 **Organization**。
- 一个 **AnalysisReport** 关联了一个专业人员 **User** 和一个 **ChildProfile**。

## User Interface Design Goals

### Overall UX Vision

"知行启赋"前端应用将采用移动端优先的设计理念，打造直观、高效、温暖的协作体验。整体视觉风格体现专业性与亲和力的平衡，通过清晰的信息架构和流畅的交互设计，让家长和专业人员能够轻松建立和管理协作关系。

设计核心理念：
- **简洁直观**：减少认知负担，让用户专注于核心任务
- **情感化设计**：体现对儿童康复事业的关怀和专业性
- **响应式体验**：确保在各种设备上都有优秀的使用体验
- **无障碍友好**：考虑不同用户群体的使用需求

### Key Interaction Paradigms

**1. 卡片式信息展示**
- 使用Chakra UI的Card组件展示用户信息、课程安排、协作进展
- 支持滑动、点击、长按等移动端友好的交互方式
- 实现信息的层次化展示，重要信息突出显示

**2. 渐进式表单设计**
- 多步骤注册流程，每步聚焦核心信息收集
- 实时验证和友好的错误提示
- 智能表单填充和自动保存功能

**3. 对话式AI交互**
- CopilotKit AI助手采用对话气泡设计
- 支持语音输入和文字输入的无缝切换
- 上下文感知的智能建议和快捷回复

**4. 实时状态反馈**
- 基于SSE的实时消息推送，使用Toast和Badge组件
- 协作状态的可视化进度条和状态指示器
- 网络状态和数据同步的明确反馈

### Core Screens and Views

**认证与注册流程：**
- 登录页面：支持邮箱密码、OTP、魔法链接三种方式
- 角色选择页面：清晰的角色说明和选择界面
- 分步注册页面：针对不同角色的专门注册流程
- 认证申请页面：专业人员的资质认证申请界面

**协作管理核心界面：**
- 主仪表板：个人协作概览、待办事项、重要通知
- 团队管理页面：基于Better Auth Organization的团队界面
- 课程管理页面：课程创建、安排、进度跟踪
- 支付管理页面：支付流程、记录查询、收入统计

**沟通协作界面：**
- 聊天界面：现代化的消息界面，支持群组和私聊
- AI助手界面：CopilotKit集成的智能对话界面
- 通知中心：系统通知、消息提醒的统一管理
- 文件管理界面：文件上传、预览、管理的统一界面

**用户资料与设置：**
- 个人资料页面：用户信息展示和编辑
- 儿童档案页面：家长专用的儿童信息管理
- 专业档案页面：专业人员的能力和服务展示
- 系统设置页面：偏好设置、隐私控制、账户管理

### Accessibility: WCAG AA

应用将遵循WCAG 2.1 AA级无障碍标准，确保所有用户都能顺畅使用：

**视觉无障碍：**
- 色彩对比度符合4.5:1标准
- 支持系统字体大小调节
- 提供高对比度主题选项
- 重要信息不仅依赖颜色传达

**操作无障碍：**
- 所有功能支持键盘导航
- 触摸目标最小44px×44px
- 支持屏幕阅读器的语义化标记
- 提供跳转链接和快捷操作

**认知无障碍：**
- 清晰的页面结构和导航
- 一致的交互模式和视觉设计
- 重要操作提供确认机制
- 错误信息清晰且提供解决方案

### Branding

**视觉品牌元素：**
- 主色调：温暖的蓝色系（#2B6CB0），体现专业性和信任感
- 辅助色：柔和的绿色（#38A169）和橙色（#DD6B20），增加活力
- 字体：系统默认字体，确保在各平台的一致性和可读性
- 图标风格：线性图标为主，简洁现代

**情感化设计：**
- 使用温暖的插画风格表达关怀理念
- 成功状态使用鼓励性的微动画
- 错误状态提供友善的引导而非冷冰冰的提示
- 整体色调偏向温暖，避免过于冷峻的商务风格

**品牌一致性：**
- 所有界面元素遵循统一的设计系统
- Chakra UI组件的定制化主题配置
- 响应式设计确保品牌在不同设备上的一致呈现

### Default Avatars
为了在用户没有上传真实头像时提供更富品牌感和角色辨识度的体验，系统将采用角色化默认头像方案。

**设计原则:**
1.  为四个核心角色（家长、教师、督导、管理员）分别设计一张独特的、风格一致的静态图片（如卡通或扁平化插画）。
2.  头像风格需与产品的整体品牌和UI风格（温暖、专业、有亲和力）保持一致。

**前端实现逻辑:**
- 在渲染用户信息时，检查用户的 `avatarUrl` 字段。
- **如果 `avatarUrl` 有值**：显示用户上传的真实头像。
- **如果 `avatarUrl` 为空**：检查用户的 `role` 字段，并根据角色（`parent`, `teacher`, `supervisor`, `admin`）来显示存储在前端静态资源目录中的、对应的角色默认图片。

### Target Device and Platforms: Web Responsive

**主要目标平台：**
- iOS Safari 14+（iPhone和iPad）
- Android Chrome 88+（各种Android设备）
- 桌面端Chrome 90+、Firefox 88+、Safari 14+

**响应式设计策略：**
- Mobile First设计方法，优先保证移动端体验
- 断点设置：320px（小屏手机）、768px（平板）、1024px（桌面）
- 关键功能在所有设备上都能完整使用
- 桌面端提供更丰富的信息展示和操作选项

**性能优化：**
- 图片自适应加载和WebP格式支持
- 关键路径CSS内联，非关键资源延迟加载
- Service Worker缓存策略，提升重复访问速度
- 代码分割和懒加载，减少初始加载时间

## Technical Assumptions

### Repository Structure: Monorepo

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

### Service Architecture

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

### Testing Requirements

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

### 后端API完整覆盖分析

**经过全面后端API分析，发现以下关键技术集成要求：**

#### 1. 用户注册系统完整集成 (`/api/v1/auth/register/*`)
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

#### 2. SSE实时通信系统集成 (`/api/v1/sse/*`)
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

#### 3. CopilotKit AI服务完整集成 (`/api/copilotkit`)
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

#### 4. 协作管理系统详细集成 (`/api/v1/collaboration/*`)
**确认：8个端点的完整协作管理系统**
- 支付管理：`POST /payments`、`GET /payments`
- 课程管理：`POST /courses`、`GET /courses`、`GET /courses/:id`
- 收入管理：`GET /earnings`、`GET /earnings/details`
- 用户资料：`GET /profiles/:userId`

#### 5. 缺失的关键系统集成

**匹配系统** (`/api/v1/matching/*`)：
- 展示API（智能排序）
- 搜索API（筛选功能）
- 需要实现专业人士展示和搜索界面

**用户资料系统** (`/api/v1/profile/*`)：
- 基础资料管理、偏好设置、通知设置、安全设置
- 儿童档案管理（家长专用）
- 协作需求管理、专业设置管理
- 需要实现完整的用户资料管理界面

### 修正后的技术架构决策

#### 状态管理架构升级
**原假设不足：** 简单的Zustand + React Query无法处理如此复杂的实时状态
**修正方案：**
- **Zustand** - 全局应用状态（用户信息、主题设置）
- **React Query** - 服务端状态缓存（API数据、分页）
- **EventSource状态管理** - SSE实时数据的专门状态层
- **CopilotKit状态集成** - AI对话状态与应用状态的同步

#### 实时通信架构
**原假设不足：** 未充分考虑SSE实时通信的复杂性
**修正方案：**
- **EventSource连接池管理** - 支持多频道订阅和连接复用
- **消息队列系统** - 离线消息缓存和批量处理
- **状态同步机制** - 实时数据与本地状态的一致性保证

#### AI集成架构升级
**原假设不足：** 严重低估了CopilotKit集成的复杂度
**修正方案：**
- **多层AI界面设计** - 基础对话 + 聊天管理 + 记忆可视化
- **上下文管理系统** - 用户角色、历史记忆、当前会话的统一管理
- **AI状态持久化** - 聊天历史、用户偏好的本地存储策略

### Additional Technical Assumptions and Requests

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

### 基于文档分析的深度技术集成要求

#### CopilotKit完整集成架构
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

#### Better Auth Organization深度集成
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

#### 前端技术栈深度集成要求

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

#### 移动端优化策略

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

### 关键技术风险和缓解策略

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

### 开发阶段技术验证要求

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

## Epic List (V3 - 页面驱动重构版)

根据最新的产品架构规划，我们将开发路线图重构为以交付五个核心用户页面为目标的Epics。

### Epic 0: 营销首页与新用户引导
**目标：** 创建一个引人注目的、面向公众的营销首页（Landing Page），清晰地传达产品价值，并有效地将访问者转化为注册用户。
**交付页面：** **营销首页**
**核心价值：** 作为应用的“门面”，承担着吸引、教育和转化新用户的关键任务。

### Epic 1: 核心框架、认证与“个人页面”
**目标：** 搭建应用的骨架，包括底部导航栏、路由系统，完成统一的用户注册/登录流程，并完整交付功能齐全的“个人页面”。
**交付页面：** **个人页面**
**核心价值：** 为用户提供一个稳定的应用入口和个人信息管理中心，为后续所有功能的开发奠定用户基础。

### Epic 2: “匹配页面”核心体验
**目标：** 完整交付产品的核心流量入口——“匹配页面”。这包括双向卡片列表的展示、后端的智能排序、前端的筛选功能，以及深度集成的聊天咨询功能。
**交付页面：** **匹配页面**
**核心价值：** 实现产品的核心供需连接功能。用户可以在这个页面上发现潜在的合作伙伴，并通过内嵌的聊天功能进行高效的初步沟通和筛选，完成从“发现”到“连接”的关键转化。

### Epic 3: “合作页面”与商业闭环
**目标：** 完整交付“合作页面”，让用户可以清晰地管理所有进行中和已完成的合作项目。同时，集成课程、支付和收入管理功能，形成商业模式闭环。
**交付页面：** **合作页面**
**核心价值：** 提供核心的协作管理工具，并实现产品的商业化。专业人员可以通过平台提供服务并获得收入，家长可以购买服务并管理协作过程。

### Epic 4: 独立的“AI助手页面”与深度赋能
**目标：** 完整交付一个独立的、全功能的“AI助手页面”。同时，将AI能力（如智能推荐、内容生成）深度赋能到“匹配页面”和“合作页面”的关键流程中。
**交付页面：** **AI助手页面**
**核心价值：** 构筑产品的核心智能化壁垒。不仅提供一个强大的通用AI工具，更通过将AI融入核心业务流程，显著提升用户体验和运营效率。

### Epic 5: “功能页面”与专业工具集成
**目标：** 完整交付“功能页面”，集成后端已有的高级分析工具，为专业用户提供高价值的数据洞察服务。
**交付页面：** **功能页面**
**核心价值：** 提升产品的专业性和不可替代性。通过提供量表分析、多模态分析等专业工具，满足深度用户的需求，增加用户粘性，并开拓新的价值增长点。

---
## Epic Details

### Epic 0: 营销首页与新用户引导
**目标：** 创建一个引人注目的、面向公众的营销首页（Landing Page），清晰地传达产品价值，并有效地将访问者转化为注册用户。

#### Story 0.1: 营销首页内容与转化
> **As a** potential new user,
> **I want to** visit a landing page that clearly explains the product's value proposition, showcases its key features, and provides clear calls-to-action,
> **so that** I am motivated to sign up.

**Acceptance Criteria:**
1.  **AC1:** 应用的根路径 (`/`) 应展示营销首页，该页面无需登录即可访问。
2.  **AC2:** 页面内容需包括：引人注目的标题（Hero Section）、核心价值主张、关键功能介绍、用户评价（Testimonials）和清晰的“立即注册”按钮。
3.  **AC3:** 点击“立即注册”按钮，用户应被引导至我们已定义的注册流程。

### Epic 1: 核心框架、认证与“个人页面”
**目标：** 搭建应用的骨架，包括底部导航栏、路由系统，完成统一的用户注册/登录流程，并完整交付功能齐全的“个人页面”。

#### Story 1.1: 应用骨架与导航
> **As a** user,
> **I want to** see a consistent navigation bar with five main sections (Matching, Collaboration, AI Assistant, Features, Profile),
> **so that** I can easily understand the app's structure and navigate between core functionalities.

**Acceptance Criteria:**
1.  **AC1:** 应用启动后，主界面底部应显示一个包含五个图标的Tab导航栏，分别对应“匹配”、“合作”、“AI助手”、“功能”和“个人”页面。
2.  **AC2:** 点击每个图标，可以切换到对应的主页面路由。
3.  **AC3:** 导航栏在所有五个主页面上都保持可见和一致。
4.  **AC4:** 为五个页面创建基本的占位符组件和路由设置。

#### Story 1.2: 统一化用户注册与登录
> **As a** new user,
> **I want to** go through a single, unified registration process after selecting my role,
> **so that** I can provide all necessary information at once and start using the app.

**Acceptance Criteria:**
1.  **AC1:** 未登录用户访问应用时，应被引导至登录/注册页面。
2.  **AC2:** 用户选择角色后，进入一个统一的、UI上分步的注册流程，一次性收集该角色所需的所有信息（账户、资料、需求/服务等），并**一次性调用**相应的后端注册API。
3.  **AC3:** 注册成功后，用户自动登录并被重定向到“个人页面”。
4.  **AC4:** 已注册用户可以使用邮箱和密码成功登录。

#### Story 1.3: “个人页面” - 资料管理
> **As a** registered user,
> **I want to** view and edit all my personal, professional, and child-related information from a dedicated "Profile" page,
> **so that** I have a central place to manage my identity on the platform.

**Acceptance Criteria:**
1.  **AC1:** “个人页面”上能清晰地展示当前登录用户的所有信息，包括账户信息、基本资料、专业信息、儿童档案等。
2.  **AC2:** 用户可以通过此页面上的“编辑”功能，修改所有在注册时填写的信息。
3.  **AC3:** 专业人员可以在此页面查看和管理自己的认证状态，并可以重新提交或补充认证材料。
4.  **AC4:** 所有查看和更新操作均与后端的Profile及相关API正确集成。

#### Story 1.4: “个人页面” - 应用设置与登出
> **As a** user,
> **I want to** access application settings and be able to log out from my "Profile" page,
> **so that** I can customize my experience and securely exit the application.

**Acceptance Criteria:**
1.  **AC1:** “个人页面”提供入口访问应用设置，如通知偏好、安全设置（修改密码等）。
2.  **AC2:** “个人页面”提供一个清晰的“退出登录”按钮。
3.  **AC3:** 点击“退出登录”后，用户的本地会话信息被清除，并被重定向到登录页面。
4.  **AC4:** 所有功能均与Better Auth的会话管理API正确集成。

### Epic 2: “匹配页面”核心体验
**目标：** 完整交付产品的核心流量入口——“匹配页面”。这包括双向卡片列表的展示、后端的智能排序、前端的筛选功能，以及深度集成的聊天咨询功能。

#### Story 2.1: 双向信息流展示
> **As a** user,
> **I want to** see a list of relevant opportunities or professionals on the "Matching" page, with smart sorting by default,
> **so that** I can quickly get an overview of the market.

**Acceptance Criteria:**
1.  **AC1:** 登录后，点击导航栏的“匹配”图标，能成功进入匹配页面。
2.  **AC2:** **家长用户**在匹配页面看到的是一个专业人员信息卡片的列表。**专业人员用户**看到的是一个家长需求卡片的列表。
3.  **AC3:** 列表的默认排序方式是调用后端的智能排序API (`/api/v1/matching/display`)。
4.  **AC4:** 每个卡片上必须清晰地展示核心摘要信息（例如：头像、姓名、专业领域/需求标题、地点、时薪/预算等）。
5.  **AC5:** 列表需要支持无限滚动或分页加载，以处理大量数据。

#### Story 2.2: 筛选与排序功能
> **As a** user,
> **I want to** be able to filter and sort the list on the "Matching" page,
> **so that** I can narrow down the results to find the best fit for my specific needs.

**Acceptance Criteria:**
1.  **AC1:** 匹配页面的列表上方应有一个易于使用的筛选和排序控件。
2.  **AC2:** **家长**的筛选条件至少应包括：专业领域、服务方式（线上/线下）、时薪范围、地理位置。
3.  **AC3:** **专业人员**的筛选条件至少应包括：需求紧急度、预算范围、地理位置。
4.  **AC4:** 所有用户都可以对结果进行客户端或服务器端排序，选项至少包括：智能推荐、最新发布、价格、距离。
5.  **AC5:** 每次筛选或排序操作都应调用后端的搜索API (`/api/v1/matching/search`) 并即时刷新列表内容。

#### Story 2.3: 集成式聊天咨询 (Tab)
> **As a** user on the "Matching" page,
> **I want to** initiate a chat conversation with someone directly from their card or profile, and have the chat appear as a tab within the matching page,
> **so that** I can consult with multiple people without losing the context of my search.

**Acceptance Criteria:**
1.  **AC1:** 在每个用户/需求卡片上以及详情页内，都有一个清晰的“聊天咨询”按钮。
2.  **AC2:** 点击该按钮后，**在匹配页面内部**（例如，以右侧边栏或底部抽屉的形式）以**Tab标签页**的样式打开一个与该用户的聊天窗口。
3.  **AC3:** 用户可以同时打开多个聊天Tab，并在它们之间轻松切换，而不会离开或刷新匹配页面。
4.  **AC4:** 关闭一个聊天Tab后，用户的视图能平滑地返回到之前的列表或另一个聊天Tab。
5.  **AC5:** 聊天功能需与后端的Chat API (`/api/v1/chat/*`) 正确集成，能够实时发送和接收消息。

#### Story 2.4: 聊天内的上下文操作
> **As a** user chatting with a potential partner,
> **I want to** easily view their full profile and initiate a formal collaboration request from within the chat window,
> **so that** I can make a decision and take action efficiently.

**Acceptance Criteria:**
1.  **AC1:** 在每个聊天Tab的顶部，应有对方的头像和姓名。点击该区域可以方便地弹出一个窗口或侧边栏，展示对方的完整个人资料。
2.  **AC2:** 聊天Tab内部应有一个清晰可见的“发起合作邀请”按钮。
3.  **AC3:** 点击“发起合作邀请”后，系统会弹出一个确认框，允许用户发送一个标准化的合作邀请。
4.  **AC4:** 邀请发送成功后，发送方和接收方都会在各自的“合作页面”（Epic 3的功能）中看到一个待处理的合作项。
5.  **AC5:** 此功能需与后端的Collaboration API正确集成，以创建合作关系。
### Epic 3: “合作页面”与商业闭环 (已根据反馈重构)
**目标：** 完整交付以“**合作组织**”为核心的“合作页面”，提供多层次、角色化的协作管理和商业闭环功能。

#### Story 3.1 (重构): “合作”页面 - 组织与邀请中心
> **As a** user,
> **I want to** see a list of all organizations I'm a member of on the "Collaboration" page, along with a separate section for managing my pending invitations,
> **so that** I have a clear, high-level overview of all my collaborative activities.

**Acceptance Criteria:**
1.  **AC1:** “合作页面”的顶层视图应包含两个主要部分：**“我的合作组织”列表**和**“邀请管理”看板**。
2.  **AC2:** “我的合作组织”部分以卡片形式列出用户所属的所有组织，并显示关键信息（如组织名称、我的角色）。
3.  **AC3:** “邀请管理”部分应分为“收到的邀请”和“发出的邀请”，用户可以对收到的邀请进行“接受”或“拒绝”操作。
4.  **AC4:** 点击“我的合作组织”中的任意一个卡片，会导航到该组织的专属工作空间（Story 3.2）。
5.  **AC5:** 此功能需深度集成Better Auth Organization的`listOrganizations`和`listInvitations`等API。

#### Story 3.2 (重构): 组织工作空间 - 成员与权限
> **As an** organization admin or owner,
> **I want to** access a dashboard for my organization where I can view all members, manage their roles, and invite new members,
> **so that** I can effectively administer our collaboration.

**Acceptance Criteria:**
1.  **AC1:** 进入组织工作空间后，有一个“成员管理”的Tab或页面。
2.  **AC2:** 页面中列出该组织的所有成员及其角色。
3.  **AC3:** 拥有权限的用户（如admin, owner）可以看到“邀请新成员”的按钮，并可以修改现有成员的角色。
4.  **AC4:** 普通成员只能查看成员列表，没有管理权限。
5.  **AC5:** 所有操作需与Better Auth Organization的成员管理和权限检查API (`updateMemberRole`, `removeMember`, `hasPermission`) 紧密集成。

#### Story 3.3 (重构): 组织内课程市场与生命周期
> **As a** professional within an organization, I want to create and offer courses.
> **As a** parent, I want to browse and purchase these courses,
> **so that** we can conduct service transactions within our trusted collaborative group.

**Acceptance Criteria:**
1.  **AC1:** 在组织工作空间内，有一个“课程市场”的Tab或页面。
2.  **AC2:** **专业人员**在此页面可以“创建新课程”（草稿状态），并“发布课程”（对组织内家长可见）。
3.  **AC3:** **家长**在此页面可以浏览所有已发布的课程，并对感兴趣的课程发起“购买意向”。
4.  **AC4:** 专业人员会收到购买意向通知，并可以选择“确认意向”，此时系统会为家长生成一个待支付的订单。
5.  **AC5:** 整个课程的生命周期（草稿 -> 已发布 -> 待确认 -> 待支付 -> 进行中）状态清晰，并对相关方可见。
6.  **AC6:** 此流程需与`Collaboration`域的`courses` API紧密结合，并可能需要扩展API以支持新的状态。

#### Story 3.4 (重构): 组织内支付与收入中心
> **As a** parent, I want to manage my payments for services within an organization.
> **As a** professional, I want to track my income generated from each organization,
> **so that** our financial records are clear and tied to specific collaborations.

**Acceptance Criteria:**
1.  **AC1:** 在组织工作空间内，有一个“财务管理”的Tab或页面。
2.  **AC2:** **家长**在此页面可以看到所有“待支付”的订单，并可以完成支付。同时，可以查看在该组织内的所有历史支付记录。
3.  **AC3:** **专业人员**在此页面可以看到从该组织获得的总收入统计和详细的收入明细列表。
4.  **AC4:** 支付流程需调用 `POST /api/v1/collaboration/payments` API。
5.  **AC5:** 支付记录和收入统计需分别调用 `GET /payments`, `GET /earnings`, 和 `GET /earnings/details` API，并按当前组织ID进行筛选。

### Epic 4: 独立的“AI助手页面”与深度赋能
**目标：** 完整交付一个独立的、全功能的“AI助手页面”。同时，将AI能力（如智能推荐、内容生成）深度赋能到“匹配页面”和“合作页面”的关键流程中。

#### Story 4.1: 独立的AI助手页面
> **As a** user,
> **I want to** access a full-page AI Assistant with conversation history management,
> **so that** I can have a focused, immersive, and organized conversation experience.

**Acceptance Criteria:**
1.  **AC1:** 点击主导航栏的“AI助手”图标，用户会进入一个独立的、全屏的AI助手页面。
2.  **AC2:** 页面采用两栏布局：左侧为用户的聊天历史（Threads）列表，右侧为主聊天窗口。
3.  **AC3:** 用户可以在左侧列表中切换、创建新的或删除旧的对话。
4.  **AC4:** 主聊天窗口使用`CopilotKit`的`CopilotChat`或类似组件，提供流畅的对话体验。
5.  **AC5:** 所有聊天历史的增删改查操作需完整集成后端的 `/api/copilotkit/threads/*` 系列API。

#### Story 4.2: AI赋能的自然语言匹配
> **As a** parent on the "Matching" page,
> **I want to** ask the AI complex matching questions in natural language, like "Find me a therapist who specializes in sensory issues for 5-year-olds and is available on weekends",
> **so that** I can find the perfect match more efficiently than using manual filters.

**Acceptance Criteria:**
1.  **AC1:** 在“匹配页面”的顶部，除了传统的筛选器，还有一个“AI智能匹配”的输入框。
2.  **AC2:** 用户输入自然语言请求后，前端通过`CopilotKit`的`backend action`将请求发送给后端。
3.  **AC3:** AI的返回结果不是纯文本，而是结构化的、可交互的专业人员卡片列表，直接呈现在UI中，并附带AI的推荐理由。
4.  **AC4 (依赖关系):** 此功能**需要后端开发**一个新的名为 `findProfessionals` 的`backend action`。该action需要能解析自然语言，并结合`Matching` API的搜索能力返回精准结果。前端可与后端并行开发，前期使用模拟数据。

#### Story 4.3: AI驱动的协作洞察
> **As a** user looking at my collaboration dashboard,
> **I want** the AI assistant to be able to summarize my ongoing projects, identify potential risks, and suggest next steps,
> **so that** I can manage my collaborations more effectively.

**Acceptance Criteria:**
1.  **AC1:** 在“合作页面”的每个组织工作空间内，提供一个“AI分析”或“AI洞察”的功能入口。
2.  **AC2:** 用户可以向AI提问，例如“总结一下我和[家长/专家名]的合作进展”或“我们下一步该做什么？”。
3.  **AC3:** AI的回答必须基于该合作的真实数据，并能提供可行的建议，例如“根据聊天记录，你们已经讨论了[主题]，建议下一步是创建一份[课程]计划”。
4.  **AC4 (依赖关系):** 此功能**需要后端开发**一个新的名为 `analyzeCollaboration` 的`backend action`。该action需被授权安全地查询特定合作的相关数据（聊天、课程等）。
5.  **AC5:** AI的分析和建议必须严格遵守隐私和权限设置，不能访问或泄露用户无权查看的信息。

#### Story 4.4: 长期记忆与深度个性化
> **As a** user,
> **I want** the AI to learn from all my interactions across the platform (matching, collaboration, chats),
> **so that** its recommendations and assistance become increasingly personalized and accurate over time.

**Acceptance Criteria:**
1.  **AC1:** 后端`CopilotKit`服务需完整集成并启用Mem0记忆系统。
2.  **AC2:** 在AI赋能的各个场景（智能匹配、协作洞察、对话），AI都应能自动检索并利用相关的长期记忆来优化其输出（例如，在推荐专家时，考虑到用户过去偏好于线上协作）。
3.  **AC3:** 在“个人页面”，应新增一个“AI记忆管理”的区域，允许用户查看AI记住的关于自己的关键信息点。
4.  **AC4 (依赖关系):** 此功能依赖后端已实现的Mem0集成框架。但可能**需要后端配合开发**，在关键业务流程中（如购买课程、完成合作）增加自动触发记忆存储的逻辑点。

### Epic 5: “功能页面”与专业工具集成 (已根据反馈重构)
**目标：** 完整交付一个以**功能卡片**为导向的“功能页面”，集成后端的量表分析和多模态分析工具，并提供丰富的交互体验。

#### Story 5.1 (重构): 量表测评中心
> **As a** professional,
> **I want to** access a testing center where I can select and administer various professional scales, with the platform handling the analysis,
> **so that** I can efficiently conduct assessments and receive immediate, AI-powered insights.

**Acceptance Criteria:**
1.  **AC1:** “功能页面”应以卡片布局展示可用工具，其中一个核心卡片为“**量表测评**”。
2.  **AC2:** 点击该卡片后，用户进入“量表测评中心”，在这里可以看到一个包含多个受支持量表（如CARS, ADOS, M-CHAT等）的列表供选择。
3.  **AC3 (前端核心责任):** **前端应用需要内置所有受支持量表的题目、选项、计分规则和结果解释**。
4.  **AC4:** 用户选择并完成一个量表的填写后，前端应首先根据内置逻辑计算出原始得分和结论，并将其展示给用户。
5.  **AC5:** 同时，前端将量表类型（`scaleType`）和用户的原始回答数据（`responses`）打包，提交给后端的 `POST /api/functions/scale-analysis/analyses` API以获取深度分析。
6.  **AC6:** 最终的结果页面需要**并排展示**两部分内容：基于前端逻辑的**原始测评结果**，和后端返回的**AI深度分析报告**（包括关键发现、干预建议等）。

#### Story 5.2 (重构): 多模态DSM-5分析工具
> **As a** professional,
> **I want to** use a multimodal analysis tool that allows me to either upload existing media or capture new footage directly,
> **so that** I can flexibly gather and submit observational data for AI-driven, DSM-5 aligned analysis.

**Acceptance Criteria:**
1.  **AC1:** “功能页面”的另一个核心功能卡片为“**多模态DSM-5测评**”。
2.  **AC2:** 进入该功能后，用户会看到一个媒体提交界面，该界面必须提供**两种输入方式**：
    *   一个“**上传文件**”按钮，允许用户从设备的文件系统中选择图片或视频。
    *   一个“**开始拍摄**”按钮，可以调用设备的摄像头进行即时拍照或视频录制。
3.  **AC3:** 当用户选择“开始拍摄”时，应用必须向用户请求摄像头和麦克风的使用权限。
4.  **AC4:** 无论是上传还是拍摄的媒体文件，都将首先通过`File Management` API上传到云存储，并在UI上显示上传进度。
5.  **AC5:** 文件上传成功获取`fileUrl`后，用户可以填写其他附加上下文信息，并提交给多模态分析API进行分析。
6.  **AC6 (长时任务体验):** 提交后，UI必须提供**完整的进程显示**（例如：“上传中...”、“排队等待分析...”、“AI分析中，预计需要5分钟...”）。用户可以安全地离开此页面，任务将在后台继续。
7.  **AC7:** 当分析完成时，用户应通过系统通知（需SSE支持）收到提醒。如果用户返回“功能页面”，也能看到已完成的提示。
8.  **AC8:** 最终的分析报告需要支持复杂的数据结构展示，并可能需要内嵌媒体播放器，以高亮AI识别出的视频关键时刻。

#### Story 5.3 (新增): AI分析结果中心
> **As a** professional,
> **I want to** have a central place to view all my past analysis reports,
> **so that** I can track progress over time and easily access historical data for my clients.

**Acceptance Criteria:**
1.  **AC1:** 在“功能页面”上，除了发起分析的工具卡片外，还应有一个名为“**AI分析结果**”或“**历史报告**”的入口卡片。
2.  **AC2:** 点击该卡片后，用户进入一个历史报告列表页面。
3.  **AC3:** 列表中应展示所有**已完成**的分析任务（包括量表和多模态），并显示关键摘要信息（如：儿童姓名、分析类型、分析日期、风险等级摘要等）。
4.  **AC4:** 页面应提供筛选功能（按儿童、按分析类型）和搜索功能。
5.  **AC5:** 点击列表中的任何一项，都可以跳转到该次分析的完整、详细的报告页面。
6.  **AC6:** 此功能需调用后端的分析列表API（如 `GET /api/functions/scale-analysis/analyses` 和类似的多模态列表API）来获取历史数据。
## Checklist Results Report

### Executive Summary
- **Overall PRD Completeness**: 95%
- **MVP Scope Appropriateness**: Just Right
- **Readiness for Architecture Phase**: Ready
- **Most Critical Gaps or Concerns**: None. The PRD is robust. Minor improvements can be made by formally merging content from `brief.md`.

### Category Analysis Table
| Category | Status | Critical Issues |
| :--- | :--- | :--- |
| 1. Problem Definition & Context | ✅ PASS | None |
| 2. MVP Scope Definition | ✅ PASS | None |
| 3. User Experience Requirements | ✅ PASS | None |
| 4. Functional Requirements | ✅ PASS | None |
| 5. Non-Functional Requirements | ✅ PASS | Issues addressed during review. |
| 6. Epic & Story Structure | ✅ PASS | None |
| 7. Technical Guidance | ✅ PASS | None |
| 8. Cross-Functional Requirements | ✅ PASS | Issues addressed during review. |
| 9. Clarity & Communication | ✅ PASS | None |

### Top Issues by Priority
- **BLOCKERS**: None.
- **HIGH**: None.
- **MEDIUM**:
    - **Data Requirements**: We added a high-level data requirements section. A more detailed data dictionary could be created by the backend team during the architecture phase.
    - **Reliability Requirements**: We added key reliability principles. Detailed SLOs can be defined by the SRE/DevOps team.
- **LOW**:
    - **User Flow Diagram**: A visual user flow diagram would be a helpful addition for onboarding new team members.

### Final Decision
- **✅ READY FOR ARCHITECT**: The PRD and epics are comprehensive, properly structured, and ready for the next phase of architectural design and technical specification.
## Next Steps

This PRD is now complete and ready for the next phases of design and architecture. Below are the initial prompts for the respective expert agents.

### UX Expert Prompt
**Objective**: Based on the comprehensive `User Interface Design Goals` and `Epic Details` sections in this PRD, create a high-fidelity, mobile-first UI design and a complete set of user flow diagrams.

**Key Areas to Focus On**:
1.  Design the five core pages: Matching, Collaboration, AI Assistant, Features, and Profile.
2.  Pay special attention to the integrated chat-as-a-tab experience within the "Matching" page.
3.  Design the multi-step, unified registration flows for both parent and professional users.
4.  Ensure all designs adhere to the WCAG AA accessibility standards and the branding guidelines outlined in the PRD.

### Architect Prompt
**Objective**: Based on the comprehensive `Technical Assumptions`, `Data Requirements`, and `Epic Details` sections in this PRD, create a detailed frontend technical architecture and implementation plan.

**Key Areas to Focus On**:
1.  Define the component library structure based on Chakra UI.
2.  Design the multi-layered state management strategy (Zustand, React Query, SSE, CopilotKit).
3.  Create a detailed API integration plan for all backend services (Better Auth, Collaboration, Matching, AI, etc.).
4.  Outline the implementation plan for the five core Epics, identifying key components, hooks, and potential technical challenges for each user story.