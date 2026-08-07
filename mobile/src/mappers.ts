import type { Vendor } from './types';

/** Normalize API vendor payloads into the mobile Vendor shape. */
export function mapVendor(raw: Record<string, unknown>): Vendor {
  const services = (raw.services as Array<{ category_name?: string }> | undefined) ?? [];
  const categoriesFromServices = services
    .map((s) => s.category_name)
    .filter((n): n is string => Boolean(n));
  const categories =
    (raw.categories as string[] | undefined)?.length
      ? (raw.categories as string[])
      : categoriesFromServices;

  return {
    id: Number(raw.id),
    business_name: String(raw.business_name ?? 'Vendor'),
    owner_name: String(raw.owner_name ?? ''),
    city: String(raw.city ?? ''),
    phone: String(raw.phone ?? ''),
    years_of_experience: Number(raw.years_of_experience ?? 0),
    rating: Number(raw.rating ?? 0),
    review_count: Number(raw.review_count ?? 0),
    price_range_min: Number(raw.price_range_min ?? 0),
    price_range_max: Number(raw.price_range_max ?? 0),
    bio: raw.bio ? String(raw.bio) : undefined,
    verification_status: (raw.verification_status as Vendor['verification_status']) ?? 'pending',
    categories,
    services: services as Vendor['services'],
  };
}
