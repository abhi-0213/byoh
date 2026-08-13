"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { IndianRupee, Loader2 } from "lucide-react";
import type { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { paymentSchema, type PaymentInput } from "@/lib/validations/payment";
import { recordPayment } from "@/app/(app)/quotations/[id]/payments/actions";
import { formatINR } from "@/lib/format";

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  CASH: "Cash",
  BANK_TRANSFER: "Bank transfer",
  UPI: "UPI",
  CHEQUE: "Cheque",
  OTHER: "Other",
};

function todayInputValue() {
  return new Date().toISOString().slice(0, 10);
}

type FormInput = z.input<typeof paymentSchema>;

export function RecordPaymentDialog({
  quotationId,
  outstanding,
}: {
  quotationId: string;
  outstanding: number;
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormInput, unknown, PaymentInput>({
    resolver: zodResolver(paymentSchema) as Resolver<FormInput, unknown, PaymentInput>,
    defaultValues: {
      amount: outstanding > 0 ? outstanding : 0,
      paymentDate: todayInputValue() as unknown as Date,
      paymentMethod: "CASH",
      reference: "",
      notes: "",
      allowOverpayment: false,
    },
  });

  const amount = Number(watch("amount")) || 0;
  const allowOverpayment = watch("allowOverpayment");
  const exceedsOutstanding = amount > outstanding;

  async function onSubmit(values: PaymentInput) {
    if (exceedsOutstanding && !values.allowOverpayment) {
      toast.error("Confirm you want to record a payment above the outstanding balance.");
      return;
    }

    const result = await recordPayment(quotationId, values);
    if (!result.success) {
      toast.error(result.error);
      return;
    }

    toast.success("Payment recorded");
    setOpen(false);
    reset();
    router.refresh();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <IndianRupee className="size-4" />
          Record Payment
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Record payment</DialogTitle>
          <DialogDescription>
            Outstanding balance: <span className="font-medium">{formatINR(outstanding)}</span>
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="amount">Amount (₹)</Label>
            <Input id="amount" type="number" step="any" min={0} {...register("amount")} />
            {errors.amount && (
              <p className="text-xs text-destructive">{errors.amount.message}</p>
            )}
            {exceedsOutstanding && !errors.amount && (
              <div className="space-y-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300">
                <p>This amount exceeds the outstanding balance of {formatINR(outstanding)}.</p>
                <label className="flex items-center gap-2 font-medium">
                  <Checkbox
                    checked={Boolean(allowOverpayment)}
                    onCheckedChange={(checked) =>
                      setValue("allowOverpayment", checked === true, { shouldDirty: true })
                    }
                  />
                  Record it anyway
                </label>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="paymentDate">Date</Label>
              <Input id="paymentDate" type="date" {...register("paymentDate")} />
              {errors.paymentDate && (
                <p className="text-xs text-destructive">{errors.paymentDate.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label>Payment method</Label>
              <Select
                value={watch("paymentMethod")}
                onValueChange={(value) =>
                  setValue("paymentMethod", value as PaymentInput["paymentMethod"], {
                    shouldDirty: true,
                  })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(PAYMENT_METHOD_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reference">Reference (optional)</Label>
            <Input
              id="reference"
              placeholder="UPI txn id, cheque no. etc."
              {...register("reference")}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">Notes (optional)</Label>
            <Textarea id="notes" rows={2} {...register("notes")} />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isSubmitting} className="w-full gap-2 sm:w-auto">
              {isSubmitting && <Loader2 className="size-4 animate-spin" />}
              Record Payment
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
