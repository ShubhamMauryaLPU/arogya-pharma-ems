import type { ReactNode } from "react";

const paths: Record<string, ReactNode> = {
  LayoutDashboard: <path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" />,
  Package: <><path d="m12 3 9 5v9l-9 5-9-5V8zM3 8l9 5 9-5M12 13v9M7.5 5.5l9 5" /></>,
  ShoppingBag: <><path d="M5 7h14l2 14H3zM8 7V6a4 4 0 0 1 8 0v1" /></>,
  Users: <><circle cx="9" cy="8" r="3" /><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6M21 21v-3a6 6 0 0 0-3-5" /></>,
  ShieldCheck: <><path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6zM8 12l3 3 5-6" /></>,
  Truck: <><path d="M3 6h11v12H8M3 6v12h1M14 10h4l3 4v4h-2M14 18h1" /><circle cx="6" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></>,
  ChartColumn: <path d="M3 3v18h18M8 17v-5M13 17V7M18 17V4" />,
  Settings: <><path d="m9 3-1 3-3 1 1 4-2 2 2 4 3-1 2 3h4l1-3 3-1-1-4 2-2-2-4-3 1-2-3z" /><circle cx="12" cy="11" r="3" /></>,
  LifeBuoy: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4" /><path d="m6 6 3 3M15 15l3 3M6 18l3-3M15 9l3-3" /></>,
  UserRound: <><circle cx="12" cy="7" r="4" /><path d="M4 21v-2a8 8 0 0 1 16 0v2" /></>,
  Pill: <path d="m9 15 6-6M5 19a5.7 5.7 0 0 1 0-8l6-6a5.7 5.7 0 0 1 8 8l-6 6a5.7 5.7 0 0 1-8 0Z" />,
  Warehouse: <><path d="m3 8 9-5 9 5v13H3zM7 21V11h10v10M7 15h10M7 18h10" /></>,
  History: <><path d="M3 11a9 9 0 1 1 2 7M3 4v7h7M12 7v5l3 2" /></>,
  CalendarDays: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 11h18M8 15h2M14 15h2" /></>,
  Stethoscope: <><path d="M3 3v5a5 5 0 0 0 10 0V3M2 3h3M11 3h3M8 13v3a5 5 0 0 0 10 0v-2" /><circle cx="18" cy="11" r="3" /></>,
  ClipboardList: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 3h6v4H9zM9 11h6M9 15h6" /></>,
};

export function MenuIcon({ name }: { name?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
      {name && Object.hasOwn(paths, name) ? paths[name] : <path d="M3 7h7l2-3h9v17H3z" />}
    </svg>
  );
}
