"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Copy, Download, Loader2, PencilLine, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { markQuotationAsSent, duplicateQuotation } from "@/app/(app)/quotations/actions";
import type { QuotationStatus } from "@/generated/prisma/enums";

export function QuotationActions({
  quotationId,
  status,
}: {
  quotationId: string;
  status: QuotationStatus;
}) {
  const router = useRouter();
  const [pending, setPending] = useState<"send" | "duplicate" | null>(null);

  async function onMarkAsSent() {
    setPending("send");
    const result = await markQuotationAsSent(quotationId);
    setPending(null);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success("Quotation marked as sent");
    router.refresh();
  }

  async function onDuplicate() {
    setPending("duplicate");
    const result = await duplicateQuotation(quotationId);
    setPending(null);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success("Quotation duplicated");
    router.push(`/quotations/${result.data.id}`);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button asChild variant="outline" className="gap-2">
        <a href={`/quotations/${quotationId}/pdf`} target="_blank" rel="noopener noreferrer">
          <Download className="size-4" />
          Download PDF
        </a>
      </Button>
      {status === "DRAFT" && (
        <Button onClick={onMarkAsSent} disabled={pending !== null} className="gap-2">
          {pending === "send" ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Send className="size-4" />
          )}
          Mark as Sent
        </Button>
      )}
      <Button asChild variant="outline" className="gap-2">
        <Link href={`/quotations/${quotationId}/edit`}>
          <PencilLine className="size-4" />
          Edit
        </Link>
      </Button>
      <Button
        variant="outline"
        onClick={onDuplicate}
        disabled={pending !== null}
        className="gap-2"
      >
        {pending === "duplicate" ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Copy className="size-4" />
        )}
        Duplicate
      </Button>
    </div>
  );
}
