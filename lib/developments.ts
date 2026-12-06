import { supabaseServer } from '@/lib/supabase';
import { excludeClosed } from '@/lib/listing-status';

export type Developer = {
  id: string;
  slug: string;
  name: string;
  legal_name: string | null;
  tagline: string | null;
  tagline_en: string | null;
  description: string | null;
  description_en: string | null;
  logo_url: string | null;
  hero_image_url: string | null;
  website_url: string | null;
  year_founded: number | null;
  hq_city: string | null;
  hq_state: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  contact_whatsapp: string | null;
  meta_title: string | null;
  meta_description: string | null;
  is_active: boolean;
  featured: boolean;
};

export type Development = {
  id: string;
  slug: string;
  name: string;
  developer_id: string | null;
  developer_name: string | null; // legacy free-text; use the developers row instead
  tagline: string | null;
  tagline_en: string | null;
  description: string | null;
  description_en: string | null;
  logo_url: string | null;
  hero_image_url: string | null;
  hero_video_url: string | null;
  gallery_images: string[] | null;
  amenities: string[] | null;
  address: string | null;
  city: string | null;
  state: string | null;
  latitude: number | null;
  longitude: number | null;
  map_embed_url: string | null;
  stage: DevelopmentStage | null;
  delivery_date: string | null;
  total_units: number | null;
  brochure_url: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  contact_whatsapp: string | null;
  meta_title: string | null;
  meta_description: string | null;
  is_active: boolean;
  featured: boolean;
};

export * from './development-stages';
import type { DevelopmentStage, UnitStage } from './development-stages';
import { UNIT_STAGES, formatMonthYear } from './development-stages';

// Same rule the database enforces on developers.slug; used to validate before writing.
export const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// The public site shows English where an English version exists (same convention as properties).
export const localised = (en?: string | null, base?: string | null) => en?.trim() || base?.trim() || '';

export const formatDelivery = (date: string | null) => formatMonthYear(date, 'long');

/**
 * Units of a development that are publicly live. Mirrors the rules on /properties:
 * active, switched on for MHF, and not Sold / Rented.
 */
export async function getLiveUnits(developmentIds: string[], limit = 300) {
  if (developmentIds.length === 0) return [];
  const { data } = await excludeClosed(
    supabaseServer
      .from('properties')
      .select('*')
      .in('development_id', developmentIds)
      .eq('status', 'active')
      .eq('show_on_mhf', true)
      .order('featured', { ascending: false })
      .order('price_usd', { ascending: true, nullsFirst: false })
  ).limit(limit);
  return (data || []).map((p: any) => ({
    ...p,
    title: p.title_en || p.title,
    description: p.description_en || p.description,
  }));
}

export type UnitSummary = { count: number; fromUsd: number | null; fromMxn: number | null; stages: Partial<Record<UnitStage, number>> };

export function summariseUnits(units: { development_id?: string | null; price_usd?: number | null; price_mxn?: number | null; construction_stage?: string | null }[]) {
  const byDev = new Map<string, UnitSummary>();
  for (const u of units) {
    if (!u.development_id) continue;
    const s = byDev.get(u.development_id) || { count: 0, fromUsd: null, fromMxn: null, stages: {} };
    const st = u.construction_stage as UnitStage | null | undefined;
    if (st && (UNIT_STAGES as string[]).includes(st)) s.stages[st] = (s.stages[st] || 0) + 1;
    s.count += 1;
    const usd = u.price_usd != null ? Number(u.price_usd) : null;
    const mxn = u.price_mxn != null ? Number(u.price_mxn) : null;
    if (usd && (s.fromUsd === null || usd < s.fromUsd)) s.fromUsd = usd;
    if (mxn && (s.fromMxn === null || mxn < s.fromMxn)) s.fromMxn = mxn;
    byDev.set(u.development_id, s);
  }
  return byDev;
}

export const fmtMoney = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

/** Lean version of getLiveUnits for index pages: just what's needed for counts and "from" prices. */
export async function getUnitSummaries(developmentIds: string[]) {
  if (developmentIds.length === 0) return new Map<string, UnitSummary>();
  const { data } = await excludeClosed(
    supabaseServer
      .from('properties')
      .select('development_id, price_usd, price_mxn, construction_stage')
      .in('development_id', developmentIds)
      .eq('status', 'active')
      .eq('show_on_mhf', true)
  ).limit(5000);
  return summariseUnits((data as any[]) || []);
}

type ContactSource = { contact_email?: string | null; contact_phone?: string | null; contact_whatsapp?: string | null };

/** A development's own contact details, falling back to its developer's, field by field. */
export function contactFor(development: ContactSource | null, developer: ContactSource | null) {
  const pick = (k: keyof ContactSource) => development?.[k]?.trim() || developer?.[k]?.trim() || null;
  return { email: pick('contact_email'), phone: pick('contact_phone'), whatsapp: pick('contact_whatsapp') };
}

/** Only Google Maps embeds are rendered in an iframe; anything else an admin pastes is ignored. */
export function safeMapEmbed(url?: string | null): string | null {
  if (!url) return null;
  return /^https:\/\/www\.google\.com\/maps\/embed\?/.test(url.trim()) ? url.trim() : null;
}

/** JSON for a <script type="application/ld+json"> tag. Escapes "<" so stored text can't close the tag. */
export const jsonLdString = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://mexicohomefinder.com';

/** Stages present among a development's live homes, in display order (ready first). */
export const stagesPresent = (summary?: UnitSummary): UnitStage[] => UNIT_STAGES.filter((st) => (summary?.stages[st] || 0) > 0);
