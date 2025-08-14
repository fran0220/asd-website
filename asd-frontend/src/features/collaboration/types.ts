// Better Auth Organization data models based on schema
export interface Organization {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
}

export interface Member {
  id: string;
  userId: string;
  organizationId: string;
  role: 'owner' | 'admin' | 'member';
  createdAt: Date;
}

export interface Invitation {
  id: string;
  email: string;
  inviterId: string;
  organizationId: string;
  role: 'owner' | 'admin' | 'member';
  status: 'pending' | 'accepted' | 'declined' | 'cancelled';
  expiresAt: Date;
  createdAt: Date;
}

export interface InvitationWithDetails {
  id: string;
  email: string;
  role: 'owner' | 'admin' | 'member';
  status: 'pending' | 'accepted' | 'declined' | 'cancelled';
  organization: {
    id: string;
    name: string;
    logo?: string;
  };
  inviter: {
    user: {
      name: string;
      email: string;
    };
  };
  expiresAt: Date;
  createdAt: Date;
}

// Organization with user member information
export interface OrganizationWithMembership {
  organization: Organization;
  membership: {
    role: 'owner' | 'admin' | 'member';
    joinedAt: Date;
  };
}

// Collaboration page UI state model
export interface CollaborationPageState {
  // Organization list state
  selectedOrganizationId: string | null;
  setSelectedOrganization: (organizationId: string | null) => void;
  
  // Invitation management state
  invitationFilter: 'all' | 'received' | 'sent';
  setInvitationFilter: (filter: 'all' | 'received' | 'sent') => void;
  
  pendingActions: Set<string>; // Invitation IDs currently being processed
  addPendingAction: (invitationId: string) => void;
  removePendingAction: (invitationId: string) => void;
  
  // UI state
  isOrganizationCardHovered: string | null;
  setOrganizationCardHovered: (organizationId: string | null) => void;
  
  showInvitationDetails: string | null;
  setShowInvitationDetails: (invitationId: string | null) => void;
  
  // Clear all state
  clearState: () => void;
}

// API response types
export interface ListOrganizationsResponse {
  organizations: OrganizationWithMembership[];
  total: number;
}

export interface ListInvitationsResponse {
  invitations: InvitationWithDetails[];
  total: number;
}

// Invitation operations
export interface AcceptInvitationRequest {
  invitationId: string;
}

export interface RejectInvitationRequest {
  invitationId: string;
}

export interface CancelInvitationRequest {
  invitationId: string;
}

// Organization navigation
export interface SetActiveOrganizationRequest {
  organizationId: string;
}

// Member management data models
export interface MemberWithUser {
  id: string;
  userId: string;
  organizationId: string;
  role: 'owner' | 'admin' | 'member';
  createdAt: Date;
  user: {
    id: string;
    name: string;
    email: string;
    image?: string;
  };
}

export interface OrganizationWithMembers {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  members: MemberWithUser[];
  metadata?: Record<string, any>;
  createdAt: Date;
}

// Permission system data models
export interface PermissionRequest {
  permissions: {
    [resource: string]: string[]; // e.g., { member: ['create', 'update', 'delete'] }
  };
}

export interface PermissionResult {
  hasPermission: boolean;
  missingPermissions?: string[];
}

// Member management operations
export interface NewMemberInvitation {
  email: string;
  role: 'admin' | 'member';
  organizationId?: string;
  message?: string;
}

export interface MemberRoleUpdate {
  memberId: string;
  newRole: 'admin' | 'member';
  organizationId?: string;
}

export interface RemoveMemberRequest {
  memberIdOrEmail: string;
  organizationId: string;
}

// Workspace UI state model
export interface WorkspaceState {
  // Tab navigation
  activeTab: 'members' | 'courses' | 'finance';
  
  // Member management state
  selectedMember: string | null;
  isInviteModalOpen: boolean;
  memberActionLoading: Set<string>; // Member IDs being processed
  
  // Member list filtering and search
  memberSearchQuery: string;
  memberFilterRole: 'all' | 'owner' | 'admin' | 'member';
  showMemberDetails: string | null;
  
  // Financial management state
  financialState: FinancialState;
  
  // General state
  hoveredOrganizationId: string | null;
  pendingNavigation: string | null;
  error: string | null;
  isOrganizationsLoading: boolean;
  isInvitationsLoading: boolean;
  lastRefreshTimestamp: number;
}

// API response types for member management
export interface GetOrganizationMembersResponse {
  members: MemberWithUser[];
  total: number;
}

export interface MemberRoleUpdateResponse {
  memberId: string;
  newRole: string;
  updatedAt: Date;
}

export interface RemoveMemberResponse {
  memberId: string;
  removedAt: Date;
}

export interface InviteMemberResponse {
  invitationId: string;
  email: string;
  role: string;
  organizationId: string;
  invitedAt: Date;
}

// Course marketplace data models
export interface Course {
  id: string;
  title: string;
  description: string;
  price: number;
  duration: number; // 课程时长（小时）
  maxParticipants: number;
  organizationId: string;
  instructorId: string;
  status: 'draft' | 'published' | 'archived';
  tags: string[];
  imageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
  
  // 关联信息
  instructor: {
    id: string;
    name: string;
    avatar?: string;
  };
}

export interface CourseCreateRequest {
  title: string;
  description: string;
  price: number;
  duration: number;
  maxParticipants: number;
  tags: string[];
  imageUrl?: string;
  organizationId: string;
}

export interface CourseUpdateRequest extends Partial<CourseCreateRequest> {
  status?: 'draft' | 'published' | 'archived';
}

export interface PurchaseIntent {
  id: string;
  courseId: string;
  parentId: string;
  organizationId: string;
  message?: string; // 可选备注消息
  status: 'pending' | 'confirmed' | 'rejected' | 'expired';
  createdAt: Date;
  expiresAt: Date;
  
  // 关联信息
  course: {
    id: string;
    title: string;
    price: number;
    instructor: {
      name: string;
    };
  };
  parent: {
    id: string;
    name: string;
    email: string;
  };
}

export interface PurchaseIntentRequest {
  courseId: string;
  message?: string;
}

export interface IntentConfirmRequest {
  intentId: string;
  confirmed: boolean;
  notes?: string; // 确认或拒绝的说明
}

export interface Order {
  id: string;
  courseId: string;
  parentId: string;
  instructorId: string;
  organizationId: string;
  amount: number;
  status: 'pending_payment' | 'paid' | 'cancelled' | 'completed';
  paymentDue: Date;
  createdAt: Date;
  
  // 关联信息
  course: Course;
  parent: {
    id: string;
    name: string;
    email: string;
  };
}

// 课程市场UI状态模型
export interface CourseMarketplaceState {
  // 视图状态
  currentView: 'courses' | 'intents' | 'orders';
  selectedCourse: string | null;
  
  // 筛选和搜索状态
  courseFilter: {
    status?: 'draft' | 'published';
    priceRange?: { min: number; max: number };
    tags?: string[];
    searchQuery?: string;
  };
  
  // UI交互状态
  createCourseModalOpen: boolean;
  courseDetailModalOpen: string | null; // courseId
  purchaseIntentModalOpen: string | null; // courseId
  confirmIntentModalOpen: string | null; // intentId
  
  // 操作状态
  pendingActions: Set<string>; // 正在处理的操作ID
}

// 财务管理数据模型
export interface PendingOrder extends Order {
  status: 'pending_payment';
  paymentDue: Date;
}

export interface PaymentRequest {
  orderId: string;
  paymentMethod: 'wechat' | 'alipay' | 'card';
  amount: number;
  organizationId: string;
}

export interface PaymentResponse {
  id: string;
  orderId: string;
  status: 'processing' | 'success' | 'failed';
  transactionId?: string;
  paymentUrl?: string;
  createdAt: Date;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  amount: number;
  paymentMethod: string;
  status: 'success' | 'failed' | 'refunded';
  transactionId: string;
  paidAt: Date;
  
  course: {
    title: string;
    instructor: {
      name: string;
    };
  };
}

export interface EarningsOverview {
  organizationId: string;
  totalEarnings: number;
  thisMonthEarnings: number;
  pendingEarnings: number;
  completedTransactions: number;
  averageTransactionAmount: number;
  period: {
    startDate: Date;
    endDate: Date;
  };
}

export interface EarningsDetail {
  id: string;
  orderId: string;
  courseId: string;
  parentId: string;
  amount: number;
  commission: number;
  netEarnings: number;
  status: 'pending' | 'paid' | 'processing';
  earnedAt: Date;
  settlementDate?: Date;
  
  course: {
    title: string;
  };
  parent: {
    name: string;
  };
}

export interface EarningsFilter {
  startDate?: Date;
  endDate?: Date;
  status?: 'pending' | 'paid' | 'processing';
  courseId?: string;
}

export interface FinancialState {
  currentView: 'payments' | 'earnings' | 'overview';
  selectedOrder: string | null;
  
  paymentFilter: {
    status?: 'pending_payment' | 'paid' | 'cancelled';
    dateRange?: { start: Date; end: Date };
    courseId?: string;
  };
  
  earningsFilter: EarningsFilter;
  
  paymentModalOpen: string | null;
  paymentMethod: 'wechat' | 'alipay' | 'card' | null;
  earningsDetailModalOpen: string | null;
  
  processingPayments: Set<string>;
  exportingData: boolean;
}

// AI协作洞察数据模型
export interface CollaborationAnalysisRequest {
  organizationId: string;
  collaborationId?: string;
  analysisType: 'summary' | 'risk-assessment' | 'next-steps' | 'performance-review';
  timeframe?: {
    startDate: Date;
    endDate: Date;
  };
  includeDataTypes: ('messages' | 'courses' | 'payments' | 'activities')[];
  userQuestion?: string;
}

export interface CollaborationAnalysisResponse {
  analysis: AICollaborationInsight;
  recommendations: ActionableRecommendation[];
  riskAssessment: CollaborationRisk[];
  metadata: {
    dataSourcesUsed: string[];
    analysisTimestamp: Date;
    confidenceScore: number;
    privacyComplianceLevel: 'full' | 'partial' | 'restricted';
  };
}

export interface AICollaborationInsight {
  summary: string;
  keyFindings: string[];
  progressStatus: 'on-track' | 'at-risk' | 'blocked' | 'completed';
  collaborationHealth: {
    communicationScore: number;
    engagementLevel: number;
    goalAlignment: number;
    overallHealth: number;
  };
  trends: {
    activityTrend: 'increasing' | 'decreasing' | 'stable';
    engagementTrend: 'improving' | 'declining' | 'stable';
    completionTrend: 'ahead' | 'on-time' | 'behind';
  };
}

export interface ActionableRecommendation {
  id: string;
  type: 'create-course' | 'schedule-meeting' | 'send-message' | 'update-goal' | 'request-feedback';
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  estimatedImpact: string;
  actionUrl?: string;
  dueDate?: Date;
}

export interface CollaborationRisk {
  riskType: 'communication-gap' | 'timeline-delay' | 'goal-mismatch' | 'engagement-drop';
  severity: 'high' | 'medium' | 'low';
  description: string;
  suggestedActions: string[];
  affectedMembers: string[];
}

export interface CollaborationInsightState {
  currentOrganization: Organization | null;
  activeInsightMode: 'overview' | 'specific-collaboration' | 'member-analysis';
  
  currentAnalysis: CollaborationAnalysisResponse | null;
  analysisHistory: CollaborationAnalysisResponse[];
  
  isAnalyzing: boolean;
  analysisError: string | null;
  showRecommendationDetails: Record<string, boolean>;
  
  currentQuestion: string;
  questionHistory: string[];
  quickQuestionTemplates: string[];
  
  userPermissions: {
    canAccessMessages: boolean;
    canAccessFinancials: boolean;
    canViewMemberDetails: boolean;
    canAccessCourses: boolean;
  };
  
  collaborationContext: {
    organizationId: string;
    memberRole: 'admin' | 'owner' | 'member';
    accessibleCollaborations: string[];
  };
}