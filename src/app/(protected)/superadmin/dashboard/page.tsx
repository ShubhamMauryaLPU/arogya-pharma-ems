import { StatsCard } from "@/components/charts/stats-card";
import { Card } from "@/components/ui/card";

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
          Organization-wide metrics will appear here when data is available.
        </p>
      </Card>
    </div>
  );
}
