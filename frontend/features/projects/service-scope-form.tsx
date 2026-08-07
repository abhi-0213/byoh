"use client";

import { cn } from "@/lib/utils";
import { Input, Label, Select } from "@/components/ui/input";
import type { ScopeField, ServiceScopeDefinition } from "@/lib/service-scope-catalog";

export function ServiceScopeForm({
  definition,
  details,
  onChange,
}: {
  definition: ServiceScopeDefinition;
  details: Record<string, string | number | string[]>;
  onChange: (next: Record<string, string | number | string[]>) => void;
}) {
  const set = (id: string, value: string | number | string[]) => {
    onChange({ ...details, [id]: value });
  };

  const toggleMulti = (field: ScopeField, optionId: string) => {
    const current = (details[field.id] as string[]) ?? [];
    const next = current.includes(optionId)
      ? current.filter((x) => x !== optionId)
      : [...current, optionId];
    set(field.id, next);
  };

  return (
    <div className="space-y-4">
      {definition.intro && <p className="text-sm text-[var(--muted)]">{definition.intro}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        {definition.fields.map((field) => (
          <div
            key={field.id}
            className={cn(field.type === "multiselect" && "sm:col-span-2")}
          >
            <Label htmlFor={field.id}>
              {field.label}
              {field.required && <span className="text-[var(--primary)]"> *</span>}
              {field.unit && <span className="text-[var(--muted)]"> ({field.unit})</span>}
            </Label>
            {field.hint && <p className="mt-0.5 text-xs text-[var(--muted)]">{field.hint}</p>}

            {field.type === "select" && field.options && (
              <Select
                id={field.id}
                className="mt-2"
                value={String(details[field.id] ?? field.default ?? "")}
                onChange={(e) => set(field.id, e.target.value)}
              >
                {field.options.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </Select>
            )}

            {field.type === "number" && (
              <Input
                id={field.id}
                type="number"
                min={field.min ?? 0}
                placeholder={field.placeholder}
                value={Number(details[field.id] ?? field.default ?? 0)}
                onChange={(e) => set(field.id, Number(e.target.value))}
                className="mt-2"
              />
            )}

            {field.type === "text" && (
              <Input
                id={field.id}
                value={String(details[field.id] ?? "")}
                placeholder={field.placeholder}
                onChange={(e) => set(field.id, e.target.value)}
                className="mt-2"
              />
            )}

            {field.type === "multiselect" && field.options && (
              <div className="mt-2 flex flex-wrap gap-2">
                {field.options.map((o) => {
                  const selected = ((details[field.id] as string[]) ?? []).includes(o.id);
                  return (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => toggleMulti(field, o.id)}
                      className={cn(
                        "rounded-full px-3 py-1.5 text-xs font-medium transition-all",
                        selected
                          ? "bg-[var(--primary)] text-white"
                          : "bg-[var(--muted-bg)] text-[var(--muted)] hover:text-[var(--foreground)]"
                      )}
                    >
                      {o.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
