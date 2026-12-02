import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { supabaseAdmin } from '@/lib/supabase';

const BOT = /bot|crawl|spider|slurp|facebookexternalhit|preview|headless|lighthouse|curl|wget/i;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Records one view of a public property page. Called once per browser session per property.
export async function POST(req: NextRequest) {
  try {
    const { property_id } = await req.json();
    const ua = req.headers.get('user-agent') || '';
    if (!supabaseAdmin || typeof property_id !== 'string' || !UUID.test(property_id) || !ua || BOT.test(ua)) {
      return NextResponse.json({ ok: true });
    }
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    const visitor_hash = crypto.createHash('sha256').update(`${ip}|${ua}`).digest('hex');

    // Same visitor re-opening the same listing within an hour is not a new view.
    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count } = await supabaseAdmin
      .from('property_views')
      .select('id', { count: 'exact', head: true })
      .eq('property_id', property_id)
      .eq('visitor_hash', visitor_hash)
      .gte('viewed_at', since);
    if (!count) await supabaseAdmin.from('property_views').insert({ property_id, visitor_hash });
  } catch {
    // Tracking must never break the page.
  }
  return NextResponse.json({ ok: true });
}
