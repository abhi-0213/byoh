"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Legacy route — same wizard as Create New Home. */
export default function EstimateRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/projects/new?intent=estimate");
  }, [router]);
  return (
    <div className="mx-auto max-w-xl py-12 text-center text-sm text-[var(--muted)]">
      Opening project wizard…
    </div>
  );
}
