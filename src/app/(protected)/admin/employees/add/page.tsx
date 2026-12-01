import { EmployeeForm } from "@/features/employees/components/employee-form";
import { Card } from "@/components/ui/card";

export default function AdminAddEmployeePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Onboard Employee</h1>
        <p className="text-sm text-zinc-500">
          Creates an ARG employee account via POST /api/v1/emp.
        </p>
      </div>
      <Card title="Employee Details">
        <EmployeeForm submitLabel="Create Employee" />
      </Card>
    </div>
  );
}
