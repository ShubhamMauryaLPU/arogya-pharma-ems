import { StatsCard } from "@/app/_components/charts/stats-card";
import { Card } from "@/app/_components/ui/card";

export default function SuperAdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Super Admin Dashboard</h1>
        <p className="text-sm text-zinc-500">
          Dedicated portal for Super Admin (SA) governance: company profile, admins, roles, and menus.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard label="Company" value="Arogya Pharma" hint="Company model" />
        <StatsCard label="Roles" value="—" hint="Role & Action permissions" />
        <StatsCard label="Admin Accounts" value="—" hint="AD & SA accounts" />
        <StatsCard label="Private Menus" value="—" hint="Employee sidebar/topbar" />
      </div>
      <Card
        title="Super Admin Governance"
        description="Manage company legal details, assign role permissions, and configure employee menus."
      >
        <p className="text-sm text-zinc-500">
          Connect backend services in app/_services/ to hydrate organization-wide metrics.
        </p>
      </Card>
    </div>
  );
}
