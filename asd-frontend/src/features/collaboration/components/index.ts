// Re-export all components from domain folders for backward compatibility

// AI Components
export { default as AIInsightsPanel } from './ai/AIInsightsPanel';
export { default as ActionableSuggestions } from './ai/ActionableSuggestions';
export { default as CollaborationInsightCard } from './ai/CollaborationInsightCard';

// Business Components - Course
export { default as CourseCard } from './business/course/CourseCard';
export { default as CourseGrid } from './business/course/CourseGrid';
export { default as CourseMarketplaceTab } from './business/course/CourseMarketplaceTab';
export { default as CreateCourseModal } from './business/course/CreateCourseModal';
export { default as ParentCourseView } from './business/course/ParentCourseView';
export { default as ProfessionalCourseView } from './business/course/ProfessionalCourseView';

// Business Components - Financial
export { default as EarningsBreakdown } from './business/financial/EarningsBreakdown';
export { default as EarningsChart } from './business/financial/EarningsChart';
export { default as FinancialDataExporter } from './business/financial/FinancialDataExporter';
export { default as FinancialDataFilter } from './business/financial/FinancialDataFilter';
export { default as FinancialManagementTab } from './business/financial/FinancialManagementTab';
export { default as FinancialOverview } from './business/financial/FinancialOverview';
export { default as IncomeDetailsList } from './business/financial/IncomeDetailsList';
export { default as IncomeStatsCard } from './business/financial/IncomeStatsCard';
export { default as ProfessionalIncomeView } from './business/financial/ProfessionalIncomeView';

// Business Components - Payment
export { default as OrderCard } from './business/payment/OrderCard';
export { default as OrderInfoDisplay } from './business/payment/OrderInfoDisplay';
export { default as OrderStatusBadge } from './business/payment/OrderStatusBadge';
export { default as ParentPaymentView } from './business/payment/ParentPaymentView';
export { default as PaymentConfirmModal } from './business/payment/PaymentConfirmModal';
export { default as PaymentHistoryList } from './business/payment/PaymentHistoryList';
export { default as PaymentMethodSelector } from './business/payment/PaymentMethodSelector';
export { default as PaymentNotificationCard } from './business/payment/PaymentNotificationCard';
export { default as PaymentProgressTracker } from './business/payment/PaymentProgressTracker';
export { default as PaymentStatusNotification } from './business/payment/PaymentStatusNotification';
export { default as PendingOrdersList } from './business/payment/PendingOrdersList';
export { default as PurchaseIntentModal } from './business/payment/PurchaseIntentModal';
export { default as SecurePaymentInput } from './business/payment/SecurePaymentInput';

// Management Components - Member
export { default as InvitationCard } from './management/member/InvitationCard';
export { default as InvitationDashboard } from './management/member/InvitationDashboard';
export { default as InviteMemberModal } from './management/member/InviteMemberModal';
export { default as MemberCard } from './management/member/MemberCard';
export { default as MemberList } from './management/member/MemberList';
export { default as MemberManagementTab } from './management/member/MemberManagementTab';

// Management Components - Organization
export { default as OrganizationCard } from './management/organization/OrganizationCard';
export { default as OrganizationHeader } from './management/organization/OrganizationHeader';
export { default as OrganizationList } from './management/organization/OrganizationList';

// UI Components - Shared
export { default as PermissionGuard } from './ui/shared/PermissionGuard';
export { default as RiskAssessmentCard } from './ui/shared/RiskAssessmentCard';
export { default as RoleSelector } from './ui/shared/RoleSelector';

// UI Components - Workspace
export { default as WorkspaceBackButton } from './ui/workspace/WorkspaceBackButton';
export { default as WorkspaceBreadcrumb } from './ui/workspace/WorkspaceBreadcrumb';
export { default as WorkspaceError } from './ui/workspace/WorkspaceError';
export { default as WorkspaceLoading } from './ui/workspace/WorkspaceLoading';
export { default as WorkspaceTabs } from './ui/workspace/WorkspaceTabs';