# 8. 样式指南 (Styling Guidelines)

本项目的样式系统完全基于 Chakra UI 的主题化能力，所有设计决策均源自 `docs/front-end-spec.md`。核心样式将在 `src/styles/theme.ts` 文件中进行中心化管理。

**1. 样式化方法 (Styling Approach)**

-   **首选主题化:** 优先通过扩展 Chakra UI 的主题来定义颜色、字体、间距和组件变体。
-   **次选样式 Props:** 对于一次性的、非重用的样式，直接在组件上使用 Chakra UI 的样式 props (如 `bg`, `p`, `color`)。
-   **避免 `css` Prop:** 尽量避免使用 `css` prop 或创建独立的 CSS 文件，以保持样式的一致性和可维护性。

**2. 全局主题变量 (`src/styles/theme.ts`)**

以下是根据 `front-end-spec.md` 规范定义的核心主题对象：

```typescript
// src/styles/theme.ts
import { extendTheme } from '@chakra-ui/react';

const theme = extendTheme({
  // **2.1 调色板 (Color Palette)**
  colors: {
    brand: {
      primary: '#2B6CB0', // 主色调
      // 可以在这里扩展 50-900 的色阶
    },
    semantic: {
      success: '#38A169',
      warning: '#DD6B20',
      error: '#C53030',
    },
    // Chakra UI 的默认 gray 色盘已满足 Neutrals 的需求
  },

  // **2.2 字体排印 (Typography)**
  fonts: {
    heading: "'Nunito', sans-serif",
    body: "'Nunito', sans-serif",
  },
  fontSizes: {
    xs: '0.75rem',  // 12px
    sm: '0.875rem', // 14px
    md: '1rem',     // 16px (base)
    lg: '1.125rem', // 18px
    xl: '1.25rem',  // 20px
    '2xl': '1.5rem',  // 24px (H1)
    // ... 可根据需要扩展更多尺寸
  },

  // **2.3 响应式断点 (Breakpoints)**
  breakpoints: {
    sm: '30em',  // 480px
    md: '48em',  // 768px
    lg: '62em',  // 992px
    xl: '80em',  // 1280px
  },

  // **2.4 组件覆盖 (Component Overrides)**
  components: {
    Button: {
      baseStyle: {
        fontWeight: 'bold',
      },
      variants: {
        solid: (props: any) => ({
          bg: props.colorScheme === 'brand' ? 'brand.primary' : undefined,
        }),
      },
    },
    // 在这里可以继续为 InfoCard, ChatTab 等核心组件定义样式
  },
});

export default theme;
```

**3. 暗黑模式 (Dark Mode)**

我们将利用 Chakra UI 内置的暗黑模式支持和 `semanticTokens`。在 `theme.ts` 中，我们会为 `colors` 和其他需要适应暗黑模式的 token 定义 `_dark` 状态，Chakra UI 会自动根据系统或用户偏好进行切换。
