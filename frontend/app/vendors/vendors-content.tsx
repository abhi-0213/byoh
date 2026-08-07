"use client";

import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Star, MapPin, Shield } from "lucide-react";
import { vendorService } from "@/services";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export default function VendorsContent() {
  const searchParams = useSearchParams();
  const categoryId = searchParams.get("category");
  const city = searchParams.get("city");

  const { data, isLoading } = useQuery({
    queryKey: ["vendors", categoryId, city],
    queryFn: () =>
      vendorService.list({
        category_id: categoryId ? Number(categoryId) : undefined,
        city: city || undefined,
      }),
  });

  return (
    <>
      <Navbar />
      <main className="min-h-screen px-4 pb-16 pt-24 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-white sm:text-4xl">Verified Vendors</h1>
            <p className="mt-4 text-gray-400">
              Browse background-verified professionals for your home project.
            </p>
          </div>

          {isLoading ? (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-64 animate-pulse rounded-2xl bg-white/5" />
              ))}
            </div>
          ) : data?.items.length === 0 ? (
            <div className="mt-12 glass rounded-2xl p-12 text-center">
              <p className="text-gray-400">No vendors found. Try adjusting your filters.</p>
            </div>
          ) : (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data?.items.map((vendor) => (
                <Link key={vendor.id} href={`/vendors/${vendor.id}`}>
                  <div className="glass rounded-2xl p-6 transition hover:border-violet-500/30">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-white">{vendor.business_name}</h3>
                        <p className="text-sm text-gray-400">{vendor.owner_name}</p>
                      </div>
                      {vendor.verification_status === "verified" && (
                        <Badge variant="success">
                          <Shield className="mr-1 h-3 w-3" />
                          Verified
                        </Badge>
                      )}
                    </div>

                    <div className="mt-4 flex items-center gap-4 text-sm text-gray-400">
                      <span className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                        {vendor.rating} ({vendor.review_count})
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {vendor.city}
                      </span>
                    </div>

                    <p className="mt-3 line-clamp-2 text-sm text-gray-400">{vendor.bio}</p>

                    <div className="mt-4 flex flex-wrap gap-1">
                      {vendor.services.slice(0, 3).map((s) => (
                        <Badge key={s.id} variant="default">
                          {s.category_name || `Category ${s.category_id}`}
                        </Badge>
                      ))}
                    </div>

                    <p className="mt-4 text-sm text-violet-400">
                      {formatCurrency(vendor.price_range_min)} – {formatCurrency(vendor.price_range_max)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
