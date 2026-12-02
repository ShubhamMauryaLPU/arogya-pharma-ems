/**
 * Sample data for the admin dashboard.
 * The backend has no workforce/delivery summary endpoints yet; replace these
 * constants with service calls (see `features/employees/services`) when available.
 */

export const DASHBOARD_REGION = "Delhi NCR";

export const DASHBOARD_STATS = [
  { label: "Total employees", value: 42, trend: "+5", hint: "joined this month", icon: "Users" },
  { label: "On delivery", value: 18, hint: "Across 6 active zones", icon: "Bike" },
  { label: "Available now", value: 12, hint: "Ready for new assignments", icon: "UserCheck" },
  { label: "Attendance today", value: "96.4%", hint: "3 check-ins need review", icon: "ChartColumn" },
] as const;

export const DELIVERY_PULSE = {
  completed: 286,
  scheduled: 340,
  change: "+8.2% vs yesterday",
  metrics: [
    { label: "On-time rate", value: "97.8%" },
    { label: "Avg. delivery", value: "24 min" },
    { label: "Open orders", value: "54" },
  ],
} as const;

export const ATTENDANCE = {
  checkedIn: 36,
  total: 42,
  late: 3,
  onLeave: 3,
} as const;

export type RosterStatus = "on_route" | "available" | "on_break";

export interface RosterEntry {
  _id: string;
  name: string;
  role: string;
  status: RosterStatus;
  zone: string;
  deliveries: number;
  shift: string;
}

export const ROSTER: RosterEntry[] = [
  { _id: "1", name: "Aarav Mehta", role: "Delivery Partner", status: "on_route", zone: "South Delhi", deliveries: 18, shift: "09:00–18:00" },
  { _id: "2", name: "Priya Nair", role: "Pharmacist", status: "available", zone: "Central Delhi", deliveries: 12, shift: "08:00–17:00" },
  { _id: "3", name: "Kabir Singh", role: "Delivery Partner", status: "on_route", zone: "Dwarka", deliveries: 21, shift: "10:00–19:00" },
  { _id: "4", name: "Rhea Kapoor", role: "Fleet Lead", status: "available", zone: "Gurugram", deliveries: 8, shift: "09:00–18:00" },
  { _id: "5", name: "Dev Patel", role: "Delivery Partner", status: "on_break", zone: "Noida", deliveries: 14, shift: "11:00–20:00" },
];

export const ROSTER_TAB_COUNTS = { all: 42, on_delivery: 18, available: 12 } as const;

export const ZONE_COVERAGE = [
  { name: "South Delhi", active: 8, total: 10 },
  { name: "Gurugram", active: 5, total: 6 },
  { name: "Noida", active: 3, total: 5 },
  { name: "Dwarka", active: 2, total: 4 },
] as const;

export const ATTENTION_ITEMS = [
  { title: "3 late check-ins", description: "Review attendance for the morning shift", href: "/admin/attendance" },
  { title: "2 unassigned delivery zones", description: "Balance coverage before the lunch rush", href: "/admin/employees" },
] as const;
