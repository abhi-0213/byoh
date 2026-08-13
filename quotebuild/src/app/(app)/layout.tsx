import { requireBusiness } from "@/lib/business";
import { AppShell } from "@/components/app-shell";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const business = await requireBusiness();

  return <AppShell businessName={business.businessName}>{children}</AppShell>;
}
