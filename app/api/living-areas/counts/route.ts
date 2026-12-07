import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase';
import { excludeClosed } from '@/lib/listing-status';

// Live count of listings per state, municipality and type (sale or rent) exactly as the public pages show them: live, on MHF, and not sold or rented.
// Used by the "Find your place in Mexico" wizard.
// Reads only location columns of listings that are already public. Cached for 10 minutes.
let cache: { at: number; rows: { state: string; municipality: string | null; listing_type: 'sale' | 'rent'; n: number }[] } | null = null;

export async function GET() {
  if (cache && Date.now() - cache.at < 10 * 60_000) {
    return NextResponse.json({ rows: cache.rows });
  }
  const { data, error } = await excludeClosed(
    supabaseServer
      .from('properties')
      .select('state, municipality, listing_type')
      .eq('status', 'active')
      .eq('show_on_mhf', true)
      .not('state', 'is', null)
      .limit(5000)
  );
  if (error) return NextResponse.json({ rows: [] }, { status: 200 });

  const map = new Map<string, { state: string; municipality: string | null; listing_type: 'sale' | 'rent'; n: number }>();
  (data || []).forEach((r: any) => {
    const type = r.listing_type === 'rent' ? 'rent' : 'sale';
    const key = `${r.state}|${r.municipality ?? ''}|${type}`;
    const cur = map.get(key);
    if (cur) cur.n += 1;
    else map.set(key, { state: r.state, municipality: r.municipality ?? null, listing_type: type, n: 1 });
  });
  const rows = Array.from(map.values());
  cache = { at: Date.now(), rows };
  return NextResponse.json({ rows });
}
