import type { User } from "../../lib/auth-client";

export interface UserProfile extends User {
  role?: "parent" | "professional";
  phone?: string;
  address?: string;
  bio?: string;
}

export interface ProfessionalInfo {
  id: string;
  userId: string;
  profession: string;
  specialization: string[];
  experience: number;
  hourlyRate?: number;
  certificationStatus: "pending" | "approved" | "rejected";
  certificationDocuments: string[];
  serviceMode: "online" | "offline" | "both";
  availability?: string;
}

export interface ChildProfileInfo {
  id: string;
  parentId: string;
  name: string;
  age: number;
  gender: "male" | "female" | "other";
  grade?: string;
  school?: string;
  interests: string[];
  specialNeeds?: string;
  goals?: string;
}

export interface ProfileFormData {
  name: string;
  phone?: string;
  address?: string;
  bio?: string;
  // Professional fields (if role is professional)
  profession?: string;
  specialization?: string[];
  experience?: number;
  hourlyRate?: number;
  serviceMode?: "online" | "offline" | "both";
  availability?: string;
}

export type ProfileUpdateData = Partial<ProfileFormData>;