import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

// Tells the dashboard whether the signed-in agent authorised us to import listings from their website.
export async function GET(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token || !supabaseAdmin) return NextResponse.json({ consent: false });

  const { data: { user } } = await supabaseAdmin.auth.getUser(token);
  if (!user?.email) return NextResponse.json({ consent: false });

  const { data } = await supabaseAdmin
    .from('agency_signups')
    .select('status, website_url')
    .ilike('email', user.email)
    .eq('consent_import', true)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  return NextResponse.json({ consent: !!data, status: data?.status ?? null, website: data?.website_url ?? null });
}
