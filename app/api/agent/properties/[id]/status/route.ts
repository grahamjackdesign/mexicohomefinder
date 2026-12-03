import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { getAgent } from '@/lib/agent-auth';
import { allowedStatuses, type ListingStatus } from '@/lib/listing-status';

// Lets an agent change the market status (For Sale, Under Contract, Sold...) of their own LIVE listing.
// Never touches status, approval_status or show_on_mhf.
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await getAgent(req);
  if (!ctx || !supabaseAdmin) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const { id } = await params;

  let body: { listing_status?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'invalid' }, { status: 400 }); }

  const { data: prop } = await supabaseAdmin
    .from('properties')
    .select('id, listing_type, status, approval_status')
    .eq('id', id)
    .eq('agent_user_id', ctx.agent.id)
    .maybeSingle();
  if (!prop) return NextResponse.json({ error: 'not_found' }, { status: 404 });

  if (prop.status !== 'active' || prop.approval_status !== 'approved') {
    return NextResponse.json({ error: 'not_live', message: 'Only live listings can change status.' }, { status: 409 });
  }

  const next = body.listing_status as ListingStatus;
  if (!allowedStatuses(prop.listing_type).includes(next)) {
    return NextResponse.json({ error: 'invalid', message: 'Status not allowed for this listing.' }, { status: 400 });
  }

  const { error } = await supabaseAdmin
    .from('properties')
    .update({ listing_status: next })
    .eq('id', id)
    .eq('agent_user_id', ctx.agent.id);
  if (error) {
    console.error('agent status update error:', error);
    return NextResponse.json({ error: 'generic' }, { status: 500 });
  }
  return NextResponse.json({ ok: true, listing_status: next });
}
