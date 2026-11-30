import { Card } from "@/app/_components/ui/card";

export default function SuperAdminAdminsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Admins Management</h1>
        <p className="text-sm text-zinc-500">
          Manage Admin (AD) and Super Admin (SA) employee accounts.
        </p>
      </div>
      <Card title="Administrator Directory">
        <p className="text-sm text-zinc-500">
          Lists employees filtered to admin and super_admin roles from /api/v1/emp.
        </p>
      </Card>
    </div>
  );
}
