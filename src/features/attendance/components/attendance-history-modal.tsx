"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AttendanceRecord } from "@/features/attendance/types";
import {
  formatDurationHm,
  formatDurationHms,
  formatOfficeHoursSummary,
  getWorkingHoursTarget,
} from "@/features/attendance/utils/schedule";
import type { CompanyOfficeHours } from "@/features/company/types";
import { PUNCH_TYPE } from "@/features/employees/types";
import { useScrollLock } from "@/hooks/use-scroll-lock";

interface AttendanceHistoryModalProps {
  attendance: AttendanceRecord | null;
  officeHours: CompanyOfficeHours | null;
  presentMs: number;
  onClose: () => void;
}

function formatDateHeading(value?: string | null): string {
  if (!value) return "Today";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Today";
  return date.toLocaleDateString([], {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatExactTime(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function AttendanceHistoryModal({
  attendance,
  officeHours,
  presentMs,
  onClose,
}: AttendanceHistoryModalProps) {
  useScrollLock(true);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const sessions = attendance?.sessions ?? [];
  const punches = attendance?.punches ?? [];
  const isCheckedIn = sessions.some((session) => session.logoutTime === null);
  const scheduleSummary = formatOfficeHoursSummary(officeHours);
  const targetWorkingHours = getWorkingHoursTarget(officeHours);

  const statusLabel = isCheckedIn
    ? "Checked In"
    : attendance?.checkIn
      ? "Checked Out"
      : "Not Checked In";

  const statusTone = isCheckedIn
    ? "success"
    : attendance?.checkIn
      ? "neutral"
      : "warning";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-2 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="attendance-history-modal-title"
    >
      <div className="max-h-[95dvh] w-full max-w-2xl overflow-y-auto rounded-xl border border-zinc-200 bg-white p-4 shadow-xl sm:p-6 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="attendance-history-modal-title" className="text-lg font-semibold">
                Attendance History
              </h2>
              <Badge tone={statusTone}>{statusLabel}</Badge>
            </div>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              {formatDateHeading(attendance?.date)}
              {scheduleSummary ? ` · Schedule: ${scheduleSummary}` : ""}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            title="Close"
            onClick={onClose}
            className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* Summary Totals */}
          <div className="grid grid-cols-2 gap-3 rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-sm sm:grid-cols-4 dark:border-zinc-800 dark:bg-zinc-900">
            <div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">First Check In</p>
              <p className="mt-0.5 font-semibold">{formatExactTime(attendance?.checkIn)}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Last Check Out</p>
              <p className="mt-0.5 font-semibold">{formatExactTime(attendance?.checkOut)}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Present Hrs</p>
              <p className="mt-0.5 font-mono font-semibold text-emerald-700 dark:text-emerald-300">
                {formatDurationHms(presentMs)}
              </p>
            </div>
            <div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Total Hrs</p>
              <p className="mt-0.5 font-semibold">
                {targetWorkingHours !== null
                  ? formatDurationHm(targetWorkingHours * 3_600_000)
                  : formatDurationHm(presentMs)}
              </p>
            </div>
          </div>

          {/* Sessions Breakdown */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Work Sessions ({sessions.length})
              </h3>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                Total Punches: {punches.length}
              </span>
            </div>

            {!sessions.length ? (
              <p className="rounded-lg border border-dashed border-zinc-200 p-4 text-center text-xs text-zinc-500 dark:border-zinc-800">
                No work sessions recorded today.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-zinc-50 dark:bg-zinc-900">
                    <tr>
                      <th className="whitespace-nowrap px-3 py-2 font-medium">#</th>
                      <th className="whitespace-nowrap px-3 py-2 font-medium">Punch In</th>
                      <th className="whitespace-nowrap px-3 py-2 font-medium">Punch Out</th>
                      <th className="whitespace-nowrap px-3 py-2 font-medium">Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sessions.map((session, index) => {
                      const startMs = new Date(session.loginTime).getTime();
                      const endMs = session.logoutTime
                        ? new Date(session.logoutTime).getTime()
                        : null;
                      const sessionDuration =
                        endMs !== null && !Number.isNaN(startMs) && endMs >= startMs
                          ? formatDurationHm(endMs - startMs)
                          : "Active";

                      return (
                        <tr
                          key={`${session.loginTime}-${index}`}
                          className="border-t border-zinc-200 dark:border-zinc-800"
                        >
                          <td className="whitespace-nowrap px-3 py-2 text-zinc-500">
                            {index + 1}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2 font-mono">
                            {formatExactTime(session.loginTime)}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2 font-mono">
                            {session.logoutTime ? (
                              formatExactTime(session.logoutTime)
                            ) : (
                              <Badge tone="success">Active</Badge>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2 font-medium">
                            {sessionDuration}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Detailed Punch Log */}
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Detailed Punch Log ({punches.length})
            </h3>
            {!punches.length ? (
              <p className="rounded-lg border border-dashed border-zinc-200 p-4 text-center text-xs text-zinc-500 dark:border-zinc-800">
                No punches recorded today.
              </p>
            ) : (
              <ul className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
                {punches.map((punch, index) => (
                  <li
                    key={`${punch.type}-${punch.time}-${index}`}
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-xs sm:text-sm"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs text-zinc-400">#{index + 1}</span>
                      <Badge
                        tone={punch.type === PUNCH_TYPE.CHECK_IN ? "success" : "neutral"}
                      >
                        {punch.type === PUNCH_TYPE.CHECK_IN ? "Punch In" : "Punch Out"}
                      </Badge>
                    </div>
                    <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300">
                      {formatExactTime(punch.time)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex justify-end border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <Button type="button" variant="secondary" className="w-full sm:w-auto" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
