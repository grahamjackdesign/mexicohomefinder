import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { requireAdmin } from '@/lib/admin-auth';
import { allowedStatuses, type ListingStatus } from '@/lib/listing-status';

// Admin: set the AMPI-style market status of any listing. Only touches listing_status.
export async function POST(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  if (!supabaseAdmin) return NextResponse.json({ error: 'Server error' }, { status: 500 });

  const { id, listing_status } = (await req.json()) as { id?: string; listing_status?: ListingStatus };
  if (!id || !listing_status) return NextResponse.json({ error: 'Missing fields' }, { status: 400 });

  const { data: prop } = await supabaseAdmin.from('properties').select('listing_type').eq('id', id).maybeSingle();
  if (!prop) return NextResponse.json({ error: 'Property not found' }, { status: 404 });
  if (!allowedStatuses(prop.listing_type).includes(listing_status)) {
    return NextResponse.json({ error: 'Status not allowed for this listing type' }, { status: 400 });
  }

  const { error } = await supabaseAdmin.from('properties').update({ listing_status }).eq('id', id);
  if (error) {
    console.error('admin listing-status error:', error);
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json({ ok: true, listing_status });
}
