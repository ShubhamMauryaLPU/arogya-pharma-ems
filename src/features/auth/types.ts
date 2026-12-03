export const AUTH_PREFERENCE = {
  OTP: "otp",
  PASSWORD: "password",
  BOTH: "both",
} as const;

export type AuthPreference =
  (typeof AUTH_PREFERENCE)[keyof typeof AUTH_PREFERENCE];

export const USER_TYPE = {
  EMPLOYEE: "employee",
  CUSTOMER: "customer",
} as const;

export type UserType = (typeof USER_TYPE)[keyof typeof USER_TYPE];

export const USER_ROLE = {
  ADMIN: "admin",
  SUPER_ADMIN: "super_admin",
  PHARMACIST: "pharmacist",
  DELIVERY_PARTNER: "delivery_partner",
  DOCTOR: "doctor",
  STAFF: "staff",
} as const;

// Role names are database-defined; only privileged role checks use constants.
export type EmployeeRole = string;

export type RoleArea = "superadmin" | "admin" | "employee" | "common";

export interface AuthUserRole {
  _id?: string;
  name: string;
  label: string;
  menuBasePath?: string | null;
}

export interface AuthUserRelation {
  _id?: string;
  id?: string;
  name?: string;
  label?: string;
  username?: string;
  email?: string;
}

export interface AuthUser {
  id: string;
  username?: string;
  name: string;
  aliasName?: string | null;
  email: string;
  phone: string | null;
  role: AuthUserRole;
  userType: UserType;
  status: string;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  requiresProfileCompletion: boolean;
  authPreference?: AuthPreference;
  avatar?: string | null;
  gender?: string | null;
  dob?: string | null;
  designation?: string | null;
  department?: string | AuthUserRelation | null;
  doj?: string | null;
  salary?: number | null;
  employmentType?: string | null;
  company?: string | AuthUserRelation | null;
  reportingManager?: string | AuthUserRelation | null;
  workLocation?: string | null;
  dateOfLeaving?: string | null;
  lastLogin?: string | null;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: unknown;
}

export interface ContinueLoginResponse {
  success: boolean;
  message: string;
  nextStep: "password" | "otp";
  authPreference: AuthPreference;
  challengeId?: string;
  maskedEmail?: string;
  expiresIn?: number;
  resendAfterSeconds?: number;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  user?: AuthUser;
  nextStep?: "otp";
  authPreference?: AuthPreference;
  challengeId?: string;
  maskedEmail?: string;
  expiresIn?: number;
  resendAfterSeconds?: number;
}

export interface VerifyOtpResponse {
  success: boolean;
  message: string;
}

export interface CurrentUserResponse {
  success: boolean;
  user: AuthUser;
}
