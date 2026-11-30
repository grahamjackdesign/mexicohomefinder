import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { requireAdmin } from '@/lib/admin-auth';

const EDITABLE = ['title', 'description', 'listing_type', 'property_category', 'price', 'currency', 'bedrooms', 'bathrooms', 'sqft', 'state', 'municipality', 'neighborhood', 'images'];

export async function POST(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  if (!supabaseAdmin) return NextResponse.json({ error: 'Server error' }, { status: 500 });

  const body = await req.json();

  if (body.action === 'finish') {
    const { error } = await supabaseAdmin.from('agency_signups').update({ status: 'imported' }).eq('id', body.signupId);
    return error ? NextResponse.json({ error: error.message }, { status: 500 }) : NextResponse.json({ ok: true });
  }

  const ids: string[] = body.ids || (body.id ? [body.id] : []);
  if (!ids.length) return NextResponse.json({ error: 'No ids' }, { status: 400 });
  // Only touch imported rows
  const { data: rows } = await supabaseAdmin.from('properties').select('id').eq('source', 'import').in('id', ids);
  const okIds = (rows || []).map((r: any) => r.id);
  if (!okIds.length) return NextResponse.json({ error: 'Nothing to change' }, { status: 404 });

  if (body.action === 'update') {
    const update: Record<string, any> = {};
    for (const k of EDITABLE) if (k in (body.fields || {})) update[k] = body.fields[k];
    const { error } = await supabaseAdmin.from('properties').update(update).in('id', okIds);
    return error ? NextResponse.json({ error: error.message }, { status: 400 }) : NextResponse.json({ ok: true });
  }

  if (body.action === 'publish') {
    // No per-listing emails: a bulk import would flood the agent's inbox.
    const { error } = await supabaseAdmin
      .from('properties')
      .update({ approval_status: 'approved', status: 'active', show_on_mhf: true, rejection_reason: null })
      .in('id', okIds);
    return error ? NextResponse.json({ error: error.message }, { status: 400 }) : NextResponse.json({ ok: true, count: okIds.length });
  }

  if (body.action === 'unpublish') {
    const { error } = await supabaseAdmin
      .from('properties')
      .update({ approval_status: 'draft', status: 'draft', show_on_mhf: false })
      .in('id', okIds);
    return error ? NextResponse.json({ error: error.message }, { status: 400 }) : NextResponse.json({ ok: true });
  }

  if (body.action === 'delete') {
    const { error } = await supabaseAdmin.from('properties').delete().in('id', okIds);
    return error ? NextResponse.json({ error: error.message }, { status: 400 }) : NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
}
