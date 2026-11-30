import { Suspense } from "react";
import { Card } from "@/app/_components/ui/card";

async function EmployeeDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Card
      title={`Employee #${id}`}
      description="Backed by GET / PUT /api/v1/emp/:id."
    >
      <p className="text-sm text-zinc-500">
        Employee profile, salary, role, reporting manager, and status editor go here.
      </p>
    </Card>
  );
}

export default function AdminEmployeeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Employee Details</h1>
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading employee...</p>}>
        <EmployeeDetailContent params={params} />
      </Suspense>
    </div>
  );
}
