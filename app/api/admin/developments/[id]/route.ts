import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabase';
import { requireAdmin } from '@/lib/admin-auth';
import { developmentSchema, parse, dbError } from '@/lib/developments-schema';

const idSchema = z.string().uuid();
type Ctx = { params: Promise<{ id: string }> };

// GET one development plus every property assigned to it (whatever its visibility)
export async function GET(req: NextRequest, { params }: Ctx) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const { id } = await params;
  if (!idSchema.safeParse(id).success) return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  const { data: development, error } = await supabaseAdmin!.from('developments').select('*').eq('id', id).maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!development) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const { data: units } = await supabaseAdmin!
    .from('properties')
    .select('id, mhf_ref, title, title_en, price, currency, listing_type, status, show_on_mhf, approval_status, listing_status, bedrooms, bathrooms, neighborhood, development_id, construction_stage, delivery_date')
    .eq('development_id', id)
    .order('created_at', { ascending: false })
    .limit(2000);
  return NextResponse.json({ development, units: units || [] });
}

export async function PUT(req: NextRequest, { params }: Ctx) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const { id } = await params;
  if (!idSchema.safeParse(id).success) return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  const parsed = parse(developmentSchema, await req.json().catch(() => null));
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const { data, error } = await supabaseAdmin!.from('developments').update(parsed.data).eq('id', id).select().maybeSingle();
  if (error) {
    const e = dbError(error);
    return NextResponse.json({ error: e.message }, { status: e.status });
  }
  if (!data) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ development: data });
}

// Deleting a development keeps its properties (development_id becomes NULL).
export async function DELETE(req: NextRequest, { params }: Ctx) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const { id } = await params;
  if (!idSchema.safeParse(id).success) return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  const { error } = await supabaseAdmin!.from('developments').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
