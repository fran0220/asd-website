# 知行启赋 UI/UX Specification

## Introduction

This document defines the user experience goals, information architecture, user flows, and visual design specifications for 知行启赋's user interface. It serves as the foundation for visual design and frontend development, ensuring a cohesive and user-centered experience.

### Overall UX Goals & Principles

#### **Target User Personas**
-   **家长用户**: 25-45岁，熟悉移动应用，目标是为孩子寻找可信赖的专业支持，并希望获得清晰、个性化的指导。他们重视**信任感**和**易用性**。
-   **专业人员 (教师/督导)**: 拥有3-15年相关经验的专业人士，目标是高效地匹配服务对象并管理协作。他们重视**效率**和**专业性**的体现。

#### **Usability Goals**
-   **易于上手**: 新用户（特别是家长）应能在5分钟内完成核心的注册和需求发布流程。
-   **高效协作**: 专业人员应能以最少的操作步骤管理多个协作项目和课程。
-   **减少焦虑**: 界面应提供清晰的指引和及时的反馈，尤其是在支付、提交分析等关键步骤，以减少用户的不确定性和焦虑感。
-   **高可信度**: 设计需体现专业性和可靠性，让用户放心托付敏感信息和重要协作。

#### **Design Principles**
1.  **关怀与专业并重 (Caring & Professional)**: 我们的设计语言必须同时传递出对用户的关怀和我们平台的专业性。
2.  **简化复杂 (Simplicity Through Iteration)**: 将复杂的流程（如注册、匹配、协作设置）分解为简单、引导清晰的步骤。
3.  **信任源于透明 (Trust Through Transparency)**: 在价格、流程、AI建议等方面保持高度透明，让用户始终有掌控感。
4.  **反馈无处不在 (Immediate & Clear Feedback)**: 用户的每一次重要操作都应得到即时、清晰的视觉或文本反馈。
5.  **默认即最优 (Accessible by Default)**: 无障碍设计不是附加功能，而是我们设计的基线，确保产品对所有人可用。

### Change Log

| Date | Version | Description | Author |
| :--- | :--- | :--- | :--- |
| 2025-08-09 | 1.0 | Initial creation and completion of the UI/UX Specification. | Sally (UX Expert) |

## Information Architecture (IA)

### Site Map / Screen Inventory
```mermaid
graph TD
    subgraph Public Pages
        P1[Marketing Landing Page] --> A0
    end

    subgraph Auth Flow
        A0[Login/Register Page] --> A1{Role Selection}
        A1 -- Parent --> A2[Unified Parent Registration]
        A1 -- Professional --> A3[Unified Professional Registration]
        A2 --> B1
        A3 --> B1
    end

    subgraph Main App
        B1(匹配页面) -- Nav --> B2(合作页面)
        B2 -- Nav --> B3(AI助手页面)
        B3 -- Nav --> B4(功能页面)
        B4 -- Nav --> B5(个人页面)
        B5 -- Nav --> B1

        B1 --> C1[Profile/Need Details]
        B1 --> C2(Chat Tab)
        
        B2 --> D1[Organization Workspace]
        D1 --> D2[Member Management]
        D1 --> D3[Course Marketplace]
        D1 --> D4[Finance Center]

        B4 --> E1[Scale Assessment Center]
        B4 --> E2[Multimodal Analysis Tool]
        B4 --> E3[Analysis Report Center]

        B5 --> F1[Edit Profile]
        B5 --> F2[Settings]
    end

    style Auth Flow fill:#f2f2f2,stroke:#333,stroke-width:2px
    style Main App fill:#e6f7ff,stroke:#333,stroke-width:2px
```

### Navigation Structure
-   **主导航 (Primary Navigation)**: 应用的核心导航是一个位于屏幕底部的**Tab栏**（移动端）或屏幕顶部的**水平导航栏**（桌面端），包含五个固定的入口：**匹配、合作、AI助手、功能、个人**。
-   **次级导航 (Secondary Navigation)**: 在复杂的页面内部（如“组织工作空间”），我们将使用页面顶部的Tabs作为次级导航。
-   **面包屑导航 (Breadcrumb Strategy)**: 对于层级超过两层的页面，我们将提供面包屑导航以明示用户路径。

## User Flows

#### **1. New User Acquisition & Onboarding Flow**
-   **User Goal:** A potential new user discovers the platform, understands its value, and successfully creates an account.
-   **Entry Points:** Direct visit to the marketing landing page.
-   **Success Criteria:** The user navigates from the landing page to the registration flow and successfully completes it.

##### Flow Diagram
```mermaid
graph TD
    A[Start: Potential User visits Landing Page] --> B[User reads value proposition];
    B --> C[User clicks 'Register Now' CTA];
    C --> D(Redirect to Registration Flow);
    D --> E[...continues with Unified Registration Flow];
```

#### **2. Unified Registration Flow**
-   **User Goal:** A new user wants to create an account and provide all necessary initial information in a single, guided process.
-   **Entry Points:** Clicking the 'Register' button from the Landing Page or Login Page.
-   **Success Criteria:** The user has a created account, is automatically logged in, and has a basic profile established.

##### Flow Diagram
```mermaid
graph TD
    A[Start: Unauthenticated User Visits App] --> B{Show Login/Register Page};
    B --> C[User Clicks 'Register'];
    C --> D{User Selects Role};
    D -- Parent --> E1[...Parent Registration Steps];
    D -- Professional --> F1[...Professional Registration Steps];
    E1 --> G{Registration Successful?};
    F1 --> G;
    G -- Yes --> H[Auto-Login & Redirect to App];
    G -- No --> K[Show Error Message];
```

#### **3. Matching & Consultation Flow**
-   **User Goal:** A logged-in user wants to find a suitable collaboration partner and initiate a conversation.
-   **Entry Points:** Clicking on the "Matching" tab in the primary navigation.
-   **Success Criteria:** The user is able to find a partner, start a conversation, and send a collaboration request.

##### Flow Diagram
```mermaid
graph TD
    A[Start: User on 'Matching' Page] --> B[View/Filter List];
    B --> E[User Clicks 'Chat' on a Card];
    E --> F((Open Chat Tab within Matching Page));
    F --> G{Chat with Partner};
    subgraph Chat Tab Actions
        G --> I[View Full Profile];
        G --> J[Click 'Initiate Collaboration'];
    end
    J --> K[Send Invite];
    K --> L[End: Invite Sent];
```

## Wireframes & Mockups

### **设计文件 (Design Files)**
-   **Primary Design Source:** Our core design source is the set of AI UI generation prompts stored in [`docs/ux/ui-prompts.md`](docs/ux/ui-prompts.md:1).
-   **Visual Mockups:** These prompts should be used in an AI UI tool (e.g., v0.dev) to generate visual models, which can then be refined in Figma.

### **关键屏幕布局 (Key Screen Layouts)**

#### **Marketing Page - Hero Section**
-   **Purpose:** To clearly communicate the core value proposition and drive user registration.
-   **Key Elements:** Headline, Sub-headline, Primary CTA ("免费注册"), Secondary CTA ("我是专业人员"), and an emotionally resonant illustration.
-   **Design File Reference:** [`docs/ux/ui-prompts.md`](docs/ux/ui-prompts.md:1)

#### **Matching & Consultation Page**
-   **Purpose:** To allow users to efficiently discover, filter, and consult with potential partners.
-   **Key Elements:** Filter/Sort controls, a scrollable list of `InfoCard`s, and a tab-based chat area.
-   **Interaction Notes:** The core interaction is the ability to conduct multiple conversations in tabs without leaving the main list view.
-   **Design File Reference:** [`docs/ux/ui-prompts.md`](docs/ux/ui-prompts.md:1)

## Component Library / Design System

### **设计系统方法 (Design System Approach)**
-   Our approach is to **customize and extend the existing Chakra UI component library** via a comprehensive theme file (`src/styles/theme.ts`).

### **核心组件 (Core Components)**
-   **PrimaryButton**: For all main calls-to-action.
-   **InfoCard**: For displaying users/needs in lists.
-   **ChatTab**: For the contextual chat experience.

## Branding & Style Guide

### **视觉识别 (Visual Identity)**
-   **Brand Guidelines:** Our core visual and emotional guide is the [`docs/ux/mood-board.md`](docs/ux/mood-board.md:1).

### **调色板 (Color Palette)**
| Color Type | Hex Code | Usage |
| :--- | :--- | :--- |
| Primary | `#2B6CB0` | Core interactive elements. |
| Success | `#38A169` | Semantic: Success states. |
| Warning | `#DD6B20` | Semantic: Warning/pending states. |
| Error | `#C53030` | Semantic: Error states. |
| Neutrals | `gray.50`-`gray.900` | Backgrounds, text, borders. |

### **字体排印 (Typography)**
-   **Primary Font:** Nunito.
-   **Scale:** A mobile-first type scale is defined, ranging from 14px (small) to 24px (H1).

## Accessibility Requirements

### **合规目标 (Compliance Target)**
-   **Standard:** Our goal is to comply with **WCAG 2.1 AA** standards.

## Responsiveness Strategy

### **断点 (Breakpoints)**
-   We will use Chakra UI's default mobile-first breakpoint system (sm, md, lg, xl).

### **适配模式 (Adaptation Patterns)**
-   **Layout**: Single-column on mobile, transitioning to multi-column on desktop.
-   **Navigation**: Bottom tab bar on mobile, transitioning to a top horizontal navigation bar on desktop.

## Animation & Micro-interactions

### **动效原则 (Motion Principles)**
-   Animations should be functional, fast, and natural.

## Performance Considerations

### **性能目标 (Performance Goals)**
-   **Page Load:** < 3s FCP.
-   **Interaction Response:** < 100ms.
-   **Animation FPS:** 60 FPS.

## Next Steps

### **立即行动 (Immediate Actions)**
1.  Conduct a final team review of this specification.
2.  Handoff to the Frontend Architect for detailed technical design.
3.  Begin high-fidelity visual design based on these specifications.

### **设计交付清单 (Design Handoff Checklist)**
- [x] All user flows documented
- [x] Component inventory complete
- [x] Accessibility requirements defined
- [x] Responsive strategy clear
- [x] Brand guidelines incorporated
- [x] Performance goals established