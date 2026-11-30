import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { requireAdmin } from '@/lib/admin-auth';

export async function GET(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  if (!supabaseAdmin) return NextResponse.json({ error: 'Server error' }, { status: 500 });

  const signupId = new URL(req.url).searchParams.get('signupId');
  const { data: signup } = await supabaseAdmin
    .from('agency_signups')
    .select('id, agent_user_id, company_name, first_name, last_name, email, website_url, status, consent_import')
    .eq('id', signupId)
    .single();
  if (!signup) return NextResponse.json({ error: 'Signup not found' }, { status: 404 });

  const { data: props } = signup.agent_user_id
    ? await supabaseAdmin
        .from('properties')
        .select('id, title, description, listing_type, property_category, price, currency, bedrooms, bathrooms, sqft, state, municipality, neighborhood, images, approval_status, status, show_on_mhf, source_url, created_at')
        .eq('source', 'import')
        .eq('agent_user_id', signup.agent_user_id)
        .order('created_at', { ascending: false })
    : { data: [] };
  return NextResponse.json({ signup, properties: props || [] });
}
