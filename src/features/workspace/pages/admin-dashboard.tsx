import { StatsCard } from "@/components/charts/stats-card";
import { AttendancePunchCard } from "@/features/attendance/components/attendance-punch-card";
import { AttendanceCard } from "@/features/dashboard/components/attendance-card";
import { AttentionCard } from "@/features/dashboard/components/attention-card";
import { DashboardGreeting } from "@/features/dashboard/components/dashboard-greeting";
import { DeliveryPulseCard } from "@/features/dashboard/components/delivery-pulse-card";
import { EmployeeRosterCard } from "@/features/dashboard/components/employee-roster-card";
import { ZoneCoverageCard } from "@/features/dashboard/components/zone-coverage-card";
import { DASHBOARD_STATS } from "@/features/dashboard/data";

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <DashboardGreeting />

      <AttendancePunchCard />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {DASHBOARD_STATS.map((stat) => (
          <StatsCard key={stat.label} {...stat} />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <DeliveryPulseCard />
        </div>
        <div className="min-w-0">
          <AttendanceCard />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <EmployeeRosterCard />
        </div>
        <div className="min-w-0 space-y-6">
          <ZoneCoverageCard />
          <AttentionCard />
        </div>
      </div>
    </div>
  );
}
