import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { requireAdmin } from '@/lib/admin-auth';

export async function GET(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  if (!supabaseAdmin) return NextResponse.json({ error: 'Server error' }, { status: 500 });

  const { data: signups, error } = await supabaseAdmin
    .from('agency_signups')
    .select('id, created_at, first_name, last_name, email, phone, website_url, status, company_name, agent_user_id, account_status, lang')
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const agentIds = (signups || []).map((s: any) => s.agent_user_id).filter(Boolean);
  const counts: Record<string, { draft: number; live: number }> = {};
  if (agentIds.length) {
    const { data: props } = await supabaseAdmin
      .from('properties')
      .select('agent_user_id, show_on_mhf')
      .eq('source', 'import')
      .in('agent_user_id', agentIds);
    (props || []).forEach((p: any) => {
      const c = (counts[p.agent_user_id] ||= { draft: 0, live: 0 });
      if (p.show_on_mhf) c.live++;
      else c.draft++;
    });
  }
  return NextResponse.json({
    signups: (signups || []).map((s: any) => ({ ...s, counts: counts[s.agent_user_id] || { draft: 0, live: 0 } })),
  });
}
