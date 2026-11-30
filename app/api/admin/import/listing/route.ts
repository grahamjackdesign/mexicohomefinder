import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { requireAdmin } from '@/lib/admin-auth';
import { extractListing } from '@/lib/import/extract';
import { saveImportedDraft } from '@/lib/import/save';

export const maxDuration = 60;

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

    const saved = await saveImportedDraft(signup as any, row, photoUrls, warnings, url);
    if (!saved.ok) return NextResponse.json({ error: saved.error }, { status: 500 });
    return NextResponse.json({ id: saved.id, title: saved.title, photos: saved.photos, warnings: saved.warnings });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Import failed' }, { status: 422 });
  }
}
