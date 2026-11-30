import { StatsCard } from "@/app/_components/charts/stats-card";
import { Card } from "@/app/_components/ui/card";

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-sm text-zinc-500">
          Dedicated portal for Admin (AD) workforce operations: employees, departments, and attendance.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard label="Total Employees" value="—" hint="GET /api/v1/emp" />
        <StatsCard label="Active Staff" value="—" hint="status: active" />
        <StatsCard label="Departments" value="—" hint="Department model" />
        <StatsCard label="Pending Attendance" value="—" hint="ATTENDANCE_APPROVAL" />
      </div>
      <Card title="Workforce Operations">
        <p className="text-sm text-zinc-500">
          Recent onboarding, department assignments, and attendance approvals appear here.
        </p>
      </Card>
    </div>
  );
}
