import { EmployeeForm } from "@/features/employees/components/employee-form";
import { Card } from "@/components/ui/card";

export default function AdminAddEmployeePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Onboard Employee</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Create a new employee account and assign their role.
        </p>
      </div>
      <Card title="Employee Details">
        <EmployeeForm submitLabel="Create Employee" />
      </Card>
    </div>
  );
}
