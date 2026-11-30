import { Card } from "@/app/_components/ui/card";

export default function EmployeeAttendancePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My Attendance</h1>
        <p className="text-sm text-zinc-500">
          Check-in / Check-out self-service aligned with PUNCH_TYPE & ATTENDANCE_STATUS enums.
        </p>
      </div>
      <Card title="Punch History">
        <p className="text-sm text-zinc-500">
          Employee punch-in / punch-out controls and history table go here.
        </p>
      </Card>
    </div>
  );
}
