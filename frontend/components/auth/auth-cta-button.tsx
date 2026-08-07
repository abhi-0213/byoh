"use client";

import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

type AuthCtaButtonProps = {
  signedInHref?: string;
  signedOutHref?: string;
  label: string;
  size?: "default" | "sm" | "lg";
  className?: string;
};

/** CTA that links to app when signed in, or sign-up when signed out. */
export function AuthCtaButton({
  signedInHref = "/home",
  signedOutHref = "/sign-up",
  label,
  size = "lg",
  className,
}: AuthCtaButtonProps) {
  const { isSignedIn, isLoaded } = useAuth();

  if (!isLoaded) {
    return (
      <Button size={size} className={className} disabled>
        {label}
      </Button>
    );
  }

  if (isSignedIn) {
    return (
      <Link href={signedInHref}>
        <Button size={size} className={className}>
          {label}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </Link>
    );
  }

  // Use redirect to sign-up page instead of modal (avoids single-session modal conflict)
  return (
    <Link href={signedOutHref}>
      <Button size={size} className={className}>
        {label}
        <ArrowRight className="h-4 w-4" />
      </Button>
    </Link>
  );
}
