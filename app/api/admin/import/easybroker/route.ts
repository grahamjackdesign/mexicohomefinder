import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { requireAdmin } from '@/lib/admin-auth';
import { listEasyBroker, fetchEasyBrokerListing } from '@/lib/import/easybroker';
import { saveImportedDraft } from '@/lib/import/save';

export const maxDuration = 60;

// action "list": the agency's listings in EasyBroker.   action "import": ONE listing into a hidden draft.
// The API key is supplied per request by the admin and is never stored or logged.
export async function POST(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  if (!supabaseAdmin) return NextResponse.json({ error: 'Server error' }, { status: 500 });

  const { signupId, apiKey, action, id } = await req.json();
  if (!apiKey || typeof apiKey !== 'string' || apiKey.length < 10 || apiKey.length > 200) {
    return NextResponse.json({ error: 'Enter the agency’s EasyBroker API key' }, { status: 400 });
  }
  const { data: signup } = await supabaseAdmin
    .from('agency_signups')
    .select('id, first_name, last_name, email, phone, agent_user_id, consent_import')
    .eq('id', signupId)
    .single();
  if (!signup || !signup.consent_import) return NextResponse.json({ error: 'No import consent on record' }, { status: 400 });
  if (!signup.agent_user_id) return NextResponse.json({ error: 'This signup has no agent account yet' }, { status: 400 });

  try {
    if (action === 'list') {
      const items = await listEasyBroker(apiKey.trim());
      const keys = items.map((i) => `easybroker:${i.id}`);
      const doneSet = new Set<string>();
      for (let k = 0; k < keys.length; k += 100) {
        const { data: done } = await supabaseAdmin
          .from('properties')
          .select('source_url')
          .eq('agent_user_id', signup.agent_user_id)
          .in('source_url', keys.slice(k, k + 100));
        (done || []).forEach((d: any) => doneSet.add(d.source_url));
      }
      return NextResponse.json({ items: items.map((i) => ({ ...i, imported: doneSet.has(`easybroker:${i.id}`) })) });
    }

    if (action === 'import' && typeof id === 'string' && /^[A-Za-z0-9_-]{3,40}$/.test(id)) {
      const { row, photoUrls, warnings, sourceUrl } = await fetchEasyBrokerListing(apiKey.trim(), id);
      const { data: existing } = await supabaseAdmin
        .from('properties')
        .select('id')
        .eq('agent_user_id', signup.agent_user_id)
        .eq('source_url', sourceUrl)
        .maybeSingle();
      if (existing) return NextResponse.json({ skipped: true, id: existing.id });
      const saved = await saveImportedDraft(signup as any, row, photoUrls, warnings, sourceUrl);
      if (!saved.ok) return NextResponse.json({ error: saved.error }, { status: 500 });
      return NextResponse.json({ id: saved.id, title: saved.title, photos: saved.photos, warnings: saved.warnings });
    }
    return NextResponse.json({ error: 'Bad request' }, { status: 400 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'EasyBroker import failed' }, { status: 422 });
  }
}
