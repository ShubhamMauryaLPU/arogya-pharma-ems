import { Card } from "@/components/ui/card";

export default function AdminAttendancePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Attendance Management</h1>
      </div>
      <Card title="Staff Punch Logs">
        <p className="text-sm text-zinc-500">
          Staff punch logs are not available on this page yet.
        </p>
      </Card>
    </div>
  );
}
