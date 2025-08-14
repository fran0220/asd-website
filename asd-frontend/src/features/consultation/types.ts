// Professional Profile Types based on backend schema
export interface Professional {
  id: string;
  userId: string;
  organizationId: string;
  specializations: string[];
  certifications: string[];
  bio: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ServiceOffering {
  id: string;
  professionalId: string;
  consultationType: 'INITIAL_ASSESSMENT' | 'FOLLOW_UP' | 'SPECIALIZED';
  duration: number; // Minutes: 30, 60, 90, 120
  rate: number; // Decimal rate
  description: string;
  isActive: boolean;
}

export interface Availability {
  id: string;
  professionalId: string;
  dayOfWeek: number; // 0-6 representing Monday-Sunday
  startTime: string; // Time format
  endTime: string; // Time format
  timeZone: string; // IANA timezone identifier
  isRecurring: boolean;
  specificDate?: Date; // For one-time availability overrides
}

// Extended types for UI components
export interface ProfessionalWithDetails extends Professional {
  serviceOfferings: ServiceOffering[];
  availability: Availability[];
  user?: {
    name: string;
    email: string;
    image?: string;
  };
}

// Form types
export interface CreateProfessionalRequest {
  userId: string;
  organizationId: string;
  specializations: string[];
  certifications: string[];
  bio: string;
}

export interface UpdateProfessionalRequest {
  id: string;
  specializations?: string[];
  certifications?: string[];
  bio?: string;
  isActive?: boolean;
}

export interface CreateServiceOfferingRequest {
  professionalId: string;
  consultationType: 'INITIAL_ASSESSMENT' | 'FOLLOW_UP' | 'SPECIALIZED';
  duration: number;
  rate: number;
  description: string;
}

export interface UpdateServiceOfferingRequest {
  id: string;
  consultationType?: 'INITIAL_ASSESSMENT' | 'FOLLOW_UP' | 'SPECIALIZED';
  duration?: number;
  rate?: number;
  description?: string;
  isActive?: boolean;
}

export interface CreateAvailabilityRequest {
  professionalId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  timeZone: string;
  isRecurring: boolean;
  specificDate?: Date;
}

export interface UpdateAvailabilityRequest {
  id: string;
  dayOfWeek?: number;
  startTime?: string;
  endTime?: string;
  timeZone?: string;
  isRecurring?: boolean;
  specificDate?: Date;
}

// API Response types
export interface GetProfessionalResponse {
  professional: ProfessionalWithDetails;
}

export interface ListServiceOfferingsResponse {
  serviceOfferings: ServiceOffering[];
}

export interface ListAvailabilityResponse {
  availability: Availability[];
}

// Predefined options
export const SPECIALIZATIONS = [
  'ASD Assessment',
  'Behavioral Analysis',
  'Early Intervention',
  'Applied Behavior Analysis (ABA)',
  'Speech Therapy',
  'Occupational Therapy',
  'Educational Support',
  'Family Counseling'
] as const;

export const CONSULTATION_TYPES = [
  { value: 'INITIAL_ASSESSMENT', label: 'Initial Assessment' },
  { value: 'FOLLOW_UP', label: 'Follow-up Consultation' },
  { value: 'SPECIALIZED', label: 'Specialized Session' }
] as const;

export const DURATION_OPTIONS = [
  { value: 30, label: '30 minutes' },
  { value: 60, label: '1 hour' },
  { value: 90, label: '1.5 hours' },
  { value: 120, label: '2 hours' }
] as const;

export const DAYS_OF_WEEK = [
  { value: 0, label: 'Monday' },
  { value: 1, label: 'Tuesday' },
  { value: 2, label: 'Wednesday' },
  { value: 3, label: 'Thursday' },
  { value: 4, label: 'Friday' },
  { value: 5, label: 'Saturday' },
  { value: 6, label: 'Sunday' }
] as const;

// Form validation types
export interface ProfessionalFormData {
  specializations: string[];
  certifications: string[];
  bio: string;
}

export interface ServiceOfferingFormData {
  consultationType: 'INITIAL_ASSESSMENT' | 'FOLLOW_UP' | 'SPECIALIZED';
  duration: number;
  rate: string; // String for form input, converted to number
  description: string;
}

export interface AvailabilityFormData {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  timeZone: string;
  isRecurring: boolean;
  specificDate?: string; // String for date input
}

// Consultation Booking Types
export interface Consultation {
  id: string;
  organizationId: string;
  clientUserId: string;
  professionalUserId: string;
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  consultationType: 'INITIAL_ASSESSMENT' | 'FOLLOW_UP' | 'SPECIALIZED';
  scheduledAt: Date;
  duration: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ConsultationBooking {
  id: string;
  consultationId: string;
  bookingStatus: 'PENDING_CONFIRMATION' | 'CONFIRMED' | 'CANCELLED' | 'RESCHEDULED';
  confirmedAt?: Date;
  cancellationReason?: string;
  rescheduledFromId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ConsultationWithDetails extends Consultation {
  booking?: ConsultationBooking;
  clientUser: {
    id: string;
    name: string;
    email: string;
  };
  professionalUser: {
    id: string;
    name: string;
    email: string;
  };
}

export interface TimeSlot {
  startTime: string;
  endTime: string;
  available: boolean;
}

export interface AvailabilityResponse {
  date: string;
  timeSlots: TimeSlot[];
  professional: {
    id: string;
    name: string;
    specializations: string[];
  };
}

// Booking Form Types
export interface CreateConsultationRequest {
  organizationId: string;
  clientUserId: string;
  professionalUserId: string;
  consultationType: 'INITIAL_ASSESSMENT' | 'FOLLOW_UP' | 'SPECIALIZED';
  scheduledAt: string;
  duration: number;
  notes?: string;
}

export interface ConfirmBookingRequest {
  confirmedAt?: string;
}

export interface CancelBookingRequest {
  cancellationReason: string;
}

export interface AvailabilityQuery {
  date: string;
  duration: number;
  consultationType?: 'INITIAL_ASSESSMENT' | 'FOLLOW_UP' | 'SPECIALIZED';
}

export interface ConsultationQuery {
  status?: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  consultationType?: 'INITIAL_ASSESSMENT' | 'FOLLOW_UP' | 'SPECIALIZED';
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

// Form data types for UI components
export interface BookingFormData {
  professionalId: string;
  consultationType: 'INITIAL_ASSESSMENT' | 'FOLLOW_UP' | 'SPECIALIZED';
  selectedDate: string;
  selectedTimeSlot: TimeSlot;
  duration: number;
  notes: string;
}