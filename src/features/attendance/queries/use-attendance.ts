"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/auth-context";
import { attendanceService } from "@/features/attendance/services/attendance.service";
import type {
  AttendanceRecord,
  PunchAttendanceInput,
} from "@/features/attendance/types";
import type { CompanyOfficeHours } from "@/features/company/types";

export interface TodayAttendanceData {
  attendance: AttendanceRecord | null;
  officeHours: CompanyOfficeHours | null;
}

export const attendanceKeys = {
  all: ["attendance"] as const,
  today: (userId?: string) => ["attendance", "today", userId] as const,
  summary: (userId?: string) => ["attendance", "summary", userId] as const,
  staff: (userId?: string) => ["attendance", "staff", userId] as const,
};

export function useTodayAttendance() {
  const { user, isAuthenticated } = useAuth();
  return useQuery({
    queryKey: attendanceKeys.today(user?.id),
    queryFn: async ({ signal }): Promise<TodayAttendanceData> => {
      const result = await attendanceService.getToday(signal);
      if (!result.success) throw new Error("Unable to load today's attendance");
      return {
        attendance: result.attendance,
        officeHours: result.officeHours ?? null,
      };
    },
    enabled: isAuthenticated,
  });
}

export function useAttendanceSummary() {
  const { user, canAccess } = useAuth();
  return useQuery({
    queryKey: attendanceKeys.summary(user?.id),
    queryFn: async ({ signal }) => {
      const result = await attendanceService.getSummary(signal);
      if (!result.success) throw new Error("Unable to load attendance summary");
      return result.summary;
    },
    enabled: canAccess("admin"),
  });
}

export function useStaffAttendanceLogs() {
  const { user, canAccess } = useAuth();
  return useQuery({
    queryKey: attendanceKeys.staff(user?.id),
    queryFn: async ({ signal }) => {
      const result = await attendanceService.getStaffLogs(signal);
      if (!result.success) throw new Error("Unable to load staff attendance logs");
      return result;
    },
    enabled: canAccess("admin"),
    refetchInterval: 30_000,
  });
}

export function usePunchAttendance() {
  const client = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: (payload: PunchAttendanceInput) => attendanceService.punch(payload),
    onSuccess: (result) => {
      client.setQueryData<TodayAttendanceData>(
        attendanceKeys.today(user?.id),
        (prev) => ({
          attendance: result.attendance,
          officeHours: prev?.officeHours ?? null,
        }),
      );
      client.invalidateQueries({ queryKey: attendanceKeys.all });
    },
  });
}
