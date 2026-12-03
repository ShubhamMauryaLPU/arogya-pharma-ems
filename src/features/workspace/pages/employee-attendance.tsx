import { AttendancePunchCard } from "@/features/attendance/components/attendance-punch-card";

export default function EmployeeAttendancePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My Attendance</h1>
        <p className="text-sm text-zinc-500">
          Punch in / punch out with camera photo verification and 1 km company geofence check.
        </p>
      </div>
      <AttendancePunchCard showHistory />
    </div>
  );
}
