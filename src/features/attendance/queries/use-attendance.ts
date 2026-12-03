"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/auth-context";
import { attendanceService } from "@/features/attendance/services/attendance.service";
import type { PunchAttendanceInput } from "@/features/attendance/types";

export const attendanceKeys = {
  all: ["attendance"] as const,
  today: (userId?: string) => ["attendance", "today", userId] as const,
};

export function useTodayAttendance() {
  const { user, isAuthenticated } = useAuth();
  return useQuery({
    queryKey: attendanceKeys.today(user?.id),
    queryFn: async ({ signal }) => {
      const result = await attendanceService.getToday(signal);
      if (!result.success) throw new Error("Unable to load today's attendance");
      return result.attendance;
    },
    enabled: isAuthenticated,
  });
}

export function usePunchAttendance() {
  const client = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: (payload: PunchAttendanceInput) => attendanceService.punch(payload),
    onSuccess: (result) => {
      client.setQueryData(attendanceKeys.today(user?.id), result.attendance);
      client.invalidateQueries({ queryKey: attendanceKeys.all });
    },
  });
}
