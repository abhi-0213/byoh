import { FileText } from "lucide-react";
import { EmptyState } from "@/components/empty-state";

export default function NewQuotationPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">New quotation</h1>
      <EmptyState icon={FileText} title="The quotation builder is coming in the next update." />
    </div>
  );
}
