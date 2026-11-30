import { getStateNames, getMunicipalitiesByState } from '@/lib/locations';

// EasyBroker API (https://dev.easybroker.com). The key goes in the X-Authorization header, server side only.
// The host is fixed, so there is no user-controlled URL to fetch.
const BASE = 'https://api.easybroker.com/v1';
const CATS = ['house', 'condo', 'apartment', 'land', 'townhouse', 'villa'];

async function eb(key: string, path: string): Promise<any> {
  const res = await fetch(`${BASE}${path}`, { headers: { 'X-Authorization': key, accept: 'application/json' }, cache: 'no-store' });
  if (res.status === 401) throw new Error('EasyBroker rejected the API key (401). Check the key and that it is for the production account.');
  if (res.status === 404) throw new Error('Listing not found in EasyBroker (404).');
  if (res.status === 429) throw new Error('EasyBroker rate limit reached. Wait a moment and try again.');
  if (!res.ok) throw new Error(`EasyBroker error ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

export type EbListItem = { id: string; title: string; type: string; operation: string; price: string; location: string; url: string | null };

// All published listings in the account (paged, 50 at a time, capped at 2,000).
export async function listEasyBroker(key: string): Promise<EbListItem[]> {
  const out: EbListItem[] = [];
  for (let page = 1; page <= 40; page++) {
    const data = await eb(key, `/properties?page=${page}&limit=50`);
    for (const p of data.content || []) {
      const op = (p.operations || [])[0];
      out.push({
        id: p.public_id,
        title: p.title || p.public_id,
        type: p.property_type || '',
        operation: op?.type || '',
        price: op?.formatted_amount || '',
        location: typeof p.location === 'string' ? p.location : p.location?.name || '',
      });
    }
    if (!data.pagination?.next_page) break;
  }
  return out;
}

const n = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const canon = (v: string | null | undefined, list: string[]) => (v ? list.find((x) => n(x) === n(v)) || null : null);

function category(t: string): string {
  const s = n(t || '');
  if (/land|lot|terreno|rancho|lote/.test(s)) return 'land';
  if (/town/.test(s)) return 'townhouse';
  if (/villa/.test(s)) return 'villa';
  if (/condo/.test(s)) return 'condo';
  if (/apart|departamento|depto|penthouse|loft|studio|estudio/.test(s)) return 'apartment';
  return 'house';
}

function plainText(s: string | null | undefined): string | null {
  if (!s) return null;
  return s
    .replace(/<(br|\/p|\/div|\/li)\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/\n{3,}/g, '\n\n')
    .trim() || null;
}

export async function fetchEasyBrokerListing(key: string, publicId: string) {
  const p = await eb(key, `/properties/${encodeURIComponent(publicId)}`);
  const warnings: string[] = [];
  const states = getStateNames();

  // Operation: prefer sale, then rental
  const ops: any[] = p.operations || [];
  const sale = ops.find((o) => o.type === 'sale');
  const rental = ops.find((o) => o.type === 'rental' || o.type === 'temporary_rental');
  const op = sale || rental;
  if (sale && rental) warnings.push('Listed for both sale and rent: imported as sale.');
  if (op?.type === 'temporary_rental') warnings.push(`Temporary rental (${op.period || 'period unknown'}): check the price is monthly.`);
  if (op?.unit && op.unit !== 'total') warnings.push(`Price is per ${op.unit.replace('_', ' ')}, not the total: fix the price.`);
  const currency = op?.currency === 'MXN' ? 'MXN' : 'USD';
  if (op && op.currency && !['MXN', 'USD'].includes(op.currency)) warnings.push(`Currency ${op.currency} is not supported: set the price in MXN or USD.`);
  let price = op?.amount && op.amount > 0 && ['MXN', 'USD'].includes(op.currency || 'USD') ? Math.round(op.amount) : 0;
  if (p.show_prices === false) warnings.push('The agency hides the price in EasyBroker: set it.');
  if (!price) warnings.push('No price found.');

  // location.name is "Neighbourhood, City, State"
  const parts = String(p.location?.name || '').split(',').map((x: string) => x.trim()).filter(Boolean);
  let state: string | null = null;
  let municipality: string | null = null;
  let neighborhood: string | null = null;
  if (parts.length) {
    state = canon(parts[parts.length - 1], states);
    if (state && parts.length >= 2) {
      municipality = canon(parts[parts.length - 2], getMunicipalitiesByState(state).map((m) => m.name));
      if (parts.length >= 3) neighborhood = parts.slice(0, parts.length - 2).join(', ');
      else if (!municipality) neighborhood = parts[0];
    }
  }
  if (!state) warnings.push(`State not recognised ("${p.location?.name || ''}"): set it in the review.`);
  else if (!municipality) warnings.push(`Municipality not matched ("${p.location?.name || ''}"): set it in the review.`);

  // Features -> our flags
  const feats: string[] = (p.features || []).map((f: any) => n(String(f?.name || '')));
  const has = (re: RegExp) => feats.some((f) => re.test(f));

  const half = Number(p.half_bathrooms) || 0;
  const baths = p.bathrooms != null ? Number(p.bathrooms) + half * 0.5 : half ? half * 0.5 : null;
  const age = typeof p.age === 'number' ? new Date().getFullYear() - p.age : null;

  const photoUrls: string[] = (p.images || []).map((i: any) => i?.url).filter(Boolean).slice(0, 25);
  if (photoUrls.length < 4) warnings.push(`Only ${photoUrls.length} photos in EasyBroker (listings need at least 4).`);

  const lat = Number(p.location?.latitude);
  const lng = Number(p.location?.longitude);

  const row: Record<string, any> = {
    title: String(p.title || publicId).slice(0, 200),
    description: plainText(p.description), // the public description only, never private_description
    listing_type: op?.type === 'sale' ? 'sale' : 'rent',
    property_category: CATS.includes(category(p.property_type)) ? category(p.property_type) : 'house',
    price,
    currency,
    bedrooms: p.bedrooms ?? null,
    bathrooms: baths,
    sqft: p.construction_size ? Math.round(p.construction_size) : 0,
    lot_size: p.lot_size ? Math.round(p.lot_size) : 0,
    state,
    municipality,
    neighborhood,
    address: p.location?.street || null,
    country: 'Mexico',
    parking: Number(p.parking_spaces) > 0 ? 1 : 0,
    has_pool: has(/pool|alberca|piscina/),
    has_ac: has(/air cond|aire acondicionado|a\/c/),
    pets_allowed: has(/\bpets?\b|mascota/),
    year_construction: age && age > 1800 ? age : null,
    has_spa: has(/\bspa\b/),
    has_jacuzzi: has(/jacuzzi/),
    has_gym: has(/gym|gimnasio/),
    has_sauna: has(/sauna/),
    has_elevator: has(/elevator|elevador|ascensor/),
    has_laundry: has(/laundry|lavander/),
    has_storage: has(/storage|bodega/),
    has_bbq_area: has(/bbq|asador|parrilla|barbacoa/),
    has_playground: has(/playground|juegos infantiles/),
    has_reception: has(/reception|recepci/),
    has_restaurant: has(/restaurant/),
  };
  if (Number.isFinite(lat) && Number.isFinite(lng) && p.location?.latitude != null && p.location?.longitude != null) {
    row.latitude = lat;
    row.longitude = lng;
  } else {
    warnings.push('No map coordinates in EasyBroker: this listing will not appear on the map.');
  }

  return { row, photoUrls, warnings, sourceUrl: `easybroker:${publicId}` };
}
