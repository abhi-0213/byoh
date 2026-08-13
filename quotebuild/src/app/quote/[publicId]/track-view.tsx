"use client";

import { useEffect, useRef } from "react";
import { markQuotationViewed } from "./actions";

/** Fires once on mount so opening the link (not just rendering it server-side
 * for a link-preview bot) is what flips SENT -> VIEWED. */
export function TrackView({ publicId }: { publicId: string }) {
  const fired = useRef(false);

  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    markQuotationViewed(publicId);
  }, [publicId]);

  return null;
}
