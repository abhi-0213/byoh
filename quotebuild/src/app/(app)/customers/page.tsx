import { Users } from "lucide-react";
import { EmptyState } from "@/components/empty-state";

export default function CustomersPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Customers</h1>
      <EmptyState icon={Users} title="Customer management is coming in the next update." />
    </div>
  );
}
