"use client";

import { Card } from "@/components/ui/card";
import { ProgressRing } from "@/components/ui/progress-ring";
import { useAttendanceSummary } from "@/features/attendance/queries/use-attendance";

function getSummaryHeadline(checkedIn: number, total: number): string {
  if (total === 0) return "No active employees";
  if (checkedIn >= total) return "Everyone is checked in";
  if (checkedIn >= Math.ceil(total / 2)) return "Most of the team is in";
  if (checkedIn > 0) return "Team check-ins in progress";
  return "Waiting for shift check-ins";
}

export function AttendanceCard() {
  const { data, isLoading, isError, error } = useAttendanceSummary();

  const total = data?.total ?? 0;
  const checkedIn = data?.checkedIn ?? 0;
  const late = data?.late ?? 0;
  const onLeave = data?.onLeave ?? 0;
  const pending = Math.max(0, total - checkedIn - onLeave);

  const rows = [
    { label: "Checked in", value: checkedIn },
    { label: "Late check-ins", value: late },
    { label: "On approved leave", value: onLeave },
  ];

  return (
    <Card title="Attendance check-ins" description="Team start-of-shift status">
      {isLoading ? (
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="size-[60px] animate-pulse rounded-full bg-zinc-100 dark:bg-zinc-900" />
            <div className="space-y-2">
              <div className="h-4 w-36 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-3 w-44 animate-pulse rounded bg-zinc-100 dark:bg-zinc-900" />
            </div>
          </div>
          <div className="space-y-3 pt-1">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="h-4 animate-pulse rounded bg-zinc-100 dark:bg-zinc-900" />
            ))}
          </div>
        </div>
      ) : isError ? (
        <p className="text-sm text-red-600 dark:text-red-400">
          {error instanceof Error ? error.message : "Unable to load attendance summary."}
        </p>
      ) : (
        <>
          <div className="flex items-center gap-4">
            <ProgressRing
              value={checkedIn}
              max={Math.max(1, total)}
              label="Employees checked in"
              size={60}
            >
              {checkedIn}/{total}
            </ProgressRing>
            <div>
              <p className="text-sm font-semibold">{getSummaryHeadline(checkedIn, total)}</p>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                {pending} {pending === 1 ? "employee hasn't" : "employees haven't"} checked in yet
              </p>
            </div>
          </div>
          <dl className="mt-5 space-y-3 text-sm">
            {rows.map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-3">
                <dt className="text-zinc-500 dark:text-zinc-400">{row.label}</dt>
                <dd className="font-semibold">
                  {row.value} {row.value === 1 ? "employee" : "employees"}
                </dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </Card>
  );
}
