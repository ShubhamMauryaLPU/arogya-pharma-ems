import {
  AUTH_PREFERENCE,
  USER_ROLE,
  USER_TYPE,
  type EmployeeRole,
  type RoleArea,
} from "@/features/auth/types";

export { AUTH_PREFERENCE, USER_ROLE, USER_TYPE };

/** Short codes used in backend Role documents (see newBackend/src/module/auth/auth.service.ts). */
export const ROLE_ALIASES: Record<string, EmployeeRole> = {
  AD: USER_ROLE.ADMIN,
  SA: USER_ROLE.SUPER_ADMIN,
};

export const ADMIN_ROLES: readonly EmployeeRole[] = [
  USER_ROLE.ADMIN,
  USER_ROLE.SUPER_ADMIN,
];

export const SUPERADMIN_ROLES: readonly EmployeeRole[] = [
  USER_ROLE.SUPER_ADMIN,
];

export const EMPLOYEE_PORTAL_ROLES: readonly EmployeeRole[] = [
  USER_ROLE.PHARMACIST,
  USER_ROLE.DOCTOR,
  USER_ROLE.DELIVERY_PARTNER,
  USER_ROLE.STAFF,
];

export const ALL_EMS_ROLES: readonly EmployeeRole[] = [
  USER_ROLE.SUPER_ADMIN,
  USER_ROLE.ADMIN,
  USER_ROLE.PHARMACIST,
  USER_ROLE.DOCTOR,
  USER_ROLE.DELIVERY_PARTNER,
  USER_ROLE.STAFF,
];

export const ROLE_HOME_ROUTES: Record<EmployeeRole, string> = {
  [USER_ROLE.SUPER_ADMIN]: "/superadmin/dashboard",
  [USER_ROLE.ADMIN]: "/admin/dashboard",
  [USER_ROLE.PHARMACIST]: "/employee/dashboard",
  [USER_ROLE.DOCTOR]: "/employee/dashboard",
  [USER_ROLE.DELIVERY_PARTNER]: "/employee/dashboard",
  [USER_ROLE.STAFF]: "/employee/dashboard",
};

export const AREA_ALLOWED_ROLES: Record<RoleArea, readonly EmployeeRole[]> = {
  superadmin: SUPERADMIN_ROLES,
  admin: ADMIN_ROLES,
  employee: ALL_EMS_ROLES,
  common: ALL_EMS_ROLES,
};

export const PUBLIC_AUTH_ROUTES = [
  "/login",
  "/verify-otp",
  "/forgot-password",
] as const;
