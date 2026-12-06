import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { Resend } from 'resend';
import { supabaseAdmin } from '@/lib/supabase';
import { getAgent } from '@/lib/agent-auth';
import { isOurImageUrl, removeUnusedImages } from '@/lib/storage-cleanup';
import { ADMIN_EMAIL } from '@/lib/admin-email';
import { esc } from '@/lib/escape-html';

const resend = new Resend(process.env.RESEND_API_KEY);
const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://mexicohomefinder.com';
const MIN_PHOTOS = 4;

const AMENITIES = [
  'has_pool', 'has_ac', 'pets_allowed', 'has_spa', 'has_jacuzzi', 'has_gym', 'has_sauna',
  'has_24_7_security', 'has_reception', 'has_event_room', 'has_restaurant', 'has_pet_area',
  'has_playground', 'has_soccer_field', 'has_bbq_area', 'has_laundry', 'has_storage',
  'has_elevator', 'has_padel_court',
] as const;

const str = (max: number) => z.string().trim().max(max).default('');
const num = (max: number) => z.coerce.number().min(0).max(max).default(0);

// Whitelist of what an agent may change. Status, approval, visibility and ownership are never accepted from the client.
const schema = z.object({
  intent: z.enum(['save', 'draft', 'submit']).default('save'),
  title: z.string().trim().min(1).max(200),
  title_en: z.string().trim().max(200).optional(),
  description: str(10000),
  security: str(500),
  price: z.coerce.number().min(0).max(1e12),
  currency: z.string().trim().min(1).max(5),
  listing_type: z.enum(['sale', 'rent']),
  construction_stage: z.enum(['pre_sale', 'under_construction', 'ready']).nullable().default(null),
  delivery_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().default(null),
  property_category: str(50),
  bedrooms: num(1000),
  bathrooms: num(1000),
  sqft: num(1e9),
  lot_size: num(1e12),
  year_construction: z.number().int().min(1000).max(2200).nullable().default(null),
  address: str(300),
  neighborhood: str(150),
  municipality: str(100),
  state: str(100),
  country: str(100),
  latitude: z.number().min(-90).max(90).nullable().default(null),
  longitude: z.number().min(-180).max(180).nullable().default(null),
  images: z.array(z.string().max(2000)).max(60),
  parking: num(20),
  google_maps_link: str(1000),
  video_url: str(500),
  contact_name: str(150),
  contact_email: str(200),
  contact_phone: str(50),
  ...Object.fromEntries(AMENITIES.map((k) => [k, z.boolean().default(false)])),
});

function asText(v: unknown): string {
  if (v === null || v === undefined) return '';
  return String(v);
}
function clip(s: string, n = 200) {
  return s.length > n ? s.slice(0, n) + '…' : s;
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await getAgent(req);
  if (!ctx || !supabaseAdmin) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const { id } = await params;

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'invalid' }, { status: 400 }); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json({ error: 'invalid', message: `${issue?.path?.join('.') || 'form'}: ${issue?.message || 'invalid value'}` }, { status: 400 });
  }
  const d = parsed.data as Record<string, any>;

  // Ownership is enforced here, not in the browser.
  const { data: prop } = await supabaseAdmin
    .from('properties')
    .select('*')
    .eq('id', id)
    .eq('agent_user_id', ctx.agent.id)
    .maybeSingle();
  if (!prop) return NextResponse.json({ error: 'not_found' }, { status: 404 });

  // Photos must live in our storage (legacy URLs already on the listing are kept as they are).
  const oldImages: string[] = prop.images || [];
  const known = new Set(oldImages);
  const images: string[] = d.images;
  if (images.some((u) => !known.has(u) && !isOurImageUrl(u))) {
    return NextResponse.json({ error: 'invalid', message: 'images: unsupported photo URL' }, { status: 400 });
  }

  // A live listing stays live: edits never change status, approval or visibility.
  const live = prop.status === 'active' && prop.approval_status === 'approved';
  const intent: 'save' | 'draft' | 'submit' = live ? 'save' : d.intent === 'submit' ? 'submit' : 'draft';

  if ((live || intent === 'submit') && images.length < MIN_PHOTOS) {
    return NextResponse.json({ error: 'photos', message: `Please keep at least ${MIN_PHOTOS} photos on the listing.` }, { status: 400 });
  }

  const { intent: _intent, ...fields } = d;
  const update: Record<string, any> = { ...fields };
  // Empty English title means "none": the site falls back to the original title.
  if (update.title_en === '') update.title_en = null;
  if (!live) {
    update.status = intent === 'submit' ? 'pending' : 'draft';
    update.approval_status = intent === 'submit' ? 'pending' : 'draft';
  }

  // What changed (used for the admin email on live edits).
  const changes: { field: string; from: string; to: string }[] = [];
  for (const [k, v] of Object.entries(fields)) {
    if (k === 'images') continue;
    if (v === undefined) continue;
    const before = prop[k];
    // The form shows "ready to move in" for listings that never had a stage; that is not an edit worth reporting.
    if (k === 'construction_stage' && !before && v === 'ready') continue;
    if (k === 'title_en' && !before && !v) continue;
    const differs = typeof v === 'boolean' ? Boolean(before) !== v : asText(before) !== asText(v);
    if (differs) changes.push({ field: k, from: asText(before), to: asText(v) });
  }
  const removed = oldImages.filter((u) => !images.includes(u));
  const added = images.filter((u) => !known.has(u));
  const reordered = removed.length === 0 && added.length === 0 && images.some((u, i) => u !== oldImages[i]);

  if (live && changes.length === 0 && removed.length === 0 && added.length === 0 && !reordered) {
    return NextResponse.json({ ok: true, live, unchanged: true });
  }

  const { error } = await supabaseAdmin
    .from('properties')
    .update(update)
    .eq('id', id)
    .eq('agent_user_id', ctx.agent.id);
  if (error) {
    console.error('agent property update error:', error);
    return NextResponse.json({ error: 'generic', message: error.message }, { status: 500 });
  }

  if (removed.length) await removeUnusedImages(removed, id);

  if (live) {
    try {
      const rows = changes
        .map((c) => `<tr><td style="padding:4px 8px;border:1px solid #ddd"><strong>${esc(c.field)}</strong></td><td style="padding:4px 8px;border:1px solid #ddd">${esc(clip(c.from))}</td><td style="padding:4px 8px;border:1px solid #ddd">${esc(clip(c.to))}</td></tr>`)
        .join('');
      const photoNote = [added.length ? `${added.length} photo(s) added` : '', removed.length ? `${removed.length} photo(s) removed` : '', reordered ? 'photos reordered' : '']
        .filter(Boolean)
        .join(', ');
      await resend.emails.send({
        from: 'MexicoHomeFinder <contact@mexicohomefinder.com>',
        to: ADMIN_EMAIL,
        replyTo: ctx.agent.email,
        subject: `Listing edited by agent: ${prop.title}`.replace(/[\r\n]+/g, ' '),
        html: `<h2>A live listing was edited</h2>
<p><strong>${esc(d.title)}</strong> (<a href="${SITE}/properties/${esc(id)}">view on site</a>)<br/>Agent: ${esc(ctx.agent.name || '')} &lt;${esc(ctx.agent.email)}&gt;</p>
${rows ? `<table style="border-collapse:collapse;font-size:13px"><tr><th style="padding:4px 8px;border:1px solid #ddd">Field</th><th style="padding:4px 8px;border:1px solid #ddd">Before</th><th style="padding:4px 8px;border:1px solid #ddd">After</th></tr>${rows}</table>` : ''}
${photoNote ? `<p>Photos: ${esc(photoNote)}</p>` : ''}
<p>The listing stayed live. If something is wrong you can hide it in the admin panel.</p>`,
      });
    } catch (e) {
      console.error('agent edit notification error:', e);
    }
  }

  return NextResponse.json({ ok: true, live, status: update.status ?? prop.status });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await getAgent(req);
  if (!ctx || !supabaseAdmin) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const { id } = await params;

  const { data: prop } = await supabaseAdmin
    .from('properties')
    .select('id, images')
    .eq('id', id)
    .eq('agent_user_id', ctx.agent.id)
    .maybeSingle();
  if (!prop) return NextResponse.json({ error: 'not_found' }, { status: 404 });

  const { error } = await supabaseAdmin
    .from('properties')
    .delete()
    .eq('id', id)
    .eq('agent_user_id', ctx.agent.id);
  if (error) {
    console.error('agent property delete error:', error);
    return NextResponse.json({ error: 'generic', message: error.message }, { status: 409 });
  }

  await removeUnusedImages(prop.images || [], id);
  return NextResponse.json({ ok: true });
}
