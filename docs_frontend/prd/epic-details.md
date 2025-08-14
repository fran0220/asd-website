# Epic Details

## Epic 0: 营销首页与新用户引导
**目标：** 创建一个引人注目的、面向公众的营销首页（Landing Page），清晰地传达产品价值，并有效地将访问者转化为注册用户。

### Story 0.1: 营销首页内容与转化
> **As a** potential new user,
> **I want to** visit a landing page that clearly explains the product's value proposition, showcases its key features, and provides clear calls-to-action,
> **so that** I am motivated to sign up.

**Acceptance Criteria:**
1.  **AC1:** 应用的根路径 (`/`) 应展示营销首页，该页面无需登录即可访问。
2.  **AC2:** 页面内容需包括：引人注目的标题（Hero Section）、核心价值主张、关键功能介绍、用户评价（Testimonials）和清晰的“立即注册”按钮。
3.  **AC3:** 点击“立即注册”按钮，用户应被引导至我们已定义的注册流程。

## Epic 1: 核心框架、认证与“个人页面”
**目标：** 搭建应用的骨架，包括底部导航栏、路由系统，完成统一的用户注册/登录流程，并完整交付功能齐全的“个人页面”。

### Story 1.1: 应用骨架与导航
> **As a** user,
> **I want to** see a consistent navigation bar with five main sections (Matching, Collaboration, AI Assistant, Features, Profile),
> **so that** I can easily understand the app's structure and navigate between core functionalities.

**Acceptance Criteria:**
1.  **AC1:** 应用启动后，主界面底部应显示一个包含五个图标的Tab导航栏，分别对应“匹配”、“合作”、“AI助手”、“功能”和“个人”页面。
2.  **AC2:** 点击每个图标，可以切换到对应的主页面路由。
3.  **AC3:** 导航栏在所有五个主页面上都保持可见和一致。
4.  **AC4:** 为五个页面创建基本的占位符组件和路由设置。

### Story 1.2: 统一化用户注册与登录
> **As a** new user,
> **I want to** go through a single, unified registration process after selecting my role,
> **so that** I can provide all necessary information at once and start using the app.

**Acceptance Criteria:**
1.  **AC1:** 未登录用户访问应用时，应被引导至登录/注册页面。
2.  **AC2:** 用户选择角色后，进入一个统一的、UI上分步的注册流程，一次性收集该角色所需的所有信息（账户、资料、需求/服务等），并**一次性调用**相应的后端注册API。
3.  **AC3:** 注册成功后，用户自动登录并被重定向到“个人页面”。
4.  **AC4:** 已注册用户可以使用邮箱和密码成功登录。

### Story 1.3: “个人页面” - 资料管理
> **As a** registered user,
> **I want to** view and edit all my personal, professional, and child-related information from a dedicated "Profile" page,
> **so that** I have a central place to manage my identity on the platform.

**Acceptance Criteria:**
1.  **AC1:** “个人页面”上能清晰地展示当前登录用户的所有信息，包括账户信息、基本资料、专业信息、儿童档案等。
2.  **AC2:** 用户可以通过此页面上的“编辑”功能，修改所有在注册时填写的信息。
3.  **AC3:** 专业人员可以在此页面查看和管理自己的认证状态，并可以重新提交或补充认证材料。
4.  **AC4:** 所有查看和更新操作均与后端的Profile及相关API正确集成。

### Story 1.4: “个人页面” - 应用设置与登出
> **As a** user,
> **I want to** access application settings and be able to log out from my "Profile" page,
> **so that** I can customize my experience and securely exit the application.

**Acceptance Criteria:**
1.  **AC1:** “个人页面”提供入口访问应用设置，如通知偏好、安全设置（修改密码等）。
2.  **AC2:** “个人页面”提供一个清晰的“退出登录”按钮。
3.  **AC3:** 点击“退出登录”后，用户的本地会话信息被清除，并被重定向到登录页面。
4.  **AC4:** 所有功能均与Better Auth的会话管理API正确集成。

## Epic 2: “匹配页面”核心体验
**目标：** 完整交付产品的核心流量入口——“匹配页面”。这包括双向卡片列表的展示、后端的智能排序、前端的筛选功能，以及深度集成的聊天咨询功能。

### Story 2.1: 双向信息流展示
> **As a** user,
> **I want to** see a list of relevant opportunities or professionals on the "Matching" page, with smart sorting by default,
> **so that** I can quickly get an overview of the market.

**Acceptance Criteria:**
1.  **AC1:** 登录后，点击导航栏的“匹配”图标，能成功进入匹配页面。
2.  **AC2:** **家长用户**在匹配页面看到的是一个专业人员信息卡片的列表。**专业人员用户**看到的是一个家长需求卡片的列表。
3.  **AC3:** 列表的默认排序方式是调用后端的智能排序API (`/api/v1/matching/display`)。
4.  **AC4:** 每个卡片上必须清晰地展示核心摘要信息（例如：头像、姓名、专业领域/需求标题、地点、时薪/预算等）。
5.  **AC5:** 列表需要支持无限滚动或分页加载，以处理大量数据。

### Story 2.2: 筛选与排序功能
> **As a** user,
> **I want to** be able to filter and sort the list on the "Matching" page,
> **so that** I can narrow down the results to find the best fit for my specific needs.

**Acceptance Criteria:**
1.  **AC1:** 匹配页面的列表上方应有一个易于使用的筛选和排序控件。
2.  **AC2:** **家长**的筛选条件至少应包括：专业领域、服务方式（线上/线下）、时薪范围、地理位置。
3.  **AC3:** **专业人员**的筛选条件至少应包括：需求紧急度、预算范围、地理位置。
4.  **AC4:** 所有用户都可以对结果进行客户端或服务器端排序，选项至少包括：智能推荐、最新发布、价格、距离。
5.  **AC5:** 每次筛选或排序操作都应调用后端的搜索API (`/api/v1/matching/search`) 并即时刷新列表内容。

### Story 2.3: 集成式聊天咨询 (Tab)
> **As a** user on the "Matching" page,
> **I want to** initiate a chat conversation with someone directly from their card or profile, and have the chat appear as a tab within the matching page,
> **so that** I can consult with multiple people without losing the context of my search.

**Acceptance Criteria:**
1.  **AC1:** 在每个用户/需求卡片上以及详情页内，都有一个清晰的“聊天咨询”按钮。
2.  **AC2:** 点击该按钮后，**在匹配页面内部**（例如，以右侧边栏或底部抽屉的形式）以**Tab标签页**的样式打开一个与该用户的聊天窗口。
3.  **AC3:** 用户可以同时打开多个聊天Tab，并在它们之间轻松切换，而不会离开或刷新匹配页面。
4.  **AC4:** 关闭一个聊天Tab后，用户的视图能平滑地返回到之前的列表或另一个聊天Tab。
5.  **AC5:** 聊天功能需与后端的Chat API (`/api/v1/chat/*`) 正确集成，能够实时发送和接收消息。

### Story 2.4: 聊天内的上下文操作
> **As a** user chatting with a potential partner,
> **I want to** easily view their full profile and initiate a formal collaboration request from within the chat window,
> **so that** I can make a decision and take action efficiently.

**Acceptance Criteria:**
1.  **AC1:** 在每个聊天Tab的顶部，应有对方的头像和姓名。点击该区域可以方便地弹出一个窗口或侧边栏，展示对方的完整个人资料。
2.  **AC2:** 聊天Tab内部应有一个清晰可见的“发起合作邀请”按钮。
3.  **AC3:** 点击“发起合作邀请”后，系统会弹出一个确认框，允许用户发送一个标准化的合作邀请。
4.  **AC4:** 邀请发送成功后，发送方和接收方都会在各自的“合作页面”（Epic 3的功能）中看到一个待处理的合作项。
5.  **AC5:** 此功能需与后端的Collaboration API正确集成，以创建合作关系。
## Epic 3: “合作页面”与商业闭环 (已根据反馈重构)
**目标：** 完整交付以“**合作组织**”为核心的“合作页面”，提供多层次、角色化的协作管理和商业闭环功能。

### Story 3.1 (重构): “合作”页面 - 组织与邀请中心
> **As a** user,
> **I want to** see a list of all organizations I'm a member of on the "Collaboration" page, along with a separate section for managing my pending invitations,
> **so that** I have a clear, high-level overview of all my collaborative activities.

**Acceptance Criteria:**
1.  **AC1:** “合作页面”的顶层视图应包含两个主要部分：**“我的合作组织”列表**和**“邀请管理”看板**。
2.  **AC2:** “我的合作组织”部分以卡片形式列出用户所属的所有组织，并显示关键信息（如组织名称、我的角色）。
3.  **AC3:** “邀请管理”部分应分为“收到的邀请”和“发出的邀请”，用户可以对收到的邀请进行“接受”或“拒绝”操作。
4.  **AC4:** 点击“我的合作组织”中的任意一个卡片，会导航到该组织的专属工作空间（Story 3.2）。
5.  **AC5:** 此功能需深度集成Better Auth Organization的`listOrganizations`和`listInvitations`等API。

### Story 3.2 (重构): 组织工作空间 - 成员与权限
> **As an** organization admin or owner,
> **I want to** access a dashboard for my organization where I can view all members, manage their roles, and invite new members,
> **so that** I can effectively administer our collaboration.

**Acceptance Criteria:**
1.  **AC1:** 进入组织工作空间后，有一个“成员管理”的Tab或页面。
2.  **AC2:** 页面中列出该组织的所有成员及其角色。
3.  **AC3:** 拥有权限的用户（如admin, owner）可以看到“邀请新成员”的按钮，并可以修改现有成员的角色。
4.  **AC4:** 普通成员只能查看成员列表，没有管理权限。
5.  **AC5:** 所有操作需与Better Auth Organization的成员管理和权限检查API (`updateMemberRole`, `removeMember`, `hasPermission`) 紧密集成。

### Story 3.3 (重构): 组织内课程市场与生命周期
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

### Story 3.4 (重构): 组织内支付与收入中心
> **As a** parent, I want to manage my payments for services within an organization.
> **As a** professional, I want to track my income generated from each organization,
> **so that** our financial records are clear and tied to specific collaborations.

**Acceptance Criteria:**
1.  **AC1:** 在组织工作空间内，有一个“财务管理”的Tab或页面。
2.  **AC2:** **家长**在此页面可以看到所有“待支付”的订单，并可以完成支付。同时，可以查看在该组织内的所有历史支付记录。
3.  **AC3:** **专业人员**在此页面可以看到从该组织获得的总收入统计和详细的收入明细列表。
4.  **AC4:** 支付流程需调用 `POST /api/v1/collaboration/payments` API。
5.  **AC5:** 支付记录和收入统计需分别调用 `GET /payments`, `GET /earnings`, 和 `GET /earnings/details` API，并按当前组织ID进行筛选。

## Epic 4: 独立的“AI助手页面”与深度赋能
**目标：** 完整交付一个独立的、全功能的“AI助手页面”。同时，将AI能力（如智能推荐、内容生成）深度赋能到“匹配页面”和“合作页面”的关键流程中。

### Story 4.1: 独立的AI助手页面
> **As a** user,
> **I want to** access a full-page AI Assistant with conversation history management,
> **so that** I can have a focused, immersive, and organized conversation experience.

**Acceptance Criteria:**
1.  **AC1:** 点击主导航栏的“AI助手”图标，用户会进入一个独立的、全屏的AI助手页面。
2.  **AC2:** 页面采用两栏布局：左侧为用户的聊天历史（Threads）列表，右侧为主聊天窗口。
3.  **AC3:** 用户可以在左侧列表中切换、创建新的或删除旧的对话。
4.  **AC4:** 主聊天窗口使用`CopilotKit`的`CopilotChat`或类似组件，提供流畅的对话体验。
5.  **AC5:** 所有聊天历史的增删改查操作需完整集成后端的 `/api/copilotkit/threads/*` 系列API。

### Story 4.2: AI赋能的自然语言匹配
> **As a** parent on the "Matching" page,
> **I want to** ask the AI complex matching questions in natural language, like "Find me a therapist who specializes in sensory issues for 5-year-olds and is available on weekends",
> **so that** I can find the perfect match more efficiently than using manual filters.

**Acceptance Criteria:**
1.  **AC1:** 在“匹配页面”的顶部，除了传统的筛选器，还有一个“AI智能匹配”的输入框。
2.  **AC2:** 用户输入自然语言请求后，前端通过`CopilotKit`的`backend action`将请求发送给后端。
3.  **AC3:** AI的返回结果不是纯文本，而是结构化的、可交互的专业人员卡片列表，直接呈现在UI中，并附带AI的推荐理由。
4.  **AC4 (依赖关系):** 此功能**需要后端开发**一个新的名为 `findProfessionals` 的`backend action`。该action需要能解析自然语言，并结合`Matching` API的搜索能力返回精准结果。前端可与后端并行开发，前期使用模拟数据。

### Story 4.3: AI驱动的协作洞察
> **As a** user looking at my collaboration dashboard,
> **I want** the AI assistant to be able to summarize my ongoing projects, identify potential risks, and suggest next steps,
> **so that** I can manage my collaborations more effectively.

**Acceptance Criteria:**
1.  **AC1:** 在“合作页面”的每个组织工作空间内，提供一个“AI分析”或“AI洞察”的功能入口。
2.  **AC2:** 用户可以向AI提问，例如“总结一下我和[家长/专家名]的合作进展”或“我们下一步该做什么？”。
3.  **AC3:** AI的回答必须基于该合作的真实数据，并能提供可行的建议，例如“根据聊天记录，你们已经讨论了[主题]，建议下一步是创建一份[课程]计划”。
4.  **AC4 (依赖关系):** 此功能**需要后端开发**一个新的名为 `analyzeCollaboration` 的`backend action`。该action需被授权安全地查询特定合作的相关数据（聊天、课程等）。
5.  **AC5:** AI的分析和建议必须严格遵守隐私和权限设置，不能访问或泄露用户无权查看的信息。

### Story 4.4: 长期记忆与深度个性化
> **As a** user,
> **I want** the AI to learn from all my interactions across the platform (matching, collaboration, chats),
> **so that** its recommendations and assistance become increasingly personalized and accurate over time.

**Acceptance Criteria:**
1.  **AC1:** 后端`CopilotKit`服务需完整集成并启用Mem0记忆系统。
2.  **AC2:** 在AI赋能的各个场景（智能匹配、协作洞察、对话），AI都应能自动检索并利用相关的长期记忆来优化其输出（例如，在推荐专家时，考虑到用户过去偏好于线上协作）。
3.  **AC3:** 在“个人页面”，应新增一个“AI记忆管理”的区域，允许用户查看AI记住的关于自己的关键信息点。
4.  **AC4 (依赖关系):** 此功能依赖后端已实现的Mem0集成框架。但可能**需要后端配合开发**，在关键业务流程中（如购买课程、完成合作）增加自动触发记忆存储的逻辑点。

## Epic 5: “功能页面”与专业工具集成 (已根据反馈重构)
**目标：** 完整交付一个以**功能卡片**为导向的“功能页面”，集成后端的量表分析和多模态分析工具，并提供丰富的交互体验。

### Story 5.1 (重构): 量表测评中心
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

### Story 5.2 (重构): 多模态DSM-5分析工具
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

### Story 5.3 (新增): AI分析结果中心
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