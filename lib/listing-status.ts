// AMPI-style market statuses. Stored in properties.listing_status (NULL = derive from listing_type).
// Not the same as properties.status, which controls draft/pending/live visibility.
export const LISTING_STATUSES = ['for_sale', 'price_reduction', 'under_contract', 'sold', 'for_rent', 'rented'] as const;
export type ListingStatus = (typeof LISTING_STATUSES)[number];
type ListingType = 'sale' | 'rent';

export const STATUS_LABELS: Record<'en' | 'es', Record<ListingStatus, string>> = {
  en: { for_sale: 'For Sale', price_reduction: 'Price Reduction', under_contract: 'Under Contract', sold: 'Sold', for_rent: 'For Rent', rented: 'Rented' },
  es: { for_sale: 'En venta', price_reduction: 'Precio reducido', under_contract: 'En contrato', sold: 'Vendida', for_rent: 'En renta', rented: 'Rentada' },
};

export function effectiveStatus(p: { listing_status?: string | null; listing_type?: string | null }): ListingStatus {
  const s = p.listing_status as ListingStatus | null | undefined;
  if (s && (LISTING_STATUSES as readonly string[]).includes(s)) return s;
  return p.listing_type === 'rent' ? 'for_rent' : 'for_sale';
}

// What an agent may pick for a listing of this type.
export function allowedStatuses(listingType?: string | null): ListingStatus[] {
  return listingType === 'rent'
    ? ['for_rent', 'price_reduction', 'under_contract', 'rented']
    : ['for_sale', 'price_reduction', 'under_contract', 'sold'];
}

export const isClosed = (s: ListingStatus) => s === 'sold' || s === 'rented';

// Tailwind background for non-default statuses (for_sale / for_rent keep each page's existing colours).
export function statusColour(s: ListingStatus): string | null {
  switch (s) {
    case 'price_reduction': return 'bg-amber-600';
    case 'under_contract': return 'bg-sky-700';
    case 'sold':
    case 'rented': return 'bg-gray-700';
    default: return null;
  }
}

// Public queries: hide Sold / Rented. NULL (= for sale / for rent) must stay visible,
// which a plain `.not('listing_status','in',...)` would wrongly drop.
export function excludeClosed<T extends { or: (filters: string) => T }>(query: T): T {
  return query.or('listing_status.is.null,listing_status.not.in.(sold,rented)');
}
