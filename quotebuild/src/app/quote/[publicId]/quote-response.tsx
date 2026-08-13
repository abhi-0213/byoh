"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckCircle2, Loader2, MessageSquareWarning } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { acceptQuotation, requestQuotationChanges } from "./actions";
import type { QuotationStatus } from "@/generated/prisma/enums";

export function QuoteResponse({
  publicId,
  status,
}: {
  publicId: string;
  status: QuotationStatus;
}) {
  const router = useRouter();
  const [pending, setPending] = useState<"accept" | "reject" | null>(null);

  if (status === "ACCEPTED") {
    return (
      <Banner
        icon={CheckCircle2}
        tone="success"
        title="You've accepted this quotation"
        description="The business has been notified and will reach out to schedule the work."
      />
    );
  }

  if (status === "REJECTED") {
    return (
      <Banner
        icon={MessageSquareWarning}
        tone="warning"
        title="You've requested changes"
        description="The business has been notified and will follow up with an updated quotation."
      />
    );
  }

  if (status === "EXPIRED") {
    return (
      <Banner
        icon={MessageSquareWarning}
        tone="muted"
        title="This quotation has expired"
        description="Please contact the business for an updated quotation."
      />
    );
  }

  async function onAccept() {
    setPending("accept");
    const result = await acceptQuotation(publicId);
    setPending(null);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success("Quotation accepted");
    router.refresh();
  }

  async function onReject() {
    setPending("reject");
    const result = await requestQuotationChanges(publicId);
    setPending(null);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success("Change request sent");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Button
        size="lg"
        className="flex-1 gap-2"
        onClick={onAccept}
        disabled={pending !== null}
      >
        {pending === "accept" && <Loader2 className="size-4 animate-spin" />}
        Accept Quotation
      </Button>

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button size="lg" variant="outline" className="flex-1" disabled={pending !== null}>
            Request Changes
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Request changes to this quotation?</AlertDialogTitle>
            <AlertDialogDescription>
              The business will be notified that you&apos;d like to discuss changes before
              proceeding.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={onReject} className="gap-2">
              {pending === "reject" && <Loader2 className="size-4 animate-spin" />}
              Request changes
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function Banner({
  icon: Icon,
  title,
  description,
  tone,
}: {
  icon: typeof CheckCircle2;
  title: string;
  description: string;
  tone: "success" | "warning" | "muted";
}) {
  const toneClass = {
    success:
      "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20",
    warning:
      "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20",
    muted: "bg-muted text-muted-foreground border-transparent",
  }[tone];

  return (
    <div className={`flex items-start gap-3 rounded-xl border p-4 ${toneClass}`}>
      <Icon className="mt-0.5 size-5 shrink-0" />
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-sm opacity-90">{description}</p>
      </div>
    </div>
  );
}
