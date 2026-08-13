"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, Plus, Trash2 } from "lucide-react";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { CustomerFormDialog } from "@/components/customers/customer-form-dialog";
import {
  quotationSchema,
  calculateQuotationTotals,
  type QuotationInput,
} from "@/lib/validations/quotation";
import { createQuotation, updateQuotation } from "@/app/(app)/quotations/actions";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";

type FormInput = z.input<typeof quotationSchema>;

type CustomerOption = { id: string; name: string; phone: string };

type ExistingQuotation = {
  id: string;
  customerId: string;
  title: string;
  description: string | null;
  discount: number;
  taxPercent: number;
  validUntil: Date;
  notes: string | null;
  termsAndConditions: string | null;
  items: {
    name: string;
    description: string | null;
    quantity: number;
    unit: string;
    rate: number;
  }[];
};

function toDateInputValue(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function QuotationForm({
  customers,
  defaultTaxPercent,
  defaultValidityDays,
  defaultNotes,
  defaultTerms,
  initialCustomerId,
  quotation,
}: {
  customers: CustomerOption[];
  defaultTaxPercent: number;
  defaultValidityDays: number;
  defaultNotes: string;
  defaultTerms: string;
  initialCustomerId?: string;
  quotation?: ExistingQuotation;
}) {
  const router = useRouter();
  const isEdit = Boolean(quotation);

  const [customerMode, setCustomerMode] = useState<"existing" | "new">(
    quotation || initialCustomerId ? "existing" : customers.length > 0 ? "existing" : "new"
  );
  const [localCustomers, setLocalCustomers] = useState(customers);

  const defaultValidUntil = useMemo(() => {
    if (quotation) return toDateInputValue(quotation.validUntil);
    const d = new Date();
    d.setDate(d.getDate() + defaultValidityDays);
    return toDateInputValue(d);
  }, [quotation, defaultValidityDays]);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormInput, unknown, QuotationInput>({
    resolver: zodResolver(quotationSchema) as Resolver<FormInput, unknown, QuotationInput>,
    defaultValues: {
      customerId: quotation?.customerId ?? initialCustomerId ?? undefined,
      title: quotation?.title ?? "",
      description: quotation?.description ?? "",
      items:
        quotation?.items.map((item) => ({
          name: item.name,
          description: item.description ?? "",
          quantity: item.quantity,
          unit: item.unit,
          rate: item.rate,
        })) ?? [{ name: "", description: "", quantity: 1, unit: "sqft", rate: 0 }],
      discount: quotation?.discount ?? 0,
      taxPercent: quotation?.taxPercent ?? defaultTaxPercent,
      validUntil: defaultValidUntil as unknown as Date,
      notes: quotation?.notes ?? defaultNotes,
      termsAndConditions: quotation?.termsAndConditions ?? defaultTerms,
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "items" });

  const items = watch("items");
  const discount = watch("discount");
  const taxPercent = watch("taxPercent");

  const totals = useMemo(() => {
    const safeItems = (items ?? []).map((item) => ({
      name: item?.name ?? "",
      unit: item?.unit ?? "",
      quantity: Number(item?.quantity) || 0,
      rate: Number(item?.rate) || 0,
    }));
    return calculateQuotationTotals(safeItems, Number(discount) || 0, Number(taxPercent) || 0);
  }, [items, discount, taxPercent]);

  async function onSubmit(values: QuotationInput) {
    if (customerMode === "new") {
      values.customerId = undefined;
    } else {
      values.newCustomer = undefined;
    }

    const result = isEdit
      ? await updateQuotation(quotation!.id, values)
      : await createQuotation(values);

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    toast.success(isEdit ? "Quotation updated" : "Quotation created");
    router.push(`/quotations/${result.data.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Section 1 — Customer */}
      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold">Customer</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <ModeButton
              active={customerMode === "existing"}
              onClick={() => setCustomerMode("existing")}
              disabled={localCustomers.length === 0}
            >
              Select existing
            </ModeButton>
            <ModeButton active={customerMode === "new"} onClick={() => setCustomerMode("new")}>
              Create new
            </ModeButton>
          </div>

          {customerMode === "existing" ? (
            <div className="space-y-1.5">
              <Label>Customer</Label>
              <Select
                value={watch("customerId") ?? ""}
                onValueChange={(value) => setValue("customerId", value, { shouldDirty: true })}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a customer" />
                </SelectTrigger>
                <SelectContent>
                  {localCustomers.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name} · {c.phone}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.customerId && (
                <p className="text-xs text-destructive">{errors.customerId.message}</p>
              )}
              <CustomerFormDialog
                trigger={
                  <Button type="button" variant="link" className="h-auto px-0 text-sm">
                    + Add a new customer instead
                  </Button>
                }
                onCreated={(id) => {
                  setLocalCustomers((prev) => [{ id, name: "New customer", phone: "" }, ...prev]);
                  setValue("customerId", id, { shouldDirty: true });
                }}
              />
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Name</Label>
                <Input placeholder="e.g. Raj Kumar" {...register("newCustomer.name")} />
                {errors.newCustomer?.name && (
                  <p className="text-xs text-destructive">{errors.newCustomer.name.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label>Phone</Label>
                <Input
                  inputMode="numeric"
                  placeholder="9876543210"
                  {...register("newCustomer.phone")}
                />
                {errors.newCustomer?.phone && (
                  <p className="text-xs text-destructive">{errors.newCustomer.phone.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label>City</Label>
                <Input placeholder="Optional" {...register("newCustomer.city")} />
              </div>
              <div className="space-y-1.5">
                <Label>Address</Label>
                <Input placeholder="Optional" {...register("newCustomer.address")} />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Section 2 — Project */}
      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold">Project</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label>Project title</Label>
            <Input placeholder="e.g. 2BHK Interior Painting" {...register("title")} />
            {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea rows={3} placeholder="Optional details about the project" {...register("description")} />
          </div>
        </CardContent>
      </Card>

      {/* Section 3 — Items */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <h2 className="text-sm font-semibold">Items</h2>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="gap-1.5"
            onClick={() => append({ name: "", description: "", quantity: 1, unit: "sqft", rate: 0 })}
          >
            <Plus className="size-4" />
            Add Item
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {errors.items?.message && (
            <p className="text-xs text-destructive">{errors.items.message}</p>
          )}
          {fields.map((field, index) => {
            const item = items?.[index];
            const amount = (Number(item?.quantity) || 0) * (Number(item?.rate) || 0);
            return (
              <div key={field.id} className="space-y-3 rounded-lg border p-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Item</Label>
                    <Input placeholder="Painting" {...register(`items.${index}.name`)} />
                    {errors.items?.[index]?.name && (
                      <p className="text-xs text-destructive">
                        {errors.items[index]?.name?.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Description</Label>
                    <Input
                      placeholder="Interior wall painting"
                      {...register(`items.${index}.description`)}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Quantity</Label>
                    <Input
                      type="number"
                      step="any"
                      {...register(`items.${index}.quantity`)}
                    />
                    {errors.items?.[index]?.quantity && (
                      <p className="text-xs text-destructive">
                        {errors.items[index]?.quantity?.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Unit</Label>
                    <Input placeholder="sqft" {...register(`items.${index}.unit`)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Rate (₹)</Label>
                    <Input type="number" step="any" {...register(`items.${index}.rate`)} />
                  </div>
                  <div className="flex items-end justify-between gap-2">
                    <div className="space-y-1.5">
                      <Label className="text-xs">Amount</Label>
                      <p className="pt-1.5 text-sm font-medium">{formatINR(amount)}</p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-destructive"
                      disabled={fields.length === 1}
                      onClick={() => remove(index)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Section 4 — Pricing */}
      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold">Pricing</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Discount (₹)</Label>
              <Input type="number" step="any" min={0} {...register("discount")} />
              {errors.discount && (
                <p className="text-xs text-destructive">{errors.discount.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label>Tax (%)</Label>
              <Input type="number" step="any" min={0} max={100} {...register("taxPercent")} />
              {errors.taxPercent && (
                <p className="text-xs text-destructive">{errors.taxPercent.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5 rounded-lg bg-muted/50 p-4 text-sm">
            <Row label="Subtotal" value={formatINR(totals.subtotal)} />
            <Row label="Discount" value={`- ${formatINR(totals.discount)}`} />
            <Row label={`Tax (${Number(taxPercent) || 0}%)`} value={formatINR(totals.tax)} />
            <Row
              label="Grand Total"
              value={formatINR(totals.total)}
              className="border-t pt-2 text-base font-semibold"
            />
          </div>
        </CardContent>
      </Card>

      {/* Section 5 — Validity */}
      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold">Validity</h2>
        </CardHeader>
        <CardContent>
          <div className="max-w-xs space-y-1.5">
            <Label>Quotation valid until</Label>
            <Input type="date" {...register("validUntil")} />
            {errors.validUntil && (
              <p className="text-xs text-destructive">{errors.validUntil.message}</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Section 6 — Notes */}
      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold">Notes &amp; terms</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label>Notes</Label>
            <Textarea rows={3} {...register("notes")} />
          </div>
          <div className="space-y-1.5">
            <Label>Terms &amp; conditions</Label>
            <Textarea rows={6} {...register("termsAndConditions")} />
          </div>
        </CardContent>
      </Card>

      <div className="sticky bottom-20 z-10 -mx-4 border-t bg-background/95 px-4 py-3 backdrop-blur md:static md:mx-0 md:border-0 md:bg-transparent md:px-0 md:py-0 md:backdrop-blur-none">
        <Button type="submit" size="lg" disabled={isSubmitting} className="w-full gap-2 md:w-auto">
          {isSubmitting && <Loader2 className="size-4 animate-spin" />}
          {isEdit ? "Save changes" : "Generate Quotation"}
        </Button>
      </div>
    </form>
  );
}

function Row({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center justify-between", className)}>
      <span className="text-muted-foreground">{label}</span>
      <span>{value}</span>
    </div>
  );
}

function ModeButton({
  active,
  disabled,
  onClick,
  children,
}: {
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        active ? "border-primary bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted"
      )}
    >
      {children}
    </button>
  );
}
