import { PageHeader } from "@/components/layout/page-header";
import { CompanyProfile } from "@/features/company/components/company-profile";

export default function AdminCompanyPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Company & Pharma Licenses"
        description="Registration details, tax identifiers, addresses, and drug licences from the company record."
      />
      <CompanyProfile />
    </div>
  );
}
