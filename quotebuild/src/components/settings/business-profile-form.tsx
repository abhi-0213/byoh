"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  businessProfileSchema,
  type BusinessProfileInput,
} from "@/lib/validations/business";
import { updateBusinessProfile } from "@/app/(app)/settings/actions";

export function BusinessProfileForm({
  defaultValues,
}: {
  defaultValues: BusinessProfileInput;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<BusinessProfileInput>({
    resolver: zodResolver(businessProfileSchema),
    defaultValues,
  });

  async function onSubmit(values: BusinessProfileInput) {
    const result = await updateBusinessProfile(values);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success("Business profile updated");
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="text-sm font-semibold">Business profile</h2>
        <p className="text-sm text-muted-foreground">
          This information appears on every quotation you send.
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Business name" error={errors.businessName?.message}>
              <Input {...register("businessName")} placeholder="ABC Interiors" />
            </Field>
            <Field label="Owner name" error={errors.ownerName?.message}>
              <Input {...register("ownerName")} placeholder="Raj Kumar" />
            </Field>
            <Field label="Phone" error={errors.phone?.message}>
              <Input {...register("phone")} inputMode="numeric" placeholder="9876543210" />
            </Field>
            <Field label="Email" error={errors.email?.message}>
              <Input {...register("email")} type="email" placeholder="hello@abc.com" />
            </Field>
            <Field label="GSTIN (optional)" error={errors.gstin?.message}>
              <Input
                {...register("gstin")}
                placeholder="22AAAAA0000A1Z5"
                className="uppercase"
              />
            </Field>
            <Field label="Logo URL (optional)" error={errors.logoUrl?.message}>
              <Input {...register("logoUrl")} placeholder="https://..." />
            </Field>
            <Field label="Address" error={errors.address?.message}>
              <Input {...register("address")} placeholder="Street, area" />
            </Field>
            <Field label="City" error={errors.city?.message}>
              <Input {...register("city")} placeholder="Pune" />
            </Field>
            <Field label="State" error={errors.state?.message}>
              <Input {...register("state")} placeholder="Maharashtra" />
            </Field>
            <Field label="Pincode" error={errors.pincode?.message}>
              <Input {...register("pincode")} inputMode="numeric" placeholder="411001" />
            </Field>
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

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
