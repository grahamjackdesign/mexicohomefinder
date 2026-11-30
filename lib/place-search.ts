// Free-text place matching for AI search: finds listings whose title, description, neighbourhood, address
// or location fields mention a place. Runs in the database (no AI tokens).

// Keep letters, digits, spaces and hyphens only, so the value is safe inside a PostgREST filter.
export function cleanPlace(q: string): string {
  return q.normalize('NFC').replace(/[^\p{L}\p{N}\s-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
}

// Accent-insensitive regex for the place: each vowel (and n) also accepts its accented forms, so "merida" matches
// "Mérida" and "indigo" matches "Indigo", but nothing looser. (Turning vowels into "any character" wildcards made
// "indigo" match "and g..." in ordinary descriptions.) cleanPlace leaves only letters, digits, spaces and hyphens,
// so the result is safe to use in a PostgREST filter.
function pattern(q: string): string {
  const t = cleanPlace(q).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const classes: Record<string, string> = {
    a: '[aáàâäãå]', e: '[eéèêë]', i: '[iíìîï]', o: '[oóòôöõ]', u: '[uúùûü]', n: '[nñ]',
  };
  return t.replace(/[aeioun]/gi, (c) => classes[c.toLowerCase()]);
}

export const PLACE_FIELDS = ['title', 'title_en', 'description', 'description_en', 'neighborhood', 'address', 'municipality', 'state'];

// Value for supabase .or(...): any of the fields contains the place (case- and accent-insensitive regex match).
export function placeOrFilter(q: string): string {
  const p = pattern(q);
  return PLACE_FIELDS.map((f) => `${f}.imatch.${p}`).join(',');
}
