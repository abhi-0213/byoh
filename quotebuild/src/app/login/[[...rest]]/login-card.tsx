"use client";

import { useState } from "react";
import { SignIn, SignUp } from "@clerk/nextjs";
import { cn } from "@/lib/utils";

const appearance = {
  elements: {
    rootBox: "w-full",
    cardBox: "w-full shadow-none border border-border rounded-xl",
    card: "shadow-none w-full p-6",
    headerTitle: "hidden",
    headerSubtitle: "hidden",
    footer: "hidden",
    socialButtonsBlockButton: "border-border",
  },
} as const;

export function LoginCard() {
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");

  return (
    <div className="w-full max-w-sm">
      <div className="mb-4 grid grid-cols-2 rounded-lg border bg-muted p-1 text-sm font-medium">
        <button
          type="button"
          onClick={() => setMode("sign-in")}
          className={cn(
            "rounded-md py-1.5 transition-colors",
            mode === "sign-in"
              ? "bg-background shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={() => setMode("sign-up")}
          className={cn(
            "rounded-md py-1.5 transition-colors",
            mode === "sign-up"
              ? "bg-background shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          Create account
        </button>
      </div>

      {mode === "sign-in" ? (
        <SignIn
          routing="path"
          path="/login"
          signUpUrl="/login"
          fallbackRedirectUrl="/dashboard"
          appearance={appearance}
        />
      ) : (
        <SignUp
          routing="path"
          path="/login"
          signInUrl="/login"
          fallbackRedirectUrl="/dashboard"
          appearance={appearance}
        />
      )}
    </div>
  );
}
