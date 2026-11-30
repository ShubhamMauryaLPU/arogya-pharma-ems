import { Card } from "@/app/_components/ui/card";

export default function SuperAdminCompanyPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Company & Pharma Licenses</h1>
        <p className="text-sm text-zinc-500">
          Matches newBackend Company schema (legalName, GSTIN, CIN, PAN/TAN, addresses, drug licenses).
        </p>
      </div>
      <Card title="Company Profile">
        <p className="text-sm text-zinc-500">
          Company registration details and license records will render here once /api/v1/company is mounted.
        </p>
      </Card>
    </div>
  );
}
