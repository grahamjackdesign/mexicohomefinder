import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabase';
import { requireAdmin } from '@/lib/admin-auth';
import { developerSchema, parse, dbError } from '@/lib/developments-schema';

const idSchema = z.string().uuid();
type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, { params }: Ctx) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const { id } = await params;
  if (!idSchema.safeParse(id).success) return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  const { data, error } = await supabaseAdmin!.from('developers').select('*').eq('id', id).maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ developer: data });
}

export async function PUT(req: NextRequest, { params }: Ctx) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const { id } = await params;
  if (!idSchema.safeParse(id).success) return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  const parsed = parse(developerSchema, await req.json().catch(() => null));
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const { data, error } = await supabaseAdmin!.from('developers').update(parsed.data).eq('id', id).select().maybeSingle();
  if (error) {
    const e = dbError(error);
    return NextResponse.json({ error: e.message }, { status: e.status });
  }
  if (!data) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ developer: data });
}

// Deleting a developer keeps its developments (developer_id becomes NULL).
export async function DELETE(req: NextRequest, { params }: Ctx) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const { id } = await params;
  if (!idSchema.safeParse(id).success) return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  const { error } = await supabaseAdmin!.from('developers').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
