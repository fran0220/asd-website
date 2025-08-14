// Professional card data model
export interface ProfessionalCard {
  id: string;
  avatar: string;
  name: string;
  specialties: string[]; // Professional areas
  location: string;
  hourlyRate: number; // Hourly rate
  rating?: number;
  availability: 'online' | 'offline' | 'both';
  experience: number;
  certificationStatus: 'pending' | 'approved' | 'rejected';
}

// Parent need card data model  
export interface ParentNeedCard {
  id: string;
  parentId: string; // Parent user ID for chat
  parentName: string;
  parentAvatar?: string; // Parent avatar for chat
  childAge: number;
  needTitle: string; // Need title
  location: string;
  budget: number; // Budget
  urgency: 'low' | 'medium' | 'high';
  serviceType: 'online' | 'offline' | 'both';
  createdAt: string;
  description?: string;
}

// API request parameters
export interface MatchingDisplayParams {
  userRole: 'parent' | 'professional';
  page?: number;
  limit?: number;
}

// API response structure
export interface MatchingDisplayResponse {
  data: ProfessionalCard[] | ParentNeedCard[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

// User role type from profile
export type UserRole = 'parent' | 'professional';

// Filter parameters data model
export interface FilterParams {
  // Parent filter conditions
  specialties?: string[]; // Professional areas ['心理咨询', '特教', '语言治疗']
  serviceType?: 'online' | 'offline' | 'both'; // Service type
  hourlyRateRange?: [number, number]; // Hourly rate range [50, 200]
  location?: string; // Geographic location

  // Professional filter conditions
  urgency?: 'low' | 'medium' | 'high'; // Need urgency
  budgetRange?: [number, number]; // Budget range
  
  // Common filters
  sortBy?: 'smart' | 'newest' | 'price_asc' | 'price_desc' | 'distance'; // Sort method
}

// Search parameters extending filter params
export interface SearchParams extends FilterParams {
  userRole: 'parent' | 'professional';
  page?: number;
  limit?: number;
}

// Chat-related types
export interface ChatTab {
  id: string; // Unique identifier
  targetUserId: string; // Chat target user ID
  targetUserInfo: {
    id: string;
    name: string;
    avatar: string;
    role: 'parent' | 'professional';
  };
  isActive: boolean; // Whether this tab is currently active
  unreadCount: number; // Number of unread messages
  lastMessage?: ChatMessage; // Last message in the chat
  createdAt: Date; // Tab creation time
}

export interface ChatMessage {
  id: string;
  chatId: string; // Chat conversation ID
  senderId: string;
  receiverId: string;
  content: string;
  type: 'text' | 'system'; // Message type
  status: 'sending' | 'sent' | 'failed' | 'read'; // Message status
  timestamp: Date;
}

export interface ChatTabsState {
  tabs: ChatTab[];
  activeTabId: string | null;
  maxTabs: number; // Maximum number of tabs allowed
  addTab: (targetUser: ChatTab['targetUserInfo']) => void;
  removeTab: (tabId: string) => void;
  switchTab: (tabId: string) => void;
  updateUnreadCount: (tabId: string, count: number) => void;
  clearAllTabs: () => void;
  // Extended state for profile modal and invite status
  profileModalOpen: Record<string, boolean>; // tabId -> is profile modal open
  setProfileModalOpen: (tabId: string, open: boolean) => void;
  inviteSentStatus: Record<string, boolean>; // tabId -> has invitation been sent
  setInviteSent: (tabId: string, sent: boolean) => void;
}

// User profile detailed information model
export interface UserProfileDetail {
  id: string;
  name: string;
  avatar: string;
  email: string;
  role: 'parent' | 'professional';
  location: string;
  
  // Professional-specific information
  professionalInfo?: {
    specialties: string[];
    hourlyRate: number;
    experience: number;
    certifications: string[];
    availability: 'online' | 'offline' | 'both';
    bio: string;
    rating: number;
    completedSessions: number;
  };
  
  // Parent-specific information
  parentInfo?: {
    children: {
      name: string;
      age: number;
      needs: string[];
    }[];
    budget: number;
    preferredServiceType: 'online' | 'offline' | 'both';
    urgency: 'low' | 'medium' | 'high';
    description: string;
  };
  
  createdAt: Date;
  lastActive: Date;
}

// Collaboration invitation data model
export interface CollaborationInvite {
  id: string;
  senderId: string;
  receiverId: string;
  senderInfo: {
    name: string;
    avatar: string;
    role: 'parent' | 'professional';
  };
  message: string; // Standardized invitation message
  status: 'pending' | 'accepted' | 'declined' | 'expired';
  createdAt: Date;
  expiresAt: Date;
}

export interface InviteRequest {
  receiverId: string;
  message: string;
  fromChatId?: string; // Invitation from chat
}