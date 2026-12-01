import type { RoleArea } from "@/features/auth/types";

export interface NavItem {
  label: string;
  href: string;
  area: RoleArea;
  description?: string;
}

export const EMPLOYEE_NAV_ITEMS: readonly NavItem[] = [
  { label: "My Workspace", href: "/employee/dashboard", area: "employee" },
  { label: "My Attendance", href: "/employee/attendance", area: "employee" },
  { label: "Team & Reporting", href: "/employee/team", area: "employee" },
];

export const COMMON_NAV_ITEMS: readonly NavItem[] = [
  { label: "Profile", href: "/profile", area: "common" },
  { label: "Security", href: "/security", area: "common" },
];

