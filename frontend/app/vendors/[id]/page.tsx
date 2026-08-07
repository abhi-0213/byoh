"use client";

import { use, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import Image from "next/image";
import {
  Star,
  MapPin,
  Phone,
  Mail,
  Shield,
  ArrowLeft,
  MessageCircle,
  Navigation,
  Wrench,
  Truck,
  Heart,
} from "lucide-react";
import { vendorDiscoveryService, bookingService, projectService } from "@/services";
import { useApiToken } from "@/hooks/use-api-token";
import { useUserLocation, useLocationQueryKey } from "@/hooks/use-user-location";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/input";
import { formatCurrency, cn } from "@/lib/utils";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { FadeIn } from "@/components/design-system/motion";

export default function VendorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { getApiToken } = useApiToken();
  const { location } = useUserLocation();
  const locationKey = useLocationQueryKey(location);
  const queryClient = useQueryClient();
  const [bookingMessage, setBookingMessage] = useState("");
  const [showBooking, setShowBooking] = useState(false);

  const { data: vendor, isLoading } = useQuery({
    queryKey: ["vendor-profile", id, locationKey],
    queryFn: async () => {
      const token = await getApiToken();
      return vendorDiscoveryService.profile(Number(id), locationKey, token);
    },
  });

  const { data: projects } = useQuery({
    queryKey: ["projects-for-booking"],
    queryFn: async () => {
      const token = await getApiToken();
      return projectService.list(token!);
    },
    enabled: showBooking,
  });

  const favoriteMutation = useMutation({
    mutationFn: async () => {
      const token = await getApiToken();
      if (!token) throw new Error("Sign in to save");
      return vendorDiscoveryService.toggleFavorite(Number(id), token);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["vendor-profile", id] }),
  });

  const bookingMutation = useMutation({
    mutationFn: async (categoryId: number) => {
      const token = await getApiToken();
      const projectId = projects?.items[0]?.id;
      if (!projectId) throw new Error("Create a project first");
      return bookingService.create(
        {
          vendor_id: Number(id),
          project_id: projectId,
          category_id: categoryId,
          message: bookingMessage || undefined,
        },
        token!
      );
    },
    onSuccess: () => {
      setShowBooking(false);
      setBookingMessage("");
    },
  });

  if (isLoading) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen px-4 pt-24">
          <div className="mx-auto max-w-5xl skeleton h-96 rounded-2xl" />
        </main>
      </>
    );
  }

  if (!vendor) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen px-4 pt-24 text-center text-gray-400">Vendor not found.</main>
        <Footer />
      </>
    );
  }

  const mapsUrl =
    vendor.latitude && vendor.longitude
      ? `https://www.google.com/maps/dir/?api=1&destination=${vendor.latitude},${vendor.longitude}`
      : undefined;

  return (
    <>
      <Navbar />
      <main className="min-h-screen px-4 pb-16 pt-24 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <Link href="/vendors/discover" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Nearby Vendors
          </Link>

          <FadeIn>
            <div className="relative mt-6 h-56 overflow-hidden rounded-2xl sm:h-72">
              <Image
                src={vendor.cover_image_url || "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1200"}
                alt={vendor.business_name}
                fill
                className="object-cover"
                unoptimized
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <div className="flex flex-wrap items-center gap-2">
                  {vendor.is_verified && (
                    <Badge variant="success">
                      <Shield className="mr-1 h-3 w-3" /> Verified
                    </Badge>
                  )}
                  <Badge variant="default">{vendor.is_open ? "Open" : "Closed"}</Badge>
                  <Badge variant="default">BYOH Score {vendor.byoh_smart_score.toFixed(0)}</Badge>
                </div>
                <h1 className="mt-2 text-3xl font-bold text-white">{vendor.business_name}</h1>
                <p className="text-white/80">
                  {vendor.area}, {vendor.city}
                  {vendor.distance_km != null && ` · ${vendor.distance_km} km away`}
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-6">
                <section className="glass rounded-2xl p-6">
                  <h2 className="font-semibold">Overview</h2>
                  <p className="mt-3 text-gray-300">{vendor.bio}</p>
                  <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-400">
                    <span className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      Google {vendor.google_rating} ({vendor.google_review_count})
                    </span>
                    <span>BYOH {vendor.byoh_rating.toFixed(1)}</span>
                    <span>{vendor.years_of_experience} years</span>
                    <span>{vendor.byoh_orders_count} BYOH orders</span>
                    <span>{vendor.completed_projects_count} projects</span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {vendor.installation_available && (
                      <Badge><Wrench className="mr-1 h-3 w-3" /> Installation</Badge>
                    )}
                    {vendor.delivery_available && (
                      <Badge><Truck className="mr-1 h-3 w-3" /> Delivery</Badge>
                    )}
                    {vendor.services.map((s) => (
                      <Badge key={s}>{s}</Badge>
                    ))}
                  </div>
                </section>

                {vendor.products.length > 0 && (
                  <section className="glass rounded-2xl p-6">
                    <h2 className="font-semibold">Products</h2>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      {vendor.products.map((p) => (
                        <div key={p.id} className="rounded-xl border border-white/10 p-3">
                          <p className="font-medium">{p.name}</p>
                          {p.brand_name && <p className="text-xs text-gray-400">{p.brand_name}</p>}
                          <p className="mt-1 text-sm text-violet-400">
                            {formatCurrency(p.price_min)} – {formatCurrency(p.price_max)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {vendor.completed_projects.length > 0 && (
                  <section className="glass rounded-2xl p-6">
                    <h2 className="font-semibold">Completed Projects</h2>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      {vendor.completed_projects.map((p) => (
                        <div key={p.id} className="overflow-hidden rounded-xl">
                          <div className="relative h-32">
                            <Image src={p.image_url} alt={p.title} fill className="object-cover" unoptimized />
                          </div>
                          <div className="p-3">
                            <p className="font-medium">{p.title}</p>
                            <p className="text-xs text-gray-400">{p.location}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                <section className="glass rounded-2xl p-6">
                  <h2 className="font-semibold">Reviews</h2>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-sm font-medium text-emerald-400">Pros</p>
                      <ul className="mt-2 space-y-1 text-sm text-gray-300">
                        {vendor.review_summary.pros.map((p) => (
                          <li key={p}>+ {p}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-amber-400">Cons</p>
                      <ul className="mt-2 space-y-1 text-sm text-gray-300">
                        {vendor.review_summary.cons.map((c) => (
                          <li key={c}>− {c}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </section>
              </div>

              <div className="space-y-4">
                <div className="glass rounded-2xl p-6">
                  <h3 className="font-semibold">Contact</h3>
                  <div className="mt-4 space-y-2 text-sm text-gray-400">
                    <p className="flex items-center gap-2"><Phone className="h-4 w-4" /> {vendor.phone}</p>
                    <p className="flex items-center gap-2"><Mail className="h-4 w-4" /> {vendor.email}</p>
                    <p className="flex items-center gap-2"><MapPin className="h-4 w-4" /> {vendor.address || vendor.city}</p>
                  </div>
                  <div className="mt-4 flex flex-col gap-2">
                    <a
                      href={`https://wa.me/91${(vendor.whatsapp_number || vendor.phone).replace(/\D/g, "").slice(-10)}`}
                      target="_blank"
                      rel="noreferrer"
                      className={cn(buttonVariants())}
                    >
                      <MessageCircle className="h-4 w-4" /> WhatsApp
                    </a>
                    {mapsUrl && (
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className={cn(buttonVariants({ variant: "secondary" }))}
                      >
                        <Navigation className="h-4 w-4" /> Directions
                      </a>
                    )}
                    <Button variant="secondary" onClick={() => favoriteMutation.mutate()}>
                      <Heart className="h-4 w-4" /> {vendor.is_favorited ? "Saved" : "Save vendor"}
                    </Button>
                    <Button variant="secondary" onClick={() => setShowBooking(!showBooking)}>
                      Request quote
                    </Button>
                  </div>
                </div>

                <div className="glass rounded-2xl p-6">
                  <h3 className="font-semibold">BYOH Smart Score</h3>
                  <p className="mt-2 text-3xl font-bold text-violet-400">{vendor.smart_score.overall.toFixed(0)}</p>
                  <div className="mt-4 space-y-1 text-xs text-gray-400">
                    {Object.entries(vendor.smart_score)
                      .filter(([k]) => k !== "overall")
                      .map(([k, v]) => (
                        <div key={k} className="flex justify-between">
                          <span className="capitalize">{k.replace(/_/g, " ")}</span>
                          <span>{Number(v).toFixed(0)}</span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>

            {showBooking && (
              <div className="mt-6 glass rounded-2xl p-6">
                <h3 className="font-semibold">Request Quote</h3>
                <Textarea
                  className="mt-3"
                  placeholder="Describe your requirement…"
                  value={bookingMessage}
                  onChange={(e) => setBookingMessage(e.target.value)}
                />
                {projects?.items.length === 0 ? (
                  <Link href="/projects/new">
                    <Button className="mt-3" size="sm">Create project first</Button>
                  </Link>
                ) : (
                  <Button
                    className="mt-3"
                    disabled={bookingMutation.isPending}
                    onClick={() => bookingMutation.mutate(1)}
                  >
                    Send request
                  </Button>
                )}
              </div>
            )}
          </FadeIn>
        </div>
      </main>
      <Footer />
    </>
  );
}
