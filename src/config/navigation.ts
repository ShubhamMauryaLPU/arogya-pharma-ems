import type { RoleArea } from "@/features/auth/types";

export interface NavItem {
  label: string;
  href: string;
  area: RoleArea;
  description?: string;
}

export const SUPERADMIN_NAV_ITEMS: readonly NavItem[] = [
  { label: "Super Admin Overview", href: "/superadmin/dashboard", area: "superadmin" },
  { label: "Company & Licenses", href: "/superadmin/company", area: "superadmin" },
  { label: "Admins Management", href: "/superadmin/admins", area: "superadmin" },
  { label: "Roles & Permissions", href: "/superadmin/roles", area: "superadmin" },
  { label: "Navigation Menus", href: "/superadmin/menus", area: "superadmin" },
];

export const ADMIN_NAV_ITEMS: readonly NavItem[] = [
  { label: "Admin Dashboard", href: "/admin/dashboard", area: "admin" },
  { label: "Employees", href: "/admin/employees", area: "admin" },
  { label: "Departments", href: "/admin/departments", area: "admin" },
  { label: "Attendance Logs", href: "/admin/attendance", area: "admin" },
];

export const EMPLOYEE_NAV_ITEMS: readonly NavItem[] = [
  { label: "My Workspace", href: "/employee/dashboard", area: "employee" },
  { label: "My Attendance", href: "/employee/attendance", area: "employee" },
  { label: "Team & Reporting", href: "/employee/team", area: "employee" },
];

export const COMMON_NAV_ITEMS: readonly NavItem[] = [
  { label: "Profile", href: "/profile", area: "common" },
  { label: "Security", href: "/security", area: "common" },
];

