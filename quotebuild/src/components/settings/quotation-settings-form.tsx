"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  quotationSettingsSchema,
  type QuotationSettingsInput,
} from "@/lib/validations/business";
import { updateQuotationSettings } from "@/app/(app)/settings/actions";

type FormInput = z.input<typeof quotationSettingsSchema>;

export function QuotationSettingsForm({
  defaultValues,
}: {
  defaultValues: QuotationSettingsInput;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormInput, unknown, QuotationSettingsInput>({
    resolver: zodResolver(quotationSettingsSchema),
    defaultValues,
  });

  async function onSubmit(values: QuotationSettingsInput) {
    const result = await updateQuotationSettings(values);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success("Quotation settings updated");
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="text-sm font-semibold">Quotation settings</h2>
        <p className="text-sm text-muted-foreground">
          Defaults applied to every new quotation. You can still edit them per quotation.
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Default validity (days)</Label>
              <Input
                type="number"
                min={1}
                max={365}
                {...register("defaultValidityDays")}
              />
              {errors.defaultValidityDays && (
                <p className="text-xs text-destructive">
                  {errors.defaultValidityDays.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label>Default tax (%)</Label>
              <Input
                type="number"
                min={0}
                max={100}
                step="0.01"
                {...register("defaultTaxPercent")}
              />
              {errors.defaultTaxPercent && (
                <p className="text-xs text-destructive">
                  {errors.defaultTaxPercent.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Default notes</Label>
            <Textarea rows={3} {...register("defaultNotes")} />
          </div>

          <div className="space-y-1.5">
            <Label>Default terms &amp; conditions</Label>
            <Textarea rows={5} {...register("defaultTerms")} />
          </div>

          <Button type="submit" disabled={isSubmitting || !isDirty} className="gap-2">
            {isSubmitting && <Loader2 className="size-4 animate-spin" />}
            Save changes
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
