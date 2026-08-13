import { requireBusiness } from "@/lib/business";
import { BusinessProfileForm } from "@/components/settings/business-profile-form";
import { QuotationSettingsForm } from "@/components/settings/quotation-settings-form";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const business = await requireBusiness();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>

      <BusinessProfileForm
        defaultValues={{
          businessName: business.businessName,
          ownerName: business.ownerName,
          phone: business.phone,
          email: business.email,
          address: business.address ?? "",
          city: business.city ?? "",
          state: business.state ?? "",
          pincode: business.pincode ?? "",
          gstin: business.gstin ?? "",
          logoUrl: business.logoUrl ?? "",
        }}
      />

      <QuotationSettingsForm
        defaultValues={{
          defaultValidityDays: business.defaultValidityDays,
          defaultTaxPercent: Number(business.defaultTaxPercent),
          defaultNotes: business.defaultNotes ?? "",
          defaultTerms: business.defaultTerms ?? "",
        }}
      />
    </div>
  );
}
