import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabase';
import { requireAdmin } from '@/lib/admin-auth';

const schema = z.object({
  add: z.array(z.string().uuid()).max(500).optional().default([]),
  remove: z.array(z.string().uuid()).max(500).optional().default([]),
});

// POST /api/admin/developments/[id]/units  { add: [propertyId], remove: [propertyId] }
// Assigns properties to this development (moving them if they were in another) or detaches them.
// Only development_id is touched; visibility and approval are never changed here.
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  const { add, remove } = parsed.data;

  const { data: dev } = await supabaseAdmin!.from('developments').select('id').eq('id', id).maybeSingle();
  if (!dev) return NextResponse.json({ error: 'Development not found' }, { status: 404 });

  if (add.length) {
    const { error } = await supabaseAdmin!.from('properties').update({ development_id: id }).in('id', add);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (remove.length) {
    const { error } = await supabaseAdmin!.from('properties').update({ development_id: null }).in('id', remove).eq('development_id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ success: true, added: add.length, removed: remove.length });
}
