import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabase';
import { requireAdmin } from '@/lib/admin-auth';
import { LISTING_STATUSES, allowedStatuses, type ListingStatus } from '@/lib/listing-status';
import { sanitizeRichHtml, richTextIsEmpty } from '@/lib/rich-text-server';

const AMENITY_KEYS = [
  'has_pool', 'has_ac', 'pets_allowed', 'is_furnished', 'has_spa', 'has_jacuzzi', 'has_gym', 'has_sauna',
  'has_24_7_security', 'has_reception', 'has_event_room', 'has_restaurant', 'has_pet_area',
  'has_playground', 'has_soccer_field', 'has_bbq_area', 'has_laundry', 'has_storage',
  'has_elevator', 'has_padel_court', 'has_covered_parking',
] as const;

// Whitelist of what an admin may change from the quick-edit form. Every field is optional:
// the form sends only what changed. Visibility / approval / ownership are never accepted here.
const schema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(1).max(200).optional(),
  title_en: z.string().trim().max(200).optional(),
  description: z.string().max(20000).optional(),
  description_en: z.string().max(20000).optional(),
  // Formatted version of description_en. Must be sent together with description_en (its plain text).
  description_rich: z.string().max(60000).optional(),
  // Photo order. Must be exactly the listing's current photos, only reordered.
  images: z.array(z.string().min(1).max(2000)).max(300).optional(),
  price: z.coerce.number().min(0).max(1e12).optional(),
  currency: z.enum(['USD', 'MXN']).optional(),
  listing_status: z.enum(LISTING_STATUSES).optional(),
  construction_stage: z.enum(['pre_sale', 'under_construction', 'ready']).nullable().optional(),
  delivery_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  bedrooms: z.coerce.number().int().min(0).max(1000).optional(),
  bathrooms: z.coerce.number().min(0).max(1000).optional(),
  sqft: z.coerce.number().int().min(0).max(1e9).optional(),
  parking: z.string().trim().max(20).optional(),
  contact_name: z.string().trim().max(150).optional(),
  contact_email: z.union([z.literal(''), z.string().trim().email().max(200)]).optional(),
  contact_phone: z.string().trim().max(50).optional(),
  contact_whatsapp: z.boolean().optional(),
  ...Object.fromEntries(AMENITY_KEYS.map((k) => [k, z.boolean().optional()])),
});

export async function POST(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  if (!supabaseAdmin) return NextResponse.json({ error: 'Server error' }, { status: 500 });

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json({ error: `${issue?.path?.join('.') || 'form'}: ${issue?.message || 'invalid value'}` }, { status: 400 });
  }
  const { id, ...fields } = parsed.data as { id: string } & Record<string, any>;

  const { data: prop } = await supabaseAdmin.from('properties').select('listing_type, images').eq('id', id).maybeSingle();
  if (!prop) return NextResponse.json({ error: 'Property not found' }, { status: 404 });

  if (fields.images) {
    const current: string[] = Array.isArray(prop.images) ? prop.images : [];
    const a = [...fields.images].sort();
    const b = [...current].sort();
    if (a.length !== b.length || a.some((u, i) => u !== b[i])) {
      return NextResponse.json({ error: 'images: photos can only be reordered here, not added or removed' }, { status: 400 });
    }
  }
  if (fields.description_rich !== undefined && fields.description_en === undefined) {
    return NextResponse.json({ error: 'description_rich: send description_en with it' }, { status: 400 });
  }

  if (fields.listing_status && !allowedStatuses(prop.listing_type).includes(fields.listing_status as ListingStatus)) {
    return NextResponse.json({ error: 'Status not allowed for this listing type' }, { status: 400 });
  }

  const update: Record<string, any> = { ...fields };
  // Empty English description / email means "none": fall back to the original text / the admin address.
  if (update.description_en === '') update.description_en = null;
  if (update.title_en === '') update.title_en = null;
  if ('description_rich' in update) {
    const html = update.description_rich ? sanitizeRichHtml(update.description_rich) : '';
    if (!html || richTextIsEmpty(html) || update.description_en === null) {
      update.description_rich = null;
      update.description_rich_plain = null;
    } else {
      update.description_rich = html;
      update.description_rich_plain = update.description_en; // lets the site tell if the rich copy has gone stale
    }
  }
  if (update.contact_email === '') update.contact_email = null;
  if (Object.keys(update).length === 0) return NextResponse.json({ ok: true, property: null });

  const { data, error } = await supabaseAdmin.from('properties').update(update).eq('id', id).select('*').single();
  if (error) {
    console.error('admin quick-edit error:', error);
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json({ ok: true, property: data });
}
