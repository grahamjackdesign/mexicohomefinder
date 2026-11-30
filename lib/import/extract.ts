import { fetchText } from './safe-fetch';
import { askClaudeJson } from './claude';
import { renderHtml, renderAvailable } from './render';
import { getStateNames, getMunicipalitiesByState } from '@/lib/locations';

const IMG_BAD = /(logo|icon|favicon|sprite|avatar|placeholder|loader|spinner|pixel|blank|whatsapp|facebook|instagram|youtube|badge|flag|arrow|banner|header|footer|marker|pin\.)/i;

function decode(s: string) {
  return s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

function metaContent(html: string, prop: string): string {
  const re = new RegExp(`<meta[^>]+(?:property|name)=["']${prop}["'][^>]*>`, 'i');
  const tag = html.match(re)?.[0] || '';
  return decode(tag.match(/content=["']([^"']*)["']/i)?.[1] || '');
}

function bestFromSrcset(srcset: string): string {
  const parts = srcset.split(',').map((p) => p.trim().split(/\s+/));
  parts.sort((a, b) => parseInt(b[1] || '0') - parseInt(a[1] || '0'));
  return parts[0]?.[0] || '';
}

function imageCandidates(html: string, base: URL): string[] {
  const found: string[] = [];
  const push = (raw?: string) => {
    if (!raw || raw.startsWith('data:')) return;
    try {
      const u = new URL(decode(raw.trim()), base);
      // WordPress thumbnails: foo-300x200.jpg -> foo.jpg (the original)
      if (u.pathname.includes('/wp-content/')) u.pathname = u.pathname.replace(/-\d{2,4}x\d{2,4}(\.\w+)$/, '$1');
      found.push(u.toString());
    } catch {}
  };
  push(metaContent(html, 'og:image'));
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    const tag = m[0];
    const srcset = tag.match(/(?:data-srcset|srcset)=["']([^"']+)["']/i)?.[1];
    if (srcset) push(bestFromSrcset(srcset));
    push(tag.match(/(?:data-src|data-lazy-src|data-original)=["']([^"']+)["']/i)?.[1]);
    push(tag.match(/\ssrc=["']([^"']+)["']/i)?.[1]);
  }
  for (const m of html.matchAll(/href=["']([^"']+\.(?:jpe?g|png|webp)(?:\?[^"']*)?)["']/gi)) push(m[1]);
  for (const m of html.matchAll(/url\(["']?([^"')]+\.(?:jpe?g|png|webp)[^"')]*)["']?\)/gi)) push(m[1]);
  for (const m of html.matchAll(/"(?:image|contentUrl|photo)"\s*:\s*"([^"]+)"/gi)) push(m[1].replace(/\\\//g, '/'));

  const seen = new Set<string>();
  return found
    .filter((u) => /\.(jpe?g|png|webp)(\?|$)/i.test(u) && !IMG_BAD.test(u))
    .filter((u) => (seen.has(u) ? false : (seen.add(u), true)))
    .slice(0, 80);
}

function pageText(html: string): string {
  const jsonld = Array.from(html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi))
    .map((m) => m[1].trim())
    .join('\n')
    .slice(0, 6000);
  const body = decode(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
      .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
      .replace(/<(br|\/p|\/div|\/li|\/h\d|\/tr)\b[^>]*>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim()
    .slice(0, 12000);
  return `TITLE: ${decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '')}\nOG_DESCRIPTION: ${metaContent(html, 'og:description')}\nJSON_LD:\n${jsonld}\n\nPAGE_TEXT:\n${body}`;
}

export type Extracted = {
  isListing: boolean;
  title: string;
  description: string;
  listingType: 'sale' | 'rent';
  category: string;
  price: number | null;
  currency: 'USD' | 'MXN';
  bedrooms: number | null;
  bathrooms: number | null;
  builtArea: number | null;
  lotArea: number | null;
  state: string | null;
  municipality: string | null;
  neighborhood: string | null;
  address: string | null;
  parking: number | null;
  pool: boolean;
  ac: boolean;
  pets: boolean;
  yearBuilt: number | null;
  amenities: string[];
  photoIndexes: number[];
};

const CATS = ['house', 'condo', 'apartment', 'land', 'townhouse', 'villa'];
const AMEN = ['spa', 'jacuzzi', 'gym', 'sauna', 'elevator', 'laundry', 'storage', 'bbq_area', 'playground', 'reception', 'restaurant'];

function canon(v: unknown, list: string[]): string | null {
  if (typeof v !== 'string' || !v.trim()) return null;
  const n = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  return list.find((x) => n(x) === n(v)) || null;
}

export async function extractListing(url: string): Promise<{ row: Record<string, any>; photoUrls: string[]; warnings: string[] }> {
  const page = await fetchText(url, { maxBytes: 3_000_000 });
  if (!page.ok) throw new Error(`Page returned HTTP ${page.status}${page.status === 403 ? ' (the site blocks automated access)' : ''}`);
  let html = page.text;
  const base = new URL(page.finalUrl);
  let text = pageText(html);
  let imgs = imageCandidates(html, base);
  const warnings: string[] = [];

  // Pages that load their listing with JavaScript arrive as an empty shell ("Loading property..."): render them in a real browser.
  const shell = /loading (the )?(property|listing)|loading\.\.\./i.test(text) || text.length < 1500;
  if (shell && renderAvailable()) {
    try {
      html = await renderHtml(page.finalUrl);
      text = pageText(html);
      imgs = imageCandidates(html, base);
      warnings.push('Rendered in a browser (the page loads its content with JavaScript).');
    } catch (e: any) {
      warnings.push(`Browser rendering failed: ${e?.message || 'unknown error'}`);
    }
  } else if (text.length < 600) {
    warnings.push('Very little text found: the page may load its content with JavaScript.');
  }

  const states = getStateNames();
  const system = `You extract one real estate listing from a web page of a Mexican agency. Reply with ONLY a JSON object, no commentary.
Never invent values: use null when the page does not say. Keep the original language of the description (Spanish or English) but clean it: remove agent contact details, phone numbers, "contact us" boilerplate, and other listings.
Schema: {"isListing": boolean (false if this page is not a single property), "title": string, "description": string, "listingType": "sale"|"rent", "category": one of ${JSON.stringify(CATS)}, "price": number|null (plain number, no separators; for rent the monthly price), "currency": "USD"|"MXN", "bedrooms": number|null, "bathrooms": number|null (half baths count as .5), "builtArea": number|null (m2), "lotArea": number|null (m2), "state": string|null, "municipality": string|null, "neighborhood": string|null, "address": string|null, "parking": 0|1|2|3|4|null (0 none, 1 off-street, 2 on-street, 3 garage, 4 covered), "pool": boolean, "ac": boolean, "pets": boolean, "yearBuilt": number|null, "amenities": subset of ${JSON.stringify(AMEN)}, "photoIndexes": [numbers]}
States must be one of: ${JSON.stringify(states)}.
photoIndexes = indexes (from the IMAGES list) of the photos of THIS property only, in display order. Exclude logos, agent portraits, banners, maps, and thumbnails of other/related properties. Prefer images sharing the same folder or filename pattern as the main photo.`;
  const user = `${text}\n\nIMAGES:\n${imgs.map((u, i) => `${i}\t${u}`).join('\n')}`;

  const x = await askClaudeJson<Extracted>(system, user, 2500);
  if (!x.isListing) {
    const js = /loading (the )?(property|listing)|loading\.\.\./i.test(text) || warnings.length > 0;
    throw new Error(
      js
        ? 'This page loads its listing with JavaScript, so the importer cannot read it (it only sees an empty page). ' + (renderAvailable() ? 'Even the browser render found no listing on it.' : 'Set BROWSERLESS_API_KEY to enable browser rendering, or use the EasyBroker import.')
        : 'Not a single-property page'
    );
  }
  if (!x.title) throw new Error('No title found');

  const state = canon(x.state, states);
  const municipality = state ? canon(x.municipality, getMunicipalitiesByState(state).map((m) => m.name)) : null;
  if (!state) warnings.push('State not recognised: set it in the review.');
  else if (!municipality && x.municipality) warnings.push(`Municipality "${x.municipality}" is not in our list: set it in the review.`);
  if (!x.price) warnings.push('No price found.');

  const photoUrls = (x.photoIndexes || [])
    .map((i) => imgs[i])
    .filter(Boolean)
    .slice(0, 25);
  if (photoUrls.length < 4) warnings.push(`Only ${photoUrls.length} photos found (listings need at least 4).`);

  const has = (k: string) => (x.amenities || []).includes(k);
  const row = {
    title: String(x.title).slice(0, 200),
    description: x.description || null,
    listing_type: x.listingType === 'rent' ? 'rent' : 'sale',
    property_category: CATS.includes(x.category) ? x.category : 'house',
    price: x.price && x.price > 0 ? Math.round(x.price) : 0,
    currency: x.currency === 'MXN' ? 'MXN' : 'USD',
    bedrooms: x.bedrooms ?? null,
    bathrooms: x.bathrooms ?? null,
    sqft: x.builtArea ? Math.round(x.builtArea) : 0, // the form stores m² in this column
    lot_size: x.lotArea ? Math.round(x.lotArea) : 0,
    state,
    municipality,
    neighborhood: x.neighborhood || null,
    address: x.address || null,
    country: 'Mexico',
    parking: typeof x.parking === 'number' ? x.parking : 0,
    has_pool: !!x.pool,
    has_ac: !!x.ac,
    pets_allowed: !!x.pets,
    year_construction: x.yearBuilt || null,
    has_spa: has('spa'),
    has_jacuzzi: has('jacuzzi'),
    has_gym: has('gym'),
    has_sauna: has('sauna'),
    has_elevator: has('elevator'),
    has_laundry: has('laundry'),
    has_storage: has('storage'),
    has_bbq_area: has('bbq_area'),
    has_playground: has('playground'),
    has_reception: has('reception'),
    has_restaurant: has('restaurant'),
  };
  return { row, photoUrls, warnings };
}
