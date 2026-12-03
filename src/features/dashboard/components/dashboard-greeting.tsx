"use client";

import { WorkspaceLink } from "@/components/auth/workspace-link";
import { PageHeader } from "@/components/layout/page-header";
import { buttonStyles } from "@/components/ui/button";
import { useAuth } from "@/context/auth-context";
import { useNow } from "@/hooks/use-now";
import { MenuIcon } from "@/features/menus/components/menu-icon";
import { DASHBOARD_REGION } from "../data";

function greetingFor(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function DashboardGreeting() {
  const { user, canAccess } = useAuth();
  const now = useNow();
  const firstName = user?.name?.split(" ")[0];
  const greeting = now ? greetingFor(now.getHours()) : "Welcome back";

  return (
    <PageHeader
      eyebrow={now ? `${dateFormat.format(now)}  ·  ${DASHBOARD_REGION}` : DASHBOARD_REGION}
      title={firstName ? `${greeting}, ${firstName}` : greeting}
      description="Here's your workforce and delivery operations at a glance."
      action={canAccess("admin") ? (
        <WorkspaceLink href="/employees/add" className={buttonStyles({ variant: "accent", size: "sm", className: "min-h-10 gap-2 rounded-lg" })}>
          <MenuIcon name="UserPlus" size={16} />
          Add employee
        </WorkspaceLink>
      ) : undefined}
    />
  );
}
