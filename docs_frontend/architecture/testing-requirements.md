# 9. 测试要求 (Testing Requirements)

为了确保应用的健壮性、可靠性和高性能，我们将实施一个全面的测试金字塔策略，覆盖从单元测试到端到端测试的各个层面。

**1. 测试工具**

-   **测试运行器:** Vitest - 与 Vite 构建工具无缝集成，提供快速的测试执行。
-   **组件测试:** React Testing Library - 鼓励编写面向用户的测试，确保组件在真实使用场景下的行为正确。
-   **端到端 (E2E) 测试:** Playwright - 提供强大的跨浏览器测试能力，用于验证关键用户流程。
-   **代码覆盖率:** Vitest Coverage (内置 c8/v8) - 用于追踪和报告代码覆盖率。

**2. 测试策略**

-   **单元测试 (Unit Tests):**
    -   **范围:** 重点测试独立的工具函数 (`utils`)、自定义 Hooks (`hooks`) 和复杂的业务逻辑函数。
    -   **目标:** 确保代码片段的逻辑正确性。
    -   **覆盖率要求:** 核心业务逻辑的代码覆盖率应达到 **80%** 以上。

-   **组件测试 (Component Tests):**
    -   **范围:** 测试 `components` 和 `features` 目录下的所有 UI 组件。
    -   **目标:** 验证组件的渲染、交互和可访问性是否符合预期。测试应模拟用户行为（如点击、输入），而不是测试组件的内部实现细节。
    -   **示例 (`PrimaryButton.test.tsx`):**
        ```typescript
        import { render, screen } from '@testing-library/react';
        import userEvent from '@testing-library/user-event';
        import PrimaryButton from '@/components/shared/PrimaryButton';

        test('renders button and handles click', async () => {
          const handleClick = vi.fn();
          render(<PrimaryButton onClick={handleClick}>Click Me</PrimaryButton>);

          const button = screen.getByRole('button', { name: /click me/i });
          expect(button).toBeInTheDocument();

          await userEvent.click(button);
          expect(handleClick).toHaveBeenCalledTimes(1);
        });
        ```

-   **集成测试 (Integration Tests):**
    -   **范围:** 测试多个组件协同工作的场景，特别是涉及 React Query 数据获取和 Zustand 状态变更的页面或复杂功能模块。
    -   **目标:** 确保组件之间的数据流和状态同步是正确的。API 请求应使用 Mock Service Worker (MSW) 进行拦截和模拟。

-   **端到端 (E2E) 测试:**
    -   **范围:** 覆盖 `docs/prd.md` 和 `docs/front-end-spec.md` 中定义的核心用户流程。
    -   **关键流程包括:**
        1.  新用户（家长/专家）的完整注册流程。
        2.  用户登录和登出。
        3.  在“匹配页面”进行筛选和发起聊天。
        4.  在“合作页面”创建和管理一个合作项目。
    -   **目标:** 模拟真实用户在真实浏览器环境中的操作，确保整个应用的端到端流程是通畅的。

**3. 性能测试**

-   我们将集成 Web Vitals 监控，并使用 Lighthouse 定期进行性能审计，确保应用性能符合 PRD 中定义的目标（FCP < 3s, Interaction Response < 100ms）。
