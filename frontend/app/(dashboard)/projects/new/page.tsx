"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ProjectWizardPage from "./wizard";

function LegacyQueryRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (searchParams.get("step") === "estimate" && searchParams.get("intent") !== "estimate") {
      router.replace("/projects/new?intent=estimate");
    }
  }, [searchParams, router]);

  return null;
}

export default function NewProjectPage() {
  return (
    <>
      <Suspense fallback={null}>
        <LegacyQueryRedirect />
      </Suspense>
      <Suspense
        fallback={
          <div className="mx-auto max-w-xl animate-pulse space-y-4">
            <div className="h-8 w-48 skeleton rounded-xl" />
            <div className="h-64 skeleton rounded-2xl" />
          </div>
        }
      >
        <ProjectWizardPage />
      </Suspense>
    </>
  );
}
