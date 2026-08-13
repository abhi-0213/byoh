import { formatINR, formatDate } from "@/lib/format";
import { QuotationStatusBadge } from "@/components/quotation-status-badge";
import type { QuotationStatus } from "@/generated/prisma/enums";

export type QuotationDocumentData = {
  business: {
    businessName: string;
    address: string | null;
    city: string | null;
    state: string | null;
    pincode: string | null;
    phone: string;
    email: string;
    gstin: string | null;
    logoUrl: string | null;
  };
  customer: {
    name: string;
    phone: string;
    address: string | null;
    city: string | null;
  };
  quotation: {
    quotationNumber: string;
    title: string;
    description: string | null;
    createdAt: Date;
    validUntil: Date;
    status: QuotationStatus;
    subtotal: number;
    discount: number;
    taxPercent: number;
    tax: number;
    total: number;
    notes: string | null;
    termsAndConditions: string | null;
  };
  items: {
    name: string;
    description: string | null;
    quantity: number;
    unit: string;
    rate: number;
    amount: number;
  }[];
  paid: number;
};

export function QuotationDocument({ data }: { data: QuotationDocumentData }) {
  const { business, customer, quotation, items, paid } = data;
  const businessAddress = [business.address, business.city, business.state, business.pincode]
    .filter(Boolean)
    .join(", ");
  const outstanding = Math.max(quotation.total - paid, 0);

  return (
    <div className="rounded-xl border bg-white p-6 text-zinc-900 shadow-sm sm:p-10">
      <div className="flex flex-col justify-between gap-6 border-b pb-6 sm:flex-row sm:items-start">
        <div className="flex items-start gap-3">
          {business.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={business.logoUrl}
              alt={business.businessName}
              className="size-12 rounded-lg object-cover"
            />
          ) : null}
          <div>
            <p className="text-lg font-semibold">{business.businessName}</p>
            {businessAddress && <p className="text-sm text-zinc-500">{businessAddress}</p>}
            <p className="text-sm text-zinc-500">
              {business.phone}
              {business.email ? ` · ${business.email}` : ""}
            </p>
            {business.gstin && <p className="text-sm text-zinc-500">GSTIN: {business.gstin}</p>}
          </div>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
            Quotation
          </p>
          <p className="mt-1 text-base font-semibold">{quotation.quotationNumber}</p>
          <p className="text-sm text-zinc-500">Date: {formatDate(quotation.createdAt)}</p>
          <p className="text-sm text-zinc-500">
            Valid until: {formatDate(quotation.validUntil)}
          </p>
          <div className="mt-2 inline-block">
            <QuotationStatusBadge status={quotation.status} />
          </div>
        </div>
      </div>

      <div className="grid gap-6 border-b py-6 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
            Customer
          </p>
          <p className="mt-1 text-sm font-medium">{customer.name}</p>
          <p className="text-sm text-zinc-500">{customer.phone}</p>
          {(customer.address || customer.city) && (
            <p className="text-sm text-zinc-500">
              {[customer.address, customer.city].filter(Boolean).join(", ")}
            </p>
          )}
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
            Project
          </p>
          <p className="mt-1 text-sm font-medium">{quotation.title}</p>
          {quotation.description && (
            <p className="text-sm text-zinc-500">{quotation.description}</p>
          )}
        </div>
      </div>

      <div className="overflow-x-auto py-6">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-xs uppercase tracking-wide text-zinc-400">
              <th className="py-2 pr-2">Item</th>
              <th className="py-2 pr-2">Description</th>
              <th className="py-2 pr-2 text-right">Qty</th>
              <th className="py-2 pr-2">Unit</th>
              <th className="py-2 pr-2 text-right">Rate</th>
              <th className="py-2 pr-0 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={index} className="border-b border-zinc-100 last:border-0">
                <td className="py-2 pr-2 font-medium">{item.name}</td>
                <td className="py-2 pr-2 text-zinc-500">{item.description}</td>
                <td className="py-2 pr-2 text-right">{item.quantity}</td>
                <td className="py-2 pr-2">{item.unit}</td>
                <td className="py-2 pr-2 text-right">{formatINR(item.rate)}</td>
                <td className="py-2 pr-0 text-right font-medium">{formatINR(item.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col items-end gap-1 border-b py-6 text-sm">
        <div className="flex w-full max-w-xs justify-between sm:w-64">
          <span className="text-zinc-500">Subtotal</span>
          <span>{formatINR(quotation.subtotal)}</span>
        </div>
        <div className="flex w-full max-w-xs justify-between sm:w-64">
          <span className="text-zinc-500">Discount</span>
          <span>- {formatINR(quotation.discount)}</span>
        </div>
        <div className="flex w-full max-w-xs justify-between sm:w-64">
          <span className="text-zinc-500">Tax ({Number(quotation.taxPercent)}%)</span>
          <span>{formatINR(quotation.tax)}</span>
        </div>
        <div className="flex w-full max-w-xs justify-between border-t pt-2 text-base font-semibold sm:w-64">
          <span>Total</span>
          <span>{formatINR(quotation.total)}</span>
        </div>
      </div>

      {(quotation.notes || quotation.termsAndConditions) && (
        <div className="grid gap-6 border-b py-6 sm:grid-cols-2">
          {quotation.notes && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
                Notes
              </p>
              <p className="mt-1 whitespace-pre-line text-sm text-zinc-600">
                {quotation.notes}
              </p>
            </div>
          )}
          {quotation.termsAndConditions && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
                Terms &amp; conditions
              </p>
              <p className="mt-1 whitespace-pre-line text-sm text-zinc-600">
                {quotation.termsAndConditions}
              </p>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-3 gap-3 pt-6 text-center">
        <div>
          <p className="text-xs text-zinc-400">Total</p>
          <p className="mt-1 font-semibold">{formatINR(quotation.total)}</p>
        </div>
        <div>
          <p className="text-xs text-zinc-400">Paid</p>
          <p className="mt-1 font-semibold text-emerald-600">{formatINR(paid)}</p>
        </div>
        <div>
          <p className="text-xs text-zinc-400">Outstanding</p>
          <p className="mt-1 font-semibold text-amber-600">{formatINR(outstanding)}</p>
        </div>
      </div>
    </div>
  );
}
