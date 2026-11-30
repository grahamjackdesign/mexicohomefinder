import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { requireAdmin } from '@/lib/admin-auth';
import { extractListing } from '@/lib/import/extract';
import { safeFetch } from '@/lib/import/safe-fetch';

export const maxDuration = 60;

const EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/jpg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

// Imports ONE listing page into a hidden draft owned by the agent.
export async function POST(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  if (!supabaseAdmin) return NextResponse.json({ error: 'Server error' }, { status: 500 });

  const { signupId, url } = await req.json();
  const { data: signup } = await supabaseAdmin
    .from('agency_signups')
    .select('id, first_name, last_name, email, phone, website_url, agent_user_id, consent_import')
    .eq('id', signupId)
    .single();
  if (!signup || !signup.consent_import) return NextResponse.json({ error: 'No import consent on record' }, { status: 400 });
  if (!signup.agent_user_id) return NextResponse.json({ error: 'This signup has no agent account yet' }, { status: 400 });

  // Only pages on the agent's own website
  try {
    const a = new URL(url).hostname.replace(/^www\./, '');
    const b = new URL(signup.website_url).hostname.replace(/^www\./, '');
    if (!(a === b || a.endsWith('.' + b))) return NextResponse.json({ error: 'URL is not on the agent website' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'Bad URL' }, { status: 400 });
  }

  const { data: existing } = await supabaseAdmin
    .from('properties')
    .select('id')
    .eq('agent_user_id', signup.agent_user_id)
    .eq('source_url', url)
    .maybeSingle();
  if (existing) return NextResponse.json({ skipped: true, id: existing.id });

  try {
    const { row, photoUrls, warnings } = await extractListing(url);

    // Copy photos into our own storage (the agent's site may change or block hotlinking)
    const images: string[] = [];
    const stamp = Date.now();
    for (let start = 0; start < photoUrls.length; start += 5) {
      const batch = photoUrls.slice(start, start + 5);
      const results = await Promise.all(
        batch.map(async (pu, j) => {
          try {
            const r = await safeFetch(pu, { accept: 'image/*', maxBytes: 8_000_000, timeoutMs: 15000 });
            const type = r.contentType.split(';')[0].trim().toLowerCase();
            if (!r.ok || !EXT[type] || r.buffer.length < 15_000) return null;
            const path = `imports/${signup.agent_user_id}/${stamp}_${start + j}.${EXT[type]}`;
            const { error } = await supabaseAdmin!.storage.from('properties').upload(path, r.buffer, { contentType: type, cacheControl: '31536000', upsert: false });
            if (error) return null;
            return supabaseAdmin!.storage.from('properties').getPublicUrl(path).data.publicUrl;
          } catch {
            return null;
          }
        })
      );
      results.forEach((u) => u && images.push(u));
    }
    if (images.length < 4 && !warnings.some((w) => w.startsWith('Only'))) warnings.push(`Only ${images.length} photos could be copied.`);

    const { data, error } = await supabaseAdmin
      .from('properties')
      .insert({
        ...row,
        images,
        agent_user_id: signup.agent_user_id,
        site: 'mexico-home-finder',
        approval_status: 'draft',
        status: 'draft',
        show_on_mhf: false,
        source: 'import',
        source_url: url,
        contact_name: `${signup.first_name} ${signup.last_name}`,
        contact_email: signup.email,
        contact_phone: signup.phone,
      })
      .select('id, title')
      .single();
    if (error) {
      console.error('import insert error:', error);
      return NextResponse.json({ error: `Could not save: ${error.message}` }, { status: 500 });
    }
    return NextResponse.json({ id: data.id, title: data.title, photos: images.length, warnings });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Import failed' }, { status: 422 });
  }
}
