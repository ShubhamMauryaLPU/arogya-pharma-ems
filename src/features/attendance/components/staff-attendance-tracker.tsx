"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  useAttendanceSummary,
  useStaffAttendanceLogs,
} from "@/features/attendance/queries/use-attendance";
import type { StaffAttendanceEntry } from "@/features/attendance/types";
import { formatOfficeHoursSummary } from "@/features/attendance/utils/schedule";

type StaffFilter = "all" | "checked_in" | "late" | "checked_out" | "absent";

function formatTime(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function statusMeta(entry: StaffAttendanceEntry): {
  label: string;
  tone: "success" | "warning" | "danger" | "neutral";
} {
  if (entry.status === "on_leave") return { label: "On leave", tone: "neutral" };
  if (entry.isCheckedIn && entry.isLate) return { label: "Checked in (Late)", tone: "warning" };
  if (entry.isCheckedIn) return { label: "Checked in", tone: "success" };
  if (entry.checkOut || entry.checkIn) {
    return entry.isLate
      ? { label: "Checked out (Late)", tone: "warning" }
      : { label: "Checked out", tone: "neutral" };
  }
  return { label: "Not checked in", tone: "danger" };
}

export function StaffAttendanceTracker() {
  const summaryQuery = useAttendanceSummary();
  const staffQuery = useStaffAttendanceLogs();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<StaffFilter>("all");

  const staff = useMemo(() => staffQuery.data?.staff ?? [], [staffQuery.data]);
  const officeHours = staffQuery.data?.officeHours ?? null;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return staff.filter((entry) => {
      if (filter === "checked_in" && !entry.isCheckedIn) return false;
      if (filter === "late" && !entry.isLate) return false;
      if (filter === "checked_out" && (entry.isCheckedIn || !entry.checkIn)) return false;
      if (filter === "absent" && (entry.isCheckedIn || entry.checkIn || entry.status === "on_leave")) {
        return false;
      }
      if (!q) return true;
      return (
        entry.name.toLowerCase().includes(q) ||
        (entry.username ?? "").toLowerCase().includes(q) ||
        (entry.department ?? "").toLowerCase().includes(q) ||
        (entry.role?.label ?? "").toLowerCase().includes(q)
      );
    });
  }, [staff, search, filter]);

  const summary = summaryQuery.data;
  const stats = [
    { label: "Total Staff", value: summary?.total ?? staff.length },
    { label: "Checked In", value: summary?.checkedIn ?? staff.filter((s) => s.isCheckedIn).length },
    { label: "Late Check-ins", value: summary?.late ?? staff.filter((s) => s.isLate).length },
    { label: "On Leave", value: summary?.onLeave ?? staff.filter((s) => s.status === "on_leave").length },
  ];

  const scheduleSummary = formatOfficeHoursSummary(officeHours);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950"
          >
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {stat.label}
            </p>
            <p className="mt-1.5 text-2xl font-bold">{stat.value}</p>
          </div>
        ))}
      </div>

      <Card
        title="Staff Live Attendance & Punch Logs"
        description={
          scheduleSummary
            ? `Today's roster · Office schedule ${scheduleSummary}`
            : "Live check-in status, shift hours, and GPS punch locations across staff."
        }
        action={
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              void summaryQuery.refetch();
              void staffQuery.refetch();
            }}
            disabled={staffQuery.isFetching}
          >
            {staffQuery.isFetching ? "Refreshing…" : "Refresh"}
          </Button>
        }
      >
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["all", "All staff"],
                  ["checked_in", "Checked in"],
                  ["late", "Late"],
                  ["checked_out", "Checked out"],
                  ["absent", "Absent"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                    filter === key
                      ? "border-emerald-700 bg-emerald-700 text-white dark:border-emerald-500 dark:bg-emerald-600"
                      : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, ID, role, dept…"
              aria-label="Search staff attendance"
              className="w-full rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-emerald-600 sm:w-64 dark:border-zinc-800 dark:bg-zinc-950"
            />
          </div>

          {staffQuery.isLoading ? (
            <p className="text-sm text-zinc-500">Loading staff punch logs…</p>
          ) : staffQuery.isError ? (
            <p className="text-sm text-red-600 dark:text-red-400">
              {staffQuery.error instanceof Error
                ? staffQuery.error.message
                : "Unable to load staff attendance logs."}
            </p>
          ) : filtered.length === 0 ? (
            <p className="text-sm text-zinc-500">
              No staff members match the selected filter.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 text-xs uppercase tracking-wide text-zinc-500 dark:border-zinc-800">
                    <th className="py-2.5 pr-4">Staff Member</th>
                    <th className="py-2.5 pr-4">Role / Dept</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 pr-4">Check In</th>
                    <th className="py-2.5 pr-4">Check Out</th>
                    <th className="py-2.5 pr-4">Hours</th>
                    <th className="py-2.5">Last Punch Location</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {filtered.map((entry) => {
                    const meta = statusMeta(entry);
                    const geo = entry.lastPunch?.geo;
                    return (
                      <tr key={entry.employeeId}>
                        <td className="py-3 pr-4">
                          <p className="font-medium text-zinc-900 dark:text-zinc-100">
                            {entry.name}
                          </p>
                          <p className="font-mono text-xs text-zinc-500">
                            {entry.username ?? entry.email}
                          </p>
                        </td>
                        <td className="py-3 pr-4 text-xs text-zinc-600 dark:text-zinc-400">
                          <p>{entry.role?.label ?? "Employee"}</p>
                          {entry.department && <p>{entry.department}</p>}
                        </td>
                        <td className="py-3 pr-4">
                          <Badge tone={meta.tone}>{meta.label}</Badge>
                        </td>
                        <td className="py-3 pr-4 font-mono text-xs">
                          {formatTime(entry.checkIn)}
                        </td>
                        <td className="py-3 pr-4 font-mono text-xs">
                          {formatTime(entry.checkOut)}
                        </td>
                        <td className="py-3 pr-4 font-mono text-xs">
                          {entry.totalHours !== null
                            ? `${entry.totalHours.toFixed(2)}h`
                            : "—"}
                        </td>
                        <td className="py-3 text-xs">
                          {entry.lastPunch ? (
                            <div className="space-y-0.5">
                              <p className="text-zinc-700 dark:text-zinc-300">
                                {entry.lastPunch.location ?? "Verified punch"} ·{" "}
                                {formatTime(entry.lastPunch.time)}
                              </p>
                              {geo ? (
                                <a
                                  href={`https://www.openstreetmap.org/?mlat=${geo.lat}&mlon=${geo.lng}#map=17/${geo.lat}/${geo.lng}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-mono text-emerald-700 underline underline-offset-2 dark:text-emerald-400"
                                >
                                  {geo.lat.toFixed(5)}, {geo.lng.toFixed(5)} ↗
                                </a>
                              ) : (
                                <span className="text-zinc-400">No GPS</span>
                              )}
                            </div>
                          ) : (
                            <span className="text-zinc-400">No punches today</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
