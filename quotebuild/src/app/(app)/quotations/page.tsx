import { FileText } from "lucide-react";
import { EmptyState } from "@/components/empty-state";

export default function QuotationsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Quotations</h1>
      <EmptyState icon={FileText} title="Quotation management is coming in the next update." />
    </div>
  );
}
