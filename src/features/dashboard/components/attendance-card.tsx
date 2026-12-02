import { Card } from "@/components/ui/card";
import { ProgressRing } from "@/components/ui/progress-ring";
import { ATTENDANCE } from "../data";

export function AttendanceCard() {
  const { checkedIn, total, late, onLeave } = ATTENDANCE;
  const rows = [
    { label: "Checked in", value: checkedIn },
    { label: "Late check-ins", value: late },
    { label: "On approved leave", value: onLeave },
  ];

  return (
    <Card title="Attendance check-ins" description="Team start-of-shift status">
      <div className="flex items-center gap-4">
        <ProgressRing value={checkedIn} max={total} label="Employees checked in" size={60}>
          {checkedIn}/{total}
        </ProgressRing>
        <div>
          <p className="text-sm font-semibold">Most of the team is in</p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            {total - checkedIn} employees haven&apos;t checked in yet
          </p>
        </div>
      </div>
      <dl className="mt-5 space-y-3 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-3">
            <dt className="text-zinc-500 dark:text-zinc-400">{row.label}</dt>
            <dd className="font-semibold">{row.value} employees</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
