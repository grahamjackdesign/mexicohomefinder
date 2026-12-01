import { supabaseAdmin } from '@/lib/supabase';

const BUCKET = 'properties';
// Only files uploaded through the listing form or the importer are ours to delete.
// Anything else in the bucket may be shared with BrokerLink, so it is never touched.
const OWNED_PREFIXES = ['public-listings/', 'imports/'];

export function isOurImageUrl(url: string): boolean {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return !!base && url.startsWith(`${base}/storage/v1/object/public/`);
}

function pathFromUrl(url: string): string | null {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  const marker = `${base}/storage/v1/object/public/${BUCKET}/`;
  if (!url.startsWith(marker)) return null;
  const path = decodeURIComponent(url.slice(marker.length).split('?')[0]);
  if (path.includes('..')) return null;
  return OWNED_PREFIXES.some((p) => path.startsWith(p)) ? path : null;
}

// Deletes photo files that are no longer referenced by this listing or any other one.
// Best effort: failures are logged and never block the listing change itself.
export async function removeUnusedImages(urls: string[], exceptPropertyId: string): Promise<number> {
  if (!supabaseAdmin || urls.length === 0) return 0;
  const paths: string[] = [];
  for (const url of urls) {
    const path = pathFromUrl(url);
    if (!path) continue;
    const { data } = await supabaseAdmin
      .from('properties')
      .select('id')
      .contains('images', [url])
      .neq('id', exceptPropertyId)
      .limit(1);
    if (data && data.length > 0) continue; // another listing still uses this file
    paths.push(path);
  }
  if (paths.length === 0) return 0;
  const { error } = await supabaseAdmin.storage.from(BUCKET).remove(paths);
  if (error) {
    console.error('storage cleanup error:', error);
    return 0;
  }
  return paths.length;
}
