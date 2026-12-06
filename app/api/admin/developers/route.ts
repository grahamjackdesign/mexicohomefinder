import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { requireAdmin } from '@/lib/admin-auth';
import { developerSchema, parse, dbError } from '@/lib/developments-schema';

// GET /api/admin/developers - all developers, including inactive, with their development counts
export async function GET(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const [{ data: developers, error }, { data: devs }] = await Promise.all([
    supabaseAdmin!.from('developers').select('*').order('name'),
    supabaseAdmin!.from('developments').select('developer_id').not('developer_id', 'is', null),
  ]);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const counts = new Map<string, number>();
  (devs || []).forEach((d: any) => counts.set(d.developer_id, (counts.get(d.developer_id) || 0) + 1));
  return NextResponse.json({
    developers: (developers || []).map((d: any) => ({ ...d, development_count: counts.get(d.id) || 0 })),
  });
}

// POST /api/admin/developers - create
export async function POST(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const body = await req.json().catch(() => null);
  const parsed = parse(developerSchema, body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const { data, error } = await supabaseAdmin!.from('developers').insert(parsed.data).select().single();
  if (error) {
    const e = dbError(error);
    return NextResponse.json({ error: e.message }, { status: e.status });
  }
  return NextResponse.json({ developer: data }, { status: 201 });
}
