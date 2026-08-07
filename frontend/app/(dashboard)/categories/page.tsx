"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles } from "lucide-react";
import { categoryService } from "@/services";
import { PageHeader } from "@/components/design-system/action-card";
import { FadeIn, HoverLift, StaggerList, StaggerItem } from "@/components/design-system/motion";
import { SkeletonGrid } from "@/components/design-system/skeleton";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

export default function CategoriesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: () => categoryService.list(),
  });

  return (
    <div>
      <FadeIn>
        <PageHeader
          title="Construction Categories"
          subtitle="Every aspect of your home — explore, plan, and book verified professionals."
        />
      </FadeIn>

      {isLoading ? (
        <SkeletonGrid count={6} />
      ) : (
        <StaggerList className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data?.items.map((category) => (
            <StaggerItem key={category.id}>
              <HoverLift>
                <Link href={`/categories/${category.slug}`}>
                  <article className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card-solid)] transition-all hover:shadow-[var(--shadow-lg)]">
                    <div className="relative h-44 overflow-hidden">
                      <Image
                        src={category.hero_image}
                        alt={category.name}
                        fill
                        className="object-cover transition duration-500 group-hover:scale-105"
                        unoptimized
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                      <h3 className="absolute bottom-4 left-4 text-xl font-bold text-white">{category.name}</h3>
                    </div>
                    <div className="p-5">
                      <p className="line-clamp-2 text-sm text-[var(--muted)]">{category.description}</p>
                      <p className="mt-3 text-sm font-medium text-[var(--primary)]">
                        {formatCurrency(category.estimated_cost_min)} – {formatCurrency(category.estimated_cost_max)}
                      </p>
                      <div className="mt-4 flex items-center gap-1 text-sm text-[var(--muted)] group-hover:text-[var(--primary)]">
                        Explore <ArrowRight className="h-4 w-4" />
                      </div>
                    </div>
                  </article>
                </Link>
              </HoverLift>
            </StaggerItem>
          ))}
        </StaggerList>
      )}
    </div>
  );
}
