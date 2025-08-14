# Data Requirements

本章节从产品层面定义了应用的核心数据实体及其关系，为后端数据库和API设计提供高层次的指导。

## Core Data Entities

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

## Key Relationships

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
