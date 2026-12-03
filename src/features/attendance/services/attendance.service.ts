import { apiClient } from "@/lib/api/client";
import type {
  PunchAttendanceInput,
  PunchAttendanceResponse,
  TodayAttendanceResponse,
} from "@/features/attendance/types";

export const attendanceService = {
  getToday: (signal?: AbortSignal) =>
    apiClient<TodayAttendanceResponse>("/api/attendance/today", { signal }),

  punch: (payload: PunchAttendanceInput) =>
    apiClient<PunchAttendanceResponse>("/api/attendance/punch", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
