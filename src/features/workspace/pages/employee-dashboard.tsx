import Link from "next/link";
import { StatsCard } from "@/components/charts/stats-card";
import { Card } from "@/components/ui/card";
import { AttendancePunchCard } from "@/features/attendance/components/attendance-punch-card";
import { DashboardGreeting } from "@/features/dashboard/components/dashboard-greeting";

export default function EmployeeDashboardPage() {
  return (
    <div className="space-y-6">
      <DashboardGreeting />
      <AttendancePunchCard showHistory />
      <Card
        title="Delivery & Driver Tracking"
        description="View active delivery assignments, share live GPS coordinates, and update handoff status."
        action={
          <Link
            href="/employee/deliveries"
            className="text-sm font-medium text-emerald-700 underline underline-offset-4 dark:text-emerald-400"
          >
            Open tracker →
          </Link>
        }
      >
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Available for staff and delivery partners.
        </p>
      </Card>
      <div className="grid gap-4 sm:grid-cols-2">
        <StatsCard label="Employment Type" value="—" hint="full_time / part_time / contract_temp" />
        <StatsCard label="Work Location" value="—" hint="Assigned medical house" />
      </div>
    </div>
  );
}
