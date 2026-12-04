"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { useTodayAttendance } from "@/features/attendance/queries/use-attendance";
import {
  calculatePresentMs,
  formatDurationHm,
  formatDurationHms,
  formatOfficeHoursSummary,
  getWorkingHoursTarget,
} from "@/features/attendance/utils/schedule";
import { useCompany } from "@/features/company/queries/use-company";
import { PUNCH_TYPE } from "@/features/employees/types";

const AttendancePunchModal = dynamic(
  () =>
    import("@/features/attendance/components/attendance-punch-modal").then(
      (mod) => mod.AttendancePunchModal,
    ),
  { ssr: false },
);

const AttendanceHistoryModal = dynamic(
  () =>
    import("@/features/attendance/components/attendance-history-modal").then(
      (mod) => mod.AttendanceHistoryModal,
    ),
  { ssr: false },
);

function formatTime(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function AttendancePunchCard({ showHistory = false }: { showHistory?: boolean }) {
  const { data, isLoading, isError, error } = useTodayAttendance();
  const { data: company } = useCompany();
  const [modalOpen, setModalOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [lastMarkedMessage, setLastMarkedMessage] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const attendance = data?.attendance ?? null;
  const officeHours = data?.officeHours ?? company?.officeHours ?? null;

  const activeSession = attendance?.sessions?.find((s) => s.logoutTime === null) ?? null;
  const isCheckedIn = Boolean(activeSession);
  const nextPunchType = isCheckedIn ? PUNCH_TYPE.CHECK_OUT : PUNCH_TYPE.CHECK_IN;

  useEffect(() => {
    if (!isCheckedIn) return;
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isCheckedIn]);

  const presentMs = attendance?.sessions?.length
    ? calculatePresentMs(attendance.sessions, nowMs)
    : (attendance?.totalHours ?? 0) * 3_600_000;
  const presentHours = presentMs / 3_600_000;
  const targetWorkingHours = getWorkingHoursTarget(officeHours);
  const scheduleSummary = formatOfficeHoursSummary(officeHours);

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
    <>
      <Card
        title="Daily Attendance"
        description={
          scheduleSummary
            ? `Company Schedule: ${scheduleSummary}`
            : "Verify your photo and 1 km company location to punch in or punch out."
        }
        action={<Badge tone={statusTone}>{statusLabel}</Badge>}
      >
        <div className="space-y-4">
          {lastMarkedMessage && (
            <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
              {lastMarkedMessage}
            </div>
          )}

          {isError && (
            <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
              {error instanceof Error ? error.message : "Unable to load today's attendance."}
            </div>
          )}

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {isLoading ? (
              <div className="grid w-full grid-cols-2 gap-3 sm:w-auto sm:grid-cols-4 sm:gap-5">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="space-y-1.5">
                    <div className="h-3 w-16 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                    <div className="h-5 w-14 animate-pulse rounded bg-zinc-100 dark:bg-zinc-900" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid w-full grid-cols-2 gap-3 text-sm sm:w-auto sm:grid-cols-4 sm:gap-6">
                <div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Check In</p>
                  <p className="mt-0.5 font-semibold">{formatTime(attendance?.checkIn)}</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Check Out</p>
                  <p className="mt-0.5 font-semibold">{formatTime(attendance?.checkOut)}</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Present Hrs{isCheckedIn ? " (Live)" : ""}
                  </p>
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
            )}

            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
              <Button
                type="button"
                variant="secondary"
                className="w-full shrink-0 sm:w-auto"
                onClick={() => setHistoryOpen(true)}
                disabled={isLoading}
              >
                View History
              </Button>
              <Button
                type="button"
                variant={isCheckedIn ? "danger" : "accent"}
                className="w-full shrink-0 sm:w-auto"
                onClick={() => {
                  setLastMarkedMessage(null);
                  setModalOpen(true);
                }}
                disabled={isLoading}
              >
                {isCheckedIn ? "Punch Out" : "Punch In"}
              </Button>
            </div>
          </div>

          {!isLoading && targetWorkingHours !== null && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                <span>
                  Worked {formatDurationHm(presentMs)} of{" "}
                  {formatDurationHm(targetWorkingHours * 3_600_000)}
                </span>
                <span>
                  {Math.min(100, Math.round((presentHours / targetWorkingHours) * 100))}%
                </span>
              </div>
              <ProgressBar
                value={Math.min(presentHours, targetWorkingHours)}
                max={targetWorkingHours}
                label="Daily working hours progress"
              />
            </div>
          )}

          {showHistory && (
            <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Today&apos;s Punches
              </h3>
              {!attendance?.punches?.length ? (
                <p className="text-xs text-zinc-500">No punches recorded today.</p>
              ) : (
                <ul className="divide-y divide-zinc-100 text-sm dark:divide-zinc-800">
                  {attendance.punches.map((punch, idx) => (
                    <li
                      key={`${punch.type}-${punch.time}-${idx}`}
                      className="flex items-center justify-between gap-3 py-2"
                    >
                      <div className="flex items-center gap-2">
                        <Badge
                          tone={punch.type === PUNCH_TYPE.CHECK_IN ? "success" : "neutral"}
                        >
                          {punch.type === PUNCH_TYPE.CHECK_IN ? "Punch In" : "Punch Out"}
                        </Badge>
                      </div>
                      <span className="font-mono text-xs">{formatTime(punch.time)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </Card>

      {modalOpen && (
        <AttendancePunchModal
          punchType={nextPunchType}
          companyCoordinates={company?.registeredAddress?.coordinates ?? null}
          onClose={() => setModalOpen(false)}
          onSuccess={(distanceMetres) => {
            setLastMarkedMessage(
              `${nextPunchType === PUNCH_TYPE.CHECK_IN ? "Punched in" : "Punched out"} successfully (${distanceMetres} m away).`,
            );
          }}
        />
      )}

      {historyOpen && (
        <AttendanceHistoryModal
          attendance={attendance}
          officeHours={officeHours}
          presentMs={presentMs}
          onClose={() => setHistoryOpen(false)}
        />
      )}
    </>
  );
}
