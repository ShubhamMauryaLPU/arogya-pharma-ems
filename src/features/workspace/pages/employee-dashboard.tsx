import { StatsCard } from "@/components/charts/stats-card";
import { AttendancePunchCard } from "@/features/attendance/components/attendance-punch-card";
import { DashboardGreeting } from "@/features/dashboard/components/dashboard-greeting";

export default function EmployeeDashboardPage() {
  return (
    <div className="space-y-6">
      <DashboardGreeting />
      <AttendancePunchCard showHistory />
      <div className="grid gap-4 sm:grid-cols-2">
        <StatsCard label="Employment Type" value="—" hint="full_time / part_time / contract_temp" />
        <StatsCard label="Work Location" value="—" hint="Assigned medical house" />
      </div>
    </div>
  );
}
