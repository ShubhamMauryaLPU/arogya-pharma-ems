import { Card } from "@/app/_components/ui/card";

export default function EmployeeTeamPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Team & Reporting</h1>
        <p className="text-sm text-zinc-500">
          Shows assigned department, reporting manager, and work location.
        </p>
      </div>
      <Card title="Reporting Hierarchy">
        <p className="text-sm text-zinc-500">
          Department & reporting manager card placeholder.
        </p>
      </Card>
    </div>
  );
}
