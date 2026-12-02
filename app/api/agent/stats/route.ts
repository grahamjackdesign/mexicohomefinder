import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { getAgent } from '@/lib/agent-auth';

const DAY = 24 * 60 * 60 * 1000;

type Row = { property_id: string };
type Stat = { views30: number; viewsTotal: number; enquiries30: number; enquiriesTotal: number };

// Views and enquiries for each of the signed-in agent's own properties.
export async function GET(req: NextRequest) {
  const ctx = await getAgent(req);
  if (!ctx || !supabaseAdmin) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const { data: props } = await supabaseAdmin.from('properties').select('id').eq('agent_user_id', ctx.agent.id);
  const ids = (props ?? []).map((p) => p.id as string);
  const perProperty: Record<string, Stat> = {};
  for (const id of ids) perProperty[id] = { views30: 0, viewsTotal: 0, enquiries30: 0, enquiriesTotal: 0 };
  if (!ids.length) return NextResponse.json({ perProperty, recent: [] });

  const since = new Date(Date.now() - 30 * DAY).toISOString();
  const [views, views30, leads, leads30, recent] = await Promise.all([
    supabaseAdmin.from('property_views').select('property_id').in('property_id', ids).limit(50000),
    supabaseAdmin.from('property_views').select('property_id').in('property_id', ids).gte('viewed_at', since).limit(50000),
    supabaseAdmin.from('mhf_leads').select('property_id').in('property_id', ids).limit(50000),
    supabaseAdmin.from('mhf_leads').select('property_id').in('property_id', ids).gte('created_at', since).limit(50000),
    supabaseAdmin
      .from('mhf_leads')
      .select('id, property_id, property_title, buyer_name, buyer_email, buyer_phone, buyer_message, created_at')
      .in('property_id', ids)
      .order('created_at', { ascending: false })
      .limit(10),
  ]);

  const tally = (rows: Row[] | null, key: keyof Stat) => {
    for (const r of rows ?? []) if (perProperty[r.property_id]) perProperty[r.property_id][key]++;
  };
  tally(views.data, 'viewsTotal');
  tally(views30.data, 'views30');
  tally(leads.data, 'enquiriesTotal');
  tally(leads30.data, 'enquiries30');

  return NextResponse.json({ perProperty, recent: recent.data ?? [] });
}
