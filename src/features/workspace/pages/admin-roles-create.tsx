import { Card } from "@/components/ui/card";
import { RoleForm } from "@/features/roles/components/role-configuration";

export default function CreateRolePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Create Role</h1>
        <p className="text-sm text-zinc-500">
          Configure a workspace prefix, login access, and menu assignments.
        </p>
      </div>
      <Card title="Role Configuration">
        <RoleForm />
      </Card>
    </div>
  );
}
