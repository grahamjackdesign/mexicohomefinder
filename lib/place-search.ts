// Free-text place matching for AI search: finds listings whose title, description, neighbourhood, address
// or location fields mention a place. Runs in the database (no AI tokens).

// Keep letters, digits, spaces and hyphens only, so the value is safe inside a PostgREST filter.
export function cleanPlace(q: string): string {
  return q.normalize('NFC').replace(/[^\p{L}\p{N}\s-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
}

// Vowels become single-character wildcards so "merida" also matches "Mérida" (ilike ignores case, not accents).
function pattern(q: string): string {
  const t = cleanPlace(q)
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[aeiou]/gi, '_');
  return `*${t}*`;
}

export const PLACE_FIELDS = ['title', 'title_en', 'description', 'description_en', 'neighborhood', 'address', 'municipality', 'state'];

// Value for supabase .or(...): any of the fields contains the place.
export function placeOrFilter(q: string): string {
  const p = pattern(q);
  return PLACE_FIELDS.map((f) => `${f}.ilike.${p}`).join(',');
}
