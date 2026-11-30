import { Card } from "@/app/_components/ui/card";

export default function CreateRolePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Create Role</h1>
        <p className="text-sm text-zinc-500">
          Assign department, menu visibility, loginEnabled flag, and action permissions.
        </p>
      </div>
      <Card title="Role Configuration">
        <p className="text-sm text-zinc-500">Role creation form placeholder.</p>
      </Card>
    </div>
  );
}
