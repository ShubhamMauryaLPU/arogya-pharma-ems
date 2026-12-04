import type { EntityStatus, Gender } from "@/features/employees/types";

export interface CustomerRoleSummary {
  name: string;
  label: string;
}

export interface Customer {
  _id: string;
  username?: string;
  name: string;
  aliasName?: string | null;
  email: string;
  phone?: string | null;
  avatar?: string | null;
  gender?: Gender | null;
  dob?: string | null;
  role?: CustomerRoleSummary | string | null;
  status: EntityStatus;
  lastLogin?: string | null;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  createdBy?: string | null;
  updatedBy?: string | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CustomersListResponse {
  success: boolean;
  message?: string;
  count: number;
  customers: Customer[];
}

export interface CustomerDetailResponse {
  success: boolean;
  message?: string;
  user: Customer;
}

export interface UpdateCustomerInput {
  name?: string;
  aliasName?: string | null;
  phone?: string | null;
  gender?: Gender | null;
  dob?: string | null;
  status?: EntityStatus;
  isActive?: boolean;
}
