"use client";

import { MapPin, LocateFixed } from "lucide-react";
import { Button } from "@/components/ui/button";

const CITIES = ["Hyderabad", "Mumbai", "Delhi", "Bangalore", "Chennai", "Pune", "Kolkata"];

interface LocationPickerModalProps {
  open: boolean;
  onClose: () => void;
  onGps: () => void;
  onManual: (city: string, area: string, pinCode: string) => void;
}

export function LocationPickerModal({ open, onClose, onGps, onManual }: LocationPickerModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--card-solid)] p-6 shadow-2xl">
        <h2 className="text-lg font-semibold">Set your location</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          We use your location to show nearby door vendors, tile shops, and more — sorted by distance.
        </p>

        <Button className="mt-6 w-full" onClick={onGps}>
          <LocateFixed className="h-4 w-4" /> Use current GPS location
        </Button>

        <form
          className="mt-6 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            onManual(
              String(fd.get("city") || "Hyderabad"),
              String(fd.get("area") || ""),
              String(fd.get("pin_code") || "")
            );
          }}
        >
          <p className="text-xs font-medium text-[var(--muted)]">Or choose manually</p>
          <select
            name="city"
            defaultValue="Hyderabad"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--muted-bg)] px-3 py-2 text-sm"
          >
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            name="area"
            placeholder="Area (e.g. Madhapur)"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--muted-bg)] px-3 py-2 text-sm"
          />
          <input
            name="pin_code"
            placeholder="PIN code"
            maxLength={6}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--muted-bg)] px-3 py-2 text-sm"
          />
          <Button type="submit" variant="secondary" className="w-full">
            <MapPin className="h-4 w-4" /> Save location
          </Button>
        </form>
      </div>
    </div>
  );
}
