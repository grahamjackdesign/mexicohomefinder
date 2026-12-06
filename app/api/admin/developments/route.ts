import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { requireAdmin } from '@/lib/admin-auth';
import { developmentSchema, parse, dbError } from '@/lib/developments-schema';

// GET /api/admin/developments - all developments (including inactive) with developer and unit counts
export async function GET(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const [{ data, error }, { data: units }] = await Promise.all([
    supabaseAdmin!.from('developments').select('*, developer:developers(id, name, slug)').order('created_at', { ascending: false }),
    supabaseAdmin!.from('properties').select('development_id').not('development_id', 'is', null).limit(20000),
  ]);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const counts = new Map<string, number>();
  (units || []).forEach((u: any) => counts.set(u.development_id, (counts.get(u.development_id) || 0) + 1));
  return NextResponse.json({
    developments: (data || []).map((d: any) => ({ ...d, unit_count: counts.get(d.id) || 0 })),
  });
}

// POST /api/admin/developments - create
export async function POST(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const parsed = parse(developmentSchema, await req.json().catch(() => null));
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const { data, error } = await supabaseAdmin!.from('developments').insert(parsed.data).select().single();
  if (error) {
    const e = dbError(error);
    return NextResponse.json({ error: e.message }, { status: e.status });
  }
  return NextResponse.json({ development: data }, { status: 201 });
}
