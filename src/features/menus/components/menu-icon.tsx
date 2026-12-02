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
  Menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  UserPlus: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 21v-2a6.5 6.5 0 0 1 13 0v2M19 8v6M16 11h6" /></>,
  UserCheck: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 21v-2a6.5 6.5 0 0 1 11-4.5M16 17l2 2 4-4" /></>,
  Bike: <><circle cx="6" cy="17" r="3.5" /><circle cx="18" cy="17" r="3.5" /><path d="m6 17 3-7h6l3 7M9 10 7.5 7H5M14 10l-2 7" /></>,
  MapPin: <><path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  TriangleAlert: <path d="M10.3 4 2.6 17.5a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01" />,
  ChevronRight: <path d="m9 6 6 6-6 6" />,
  Download: <path d="M12 3v12M7 10l5 5 5-5M4 21h16" />,
  ChevronDown: <path d="m6 9 6 6 6-6" />,
  Check: <path d="m5 12 5 5L20 7" />,
  LogOut: <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />,
  Moon: <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />,
  Sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" /></>,
  Palette: <><circle cx="13.5" cy="6.5" r=".6" /><circle cx="17.5" cy="10.5" r=".6" /><circle cx="8.5" cy="7.5" r=".6" /><circle cx="6.5" cy="12.5" r=".6" /><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.7 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1a1.6 1.6 0 0 1 1.7-1.7H16c3 0 5.5-2.5 5.5-5.5C21.5 6 17.5 2 12 2z" /></>,
};

/** Loose names the backend may send (lowercase, kebab-case, synonyms) mapped to icon keys. */
const aliases: Record<string, string> = {
  user: "UserRound",
  profile: "UserRound",
  shield: "ShieldCheck",
  security: "ShieldCheck",
  signout: "LogOut",
};

const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");
const lookup = new Map<string, string>([
  ...Object.entries(aliases),
  ...Object.keys(paths).map((key): [string, string] => [normalize(key), key]),
]);

export function MenuIcon({ name, size = 18 }: { name?: string; size?: number }) {
  const key = name ? lookup.get(normalize(name)) : undefined;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
      {key ? paths[key] : <path d="M3 7h7l2-3h9v17H3z" />}
    </svg>
  );
}
