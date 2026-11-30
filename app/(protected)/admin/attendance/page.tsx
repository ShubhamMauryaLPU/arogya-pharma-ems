import { Card } from "@/app/_components/ui/card";

export default function AdminAttendancePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Attendance Management</h1>
        <p className="text-sm text-zinc-500">
          Aligned with newBackend ATTENDANCE_STATUS & ATTENDANCE_APPROVAL enums.
        </p>
      </div>
      <Card title="Staff Attendance Approvals">
        <p className="text-sm text-zinc-500">
          Team punch logs and approval queue placeholder.
        </p>
      </Card>
    </div>
  );
}
