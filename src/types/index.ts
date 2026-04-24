import { Request } from 'express';
import { Role } from '@prisma/client';

export interface AuthPayload {
  userId: string;
  email: string;
  role: Role;
}

export interface AuthRequest extends Request {
  user?: AuthPayload;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  details?: unknown;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface LoginBody {
  email: string;
  password: string;
}

export interface RegisterBody {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
}

export interface ApplicationBody {
  programId: string;
  studentInfo: {
    firstName: string;
    lastName: string;
    phone: string;
    dateOfBirth: string;
    gender: string;
    nationality: string;
    religion?: string;
    cnicNumber?: string;
    postalAddress: string;
    streetOrArea?: string;
    city: string;
    country: string;
    currentOccupation?: string;
    experienceYears?: number;
  };
  guardianInfo: {
    firstName: string;
    lastName: string;
    relationship: string;
    phone: string;
    email?: string;
    address?: string;
  };
  academicInfo: {
    previousQualification: string;
    institution: string;
    graduationYear?: number;
    gpa?: number;
    field?: string;
  };
  businessIdea: string;
  businessName: string;
  paymentMethod: 'CARD' | 'BANK_TRANSFER' | 'JAZZ_CASH' | 'EASY_PAISA';
}

export interface BusinessLogBody {
  month: number;
  revenue: number;
  customers: number;
  milestones?: string;
  challenges?: string;
  nextSteps?: string;
  notes?: string;
}
