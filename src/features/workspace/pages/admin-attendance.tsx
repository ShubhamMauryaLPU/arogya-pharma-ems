import { StaffAttendanceTracker } from "@/features/attendance/components/staff-attendance-tracker";

export default function AdminAttendancePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Attendance &amp; Staff Tracking</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Monitor live staff check-ins, late arrivals, worked hours, and punch coordinates.
        </p>
      </div>
      <StaffAttendanceTracker />
    </div>
  );
}
