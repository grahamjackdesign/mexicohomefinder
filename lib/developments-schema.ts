import { z } from 'zod';
import { SLUG_RE, STAGES } from '@/lib/developments';

// Forms send '' for blank fields; the database wants NULL.
const blank = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? null : v);

const text = (max: number) => z.preprocess(blank, z.string().trim().max(max).nullable()).optional();
const longText = (max = 20000) => text(max);
const email = z.preprocess(blank, z.string().trim().email().max(200).nullable()).optional();
const int = (min: number, max: number) => z.preprocess(blank, z.coerce.number().int().min(min).max(max).nullable()).optional();
const num = (min: number, max: number) => z.preprocess(blank, z.coerce.number().min(min).max(max).nullable()).optional();
const date = z.preprocess(blank, z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD').nullable()).optional();
const color = z.preprocess(blank, z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a hex colour like #2C5F2D').nullable()).optional();

// Image / media URLs: absolute https or a path on this site. (Never javascript: etc.)
const assetUrl = z
  .preprocess(blank, z.string().trim().max(2000).regex(/^(https?:\/\/|\/)/i, 'Must start with https:// or /').nullable())
  .optional();
// Links that are rendered as <a href>: absolute http(s) only.
const linkUrl = z
  .preprocess(blank, z.string().trim().max(2000).regex(/^https?:\/\//i, 'Must start with https://').nullable())
  .optional();

const slug = z.string().trim().toLowerCase().min(1).max(80).regex(SLUG_RE, 'Lowercase letters, numbers and single hyphens only');

export const developerSchema = z.object({
  slug,
  name: z.string().trim().min(1).max(200),
  legal_name: text(200),
  tagline: text(300),
  tagline_en: text(300),
  description: longText(),
  description_en: longText(),
  logo_url: assetUrl,
  hero_image_url: assetUrl,
  website_url: linkUrl,
  year_founded: int(1800, 2100),
  hq_city: text(100),
  hq_state: text(100),
  contact_email: email,
  contact_phone: text(50),
  contact_whatsapp: text(30),
  meta_title: text(200),
  meta_description: text(400),
  is_active: z.boolean().optional(),
  featured: z.boolean().optional(),
});

export const developmentSchema = z.object({
  slug,
  name: z.string().trim().min(1).max(200),
  developer_id: z.preprocess(blank, z.string().uuid().nullable()).optional(),
  tagline: text(300),
  tagline_en: text(300),
  description: longText(),
  description_en: longText(),
  stage: z.preprocess(blank, z.enum(STAGES as [string, ...string[]]).nullable()).optional(),
  delivery_date: date,
  total_units: int(0, 100000),
  brochure_url: linkUrl,
  primary_color: color,
  secondary_color: color,
  logo_url: assetUrl,
  hero_image_url: assetUrl,
  hero_video_url: assetUrl,
  gallery_images: z.array(z.string().trim().max(2000).regex(/^(https?:\/\/|\/)/i)).max(40).optional(),
  amenities: z.array(z.string().trim().min(1).max(120)).max(80).optional(),
  address: text(300),
  city: text(100),
  state: text(100),
  map_embed_url: assetUrl,
  latitude: num(-90, 90),
  longitude: num(-180, 180),
  contact_email: email,
  contact_phone: text(50),
  contact_whatsapp: text(30),
  meta_title: text(200),
  meta_description: text(400),
  is_active: z.boolean().optional(),
  featured: z.boolean().optional(),
});

export type ParseResult<T> = { ok: true; data: T } | { ok: false; error: string };

export function parse<T>(schema: z.ZodType<T>, input: unknown): ParseResult<T> {
  const r = schema.safeParse(input);
  if (r.success) return { ok: true, data: r.data };
  const first = r.error.issues[0];
  const path = first?.path?.join('.');
  return { ok: false, error: `${path ? `${path}: ` : ''}${first?.message || 'Invalid input'}` };
}

/** Postgres error -> friendly message + status. */
export function dbError(error: { code?: string; message: string }) {
  if (error.code === '23505') return { status: 409, message: 'That slug is already in use.' };
  if (error.code === '23503') return { status: 400, message: 'A linked record does not exist.' };
  if (error.code === '23514') return { status: 400, message: 'A value is outside its allowed range.' };
  return { status: 500, message: error.message };
}
