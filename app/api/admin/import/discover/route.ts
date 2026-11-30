import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { requireAdmin } from '@/lib/admin-auth';
import { discoverListingUrls } from '@/lib/import/discover';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  if (!supabaseAdmin) return NextResponse.json({ error: 'Server error' }, { status: 500 });

  const { signupId } = await req.json();
  const { data: signup } = await supabaseAdmin
    .from('agency_signups')
    .select('id, website_url, consent_import')
    .eq('id', signupId)
    .single();
  if (!signup) return NextResponse.json({ error: 'Signup not found' }, { status: 404 });
  if (!signup.consent_import) return NextResponse.json({ error: 'No import consent on record' }, { status: 400 });

  try {
    const result = await discoverListingUrls(signup.website_url);
    // Mark the ones already imported
    const { data: done } = await supabaseAdmin.from('properties').select('source_url').eq('source', 'import').in('source_url', result.urls.length ? result.urls : ['-']);
    const doneSet = new Set((done || []).map((d: any) => d.source_url));
    return NextResponse.json({ urls: result.urls.map((u) => ({ url: u, imported: doneSet.has(u) })), notes: result.notes });
  } catch (e: any) {
    console.error('discover error:', e);
    return NextResponse.json({ error: e?.message || 'Discovery failed' }, { status: 500 });
  }
}
