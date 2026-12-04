import type { AttendanceSession } from "@/features/attendance/types";
import type { CompanyOfficeTimes } from "@/features/company/types";

type ScheduleHours = CompanyOfficeTimes & { totalWorkingHours?: number };

function parseMinutes(hhmm: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (!Number.isInteger(hours) || !Number.isInteger(minutes)) return null;
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return hours * 60 + minutes;
}

export function formatTime24To12(hhmm: string): string {
  const totalMinutes = parseMinutes(hhmm);
  if (totalMinutes === null) return hhmm;
  const hours24 = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const period = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 || 12;
  return `${hours12}:${String(minutes).padStart(2, "0")} ${period}`;
}

export function getWorkingHoursTarget(
  officeHours?: ScheduleHours | null,
): number | null {
  if (!officeHours) return null;
  if (
    typeof officeHours.totalWorkingHours === "number" &&
    Number.isFinite(officeHours.totalWorkingHours) &&
    officeHours.totalWorkingHours > 0
  ) {
    return officeHours.totalWorkingHours;
  }
  const start = parseMinutes(officeHours.startTime);
  const end = parseMinutes(officeHours.endTime);
  if (start === null || end === null || end <= start) return null;
  return (end - start) / 60;
}

export function formatOfficeHoursSummary(
  officeHours?: ScheduleHours | null,
): string | null {
  if (!officeHours?.startTime || !officeHours?.endTime) return null;
  const start = formatTime24To12(officeHours.startTime);
  const end = formatTime24To12(officeHours.endTime);
  const target = getWorkingHoursTarget(officeHours);
  const hrsText = target !== null ? ` · ${Number.isInteger(target) ? target : target.toFixed(1)} hrs` : "";
  return `${start} – ${end} IST${hrsText}`;
}

export function calculatePresentMs(
  sessions: readonly AttendanceSession[],
  nowMs: number,
): number {
  return sessions.reduce((total, session) => {
    const startMs = new Date(session.loginTime).getTime();
    if (Number.isNaN(startMs)) return total;
    const endMs = session.logoutTime
      ? new Date(session.logoutTime).getTime()
      : nowMs;
    if (Number.isNaN(endMs) || endMs <= startMs) return total;
    return total + (endMs - startMs);
  }, 0);
}

export function formatDurationHms(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((unit) => String(unit).padStart(2, "0"))
    .join(":");
}

export function formatDurationHm(ms: number): string {
  const totalMinutes = Math.max(0, Math.floor(ms / 60_000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${String(minutes).padStart(2, "0")}m`;
}
