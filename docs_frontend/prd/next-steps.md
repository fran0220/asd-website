# Next Steps

This PRD is now complete and ready for the next phases of design and architecture. Below are the initial prompts for the respective expert agents.

## UX Expert Prompt
**Objective**: Based on the comprehensive `User Interface Design Goals` and `Epic Details` sections in this PRD, create a high-fidelity, mobile-first UI design and a complete set of user flow diagrams.

**Key Areas to Focus On**:
1.  Design the five core pages: Matching, Collaboration, AI Assistant, Features, and Profile.
2.  Pay special attention to the integrated chat-as-a-tab experience within the "Matching" page.
3.  Design the multi-step, unified registration flows for both parent and professional users.
4.  Ensure all designs adhere to the WCAG AA accessibility standards and the branding guidelines outlined in the PRD.

## Architect Prompt
**Objective**: Based on the comprehensive `Technical Assumptions`, `Data Requirements`, and `Epic Details` sections in this PRD, create a detailed frontend technical architecture and implementation plan.

**Key Areas to Focus On**:
1.  Define the component library structure based on Chakra UI.
2.  Design the multi-layered state management strategy (Zustand, React Query, SSE, CopilotKit).
3.  Create a detailed API integration plan for all backend services (Better Auth, Collaboration, Matching, AI, etc.).
4.  Outline the implementation plan for the five core Epics, identifying key components, hooks, and potential technical challenges for each user story.