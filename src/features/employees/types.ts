import type { AuthPreference } from "@/features/auth/types";

export const ENTITY_STATUS = {
  PENDING: "pending",
  VERIFIED: "verified",
  ACTIVE: "active",
  SUSPENDED: "suspended",
  INACTIVE: "inactive",
} as const;

export type EntityStatus = (typeof ENTITY_STATUS)[keyof typeof ENTITY_STATUS];

export const EMPLOYMENT_TYPE = {
  FULL_TIME: "full_time",
  PART_TIME: "part_time",
  CONTRACT_TEMP: "contract_temp",
} as const;

export type EmploymentType =
  (typeof EMPLOYMENT_TYPE)[keyof typeof EMPLOYMENT_TYPE];

export const GENDER = {
  MALE: "M",
  FEMALE: "F",
  OTHER: "O",
} as const;

export type Gender = (typeof GENDER)[keyof typeof GENDER];

export const ATTENDANCE_STATUS = {
  PRESENT: "present",
  HALF_DAY: "half_day",
  ABSENT: "absent",
  LATE: "late",
  ON_LEAVE: "on_leave",
} as const;

export type AttendanceStatus =
  (typeof ATTENDANCE_STATUS)[keyof typeof ATTENDANCE_STATUS];

export const PUNCH_TYPE = {
  CHECK_IN: "check_in",
  CHECK_OUT: "check_out",
} as const;

export type PunchType = (typeof PUNCH_TYPE)[keyof typeof PUNCH_TYPE];

export const ATTENDANCE_APPROVAL = {
  APPROVED: "approved",
  PENDING: "pending",
  REJECTED: "rejected",
} as const;

export type AttendanceApproval =
  (typeof ATTENDANCE_APPROVAL)[keyof typeof ATTENDANCE_APPROVAL];

export interface PopulatedRoleSummary {
  _id?: string;
  name: string;
  label: string;
}

export interface Employee {
  _id: string;
  username?: string;
  name: string;
  aliasName?: string | null;
  email: string;
  phone?: string;
  authPreference: AuthPreference;
  userType: "employee";
  avatar?: string | null;
  gender?: Gender | null;
  dob?: string | null;
  role: string | PopulatedRoleSummary;
  designation?: string | null;
  department?: string | null;
  doj?: string | null;
  salary?: number | null;
  employmentType?: EmploymentType | null;
  company?: string | null;
  reportingManager?: string | null;
  workLocation?: string | null;
  dateOfLeaving?: string | null;
  status: EntityStatus;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  requiresProfileCompletion: boolean;
  lastLogin?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEmployeeInput {
  name: string;
  email: string;
  phone: string;
  role: string;
  password?: string;
  authPreference?: AuthPreference;
  aliasName?: string | null;
  avatar?: string | null;
  gender?: Gender | null;
  dob?: string | null;
  designation?: string | null;
  department?: string | null;
  doj?: string | null;
  salary?: number | null;
  employmentType?: EmploymentType | null;
  company?: "company" | null;
  reportingManager?: string | null;
  workLocation?: string | null;
  dateOfLeaving?: string | null;
}

export type UpdateEmployeeInput = Partial<Omit<CreateEmployeeInput, "email" | "password">> & {
  status?: EntityStatus;
  isActive?: boolean;
};
