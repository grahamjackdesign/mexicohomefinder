import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabase';
import { requireAdmin } from '@/lib/admin-auth';

const schema = z.object({
  add: z.array(z.string().uuid()).max(500).optional().default([]),
  remove: z.array(z.string().uuid()).max(500).optional().default([]),
  // Set the build stage / delivery date on some of this development's homes. Send a key to change it
  // (null clears it); leave it out to keep the current value.
  set: z
    .object({
      ids: z.array(z.string().uuid()).min(1).max(500),
      construction_stage: z.enum(['pre_sale', 'under_construction', 'ready']).nullable().optional(),
      delivery_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
    })
    .optional(),
});

// POST /api/admin/developments/[id]/units  { add: [propertyId], remove: [propertyId] }
// Assigns properties to this development (moving them if they were in another) or detaches them.
// Only development_id, construction_stage and delivery_date are touched; visibility and approval never change here.
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  const { add, remove, set } = parsed.data;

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
  if (set) {
    const patch: Record<string, string | null> = {};
    if (set.construction_stage !== undefined) patch.construction_stage = set.construction_stage;
    if (set.delivery_date !== undefined) patch.delivery_date = set.delivery_date;
    if (Object.keys(patch).length) {
      // Only homes that belong to this development can be changed here.
      const { error } = await supabaseAdmin!.from('properties').update(patch).in('id', set.ids).eq('development_id', id);
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }
  return NextResponse.json({ success: true, added: add.length, removed: remove.length });
}
