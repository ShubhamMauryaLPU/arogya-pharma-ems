import { StatsCard } from "@/app/_components/charts/stats-card";
import { Card } from "@/app/_components/ui/card";

export default function EmployeeDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Employee Workspace</h1>
        <p className="text-sm text-zinc-500">
          Dedicated portal for Pharmacists, Doctors, Delivery Partners, and Staff.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatsCard label="Today's Punch" value="Not Checked In" hint="PUNCH_TYPE" />
        <StatsCard label="Employment Type" value="—" hint="full_time / part_time / contract_temp" />
        <StatsCard label="Work Location" value="—" hint="Assigned medical house" />
      </div>
      <Card title="My Daily Overview">
        <p className="text-sm text-zinc-500">
          Shift summary, attendance status, and announcements go here.
        </p>
      </Card>
    </div>
  );
}
