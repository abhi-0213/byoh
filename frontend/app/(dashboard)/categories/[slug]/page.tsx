"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Sparkles, AlertTriangle, BookOpen } from "lucide-react";
import { categoryService } from "@/services";
import { CATEGORY_EXTRAS } from "@/lib/mock-data";
import { PageHeader } from "@/components/design-system/action-card";
import { FadeIn } from "@/components/design-system/motion";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

export default function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);

  const { data: category, isLoading } = useQuery({
    queryKey: ["category", slug],
    queryFn: () => categoryService.getBySlug(slug),
  });

  if (isLoading || !category) {
    return <div className="h-96 skeleton rounded-2xl" />;
  }

  const extras = CATEGORY_EXTRAS[slug] ?? CATEGORY_EXTRAS.default;

  return (
    <div>
      <Link href="/categories" className="inline-flex items-center gap-2 text-sm text-[var(--muted)] hover:text-[var(--foreground)]">
        <ArrowLeft className="h-4 w-4" /> Categories
      </Link>

      <FadeIn>
        <div className="relative mt-6 overflow-hidden rounded-3xl">
          <div className="relative h-56 sm:h-72">
            <Image src={category.hero_image} alt={category.name} fill className="object-cover" unoptimized />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6">
              <h1 className="text-3xl font-bold text-white sm:text-4xl">{category.name}</h1>
              <p className="mt-2 max-w-2xl text-white/80">{category.description}</p>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div className="solid-card rounded-2xl p-6">
              <h2 className="flex items-center gap-2 font-semibold">
                <Sparkles className="h-5 w-5 text-[var(--primary)]" /> AI Recommendation
              </h2>
              <p className="mt-3 text-[var(--muted)]">{extras.aiTip}</p>
              <span className="mt-3 inline-block rounded-full bg-[var(--primary-muted)] px-3 py-1 text-xs text-[var(--primary)]">AI · Coming soon</span>
            </div>

            <div className="solid-card rounded-2xl p-6">
              <h2 className="font-semibold">Popular Brands in India</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {extras.brands.map((b) => (
                  <span key={b} className="rounded-xl border border-[var(--border)] bg-[var(--muted-bg)] px-4 py-2 text-sm">{b}</span>
                ))}
              </div>
            </div>

            <div className="solid-card rounded-2xl p-6">
              <h2 className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="h-5 w-5 text-amber-500" /> Common Mistakes
              </h2>
              <ul className="mt-4 space-y-2">
                {extras.mistakes.map((m) => (
                  <li key={m} className="flex gap-2 text-sm text-[var(--muted)]">
                    <span className="text-amber-500">•</span> {m}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-4">
            <div className="solid-card rounded-2xl p-6">
              <p className="text-sm text-[var(--muted)]">Estimated Cost</p>
              <p className="mt-2 text-2xl font-bold">
                {formatCurrency(category.estimated_cost_min)} – {formatCurrency(category.estimated_cost_max)}
              </p>
            </div>
            <Link href={`/vendors/category/${slug}`}>
              <Button className="w-full" size="lg">
                <BookOpen className="h-4 w-4" /> Find Nearby Vendors
              </Button>
            </Link>
          </div>
        </div>
      </FadeIn>
    </div>
  );
}
