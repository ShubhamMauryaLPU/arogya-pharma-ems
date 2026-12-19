import { apiClient } from "@/lib/api/client";
import type {
  AttendanceSummaryResponse,
  PunchAttendanceInput,
  PunchAttendanceResponse,
  StaffAttendanceResponse,
  TodayAttendanceResponse,
} from "@/features/attendance/types";

export const attendanceService = {
  getToday: (signal?: AbortSignal) =>
    apiClient<TodayAttendanceResponse>("/api/attendance/today", { signal }),

  getSummary: (signal?: AbortSignal) =>
    apiClient<AttendanceSummaryResponse>("/api/attendance/summary", { signal }),

  getStaffLogs: (signal?: AbortSignal) =>
    apiClient<StaffAttendanceResponse>("/api/attendance/staff", { signal }),

  punch: (payload: PunchAttendanceInput) =>
    apiClient<PunchAttendanceResponse>("/api/attendance/punch", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
