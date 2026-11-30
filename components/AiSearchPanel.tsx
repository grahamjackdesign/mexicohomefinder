'use client';

import { useState, useTransition, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, ArrowRight, Loader2 } from 'lucide-react';

// Hidden until NEXT_PUBLIC_AI_SEARCH_ENABLED=true (and ANTHROPIC_API_KEY is set on the server).
// The compact variant (used on the Browse Sales page) is also shown in local development so the design can be reviewed.
const FLAG_ON = process.env.NEXT_PUBLIC_AI_SEARCH_ENABLED === 'true';
const IS_DEV = process.env.NODE_ENV !== 'production';

const RENT_PLACEHOLDER = 'e.g. 3 bedroom apartment in Tulum for under $1,000 a month';
const SALE_PLACEHOLDER = 'e.g. 3 bedroom house with a pool in Mérida, under $500,000';

const EXAMPLES = [
  'A colonial home in San Miguel de Allende with a courtyard and rooftop terrace',
  'Contemporary house with a pool in Puerto Vallarta, $750,000 to $1,500,000',
  'Two-bedroom condo in Playa del Carmen under $400,000',
];

export default function AiSearchPanel({
  variant = 'section',
  listing = 'sale',
  total,
}: {
  variant?: 'section' | 'compact';
  listing?: 'sale' | 'rent';
  total?: number; // number of matching properties on the current page, used for the result message
}) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [fetching, setLoading] = useState(false);
  const [navPending, startNav] = useTransition();
  const loading = fetching || navPending;
  const [searched, setSearched] = useState(false);

  // When a search has finished loading, scroll to the results (matters on phones, where they sit below this box)
  useEffect(() => {
    if (!searched || loading) return;
    document.getElementById('search-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [searched, loading]);
  const [error, setError] = useState('');
  const compact = variant === 'compact';

  if (!(FLAG_ON || (compact && IS_DEV))) return null;

  const submit = async (text: string) => {
    const q = text.trim();
    if (!q || loading) return;
    setLoading(true);
    setError('');
    setSearched(false);
    try {
      const res = await fetch('/api/ai-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q, listing: compact ? listing : undefined }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || 'Search failed');
      startNav(() => router.push(data.url));
      setSearched(true);
      setLoading(false);
    } catch (e: any) {
      setError(e.message || 'Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  return (
    <section
      className={`mx-3 sm:mx-4 rounded-[var(--radius-panel)] bg-[var(--brand-surface)] px-5 sm:px-10 ${
        compact ? 'py-7 sm:py-9 mb-3 sm:mb-4' : 'mt-3 sm:mt-4 py-14 sm:py-20'
      }`}
    >
      <div className="max-w-3xl mx-auto text-center">
        <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[var(--brand-muted)] mb-3">
          <Sparkles className="w-4 h-4" /> AI-assisted search
        </p>
        <h2 className={`font-light text-[var(--brand-ink)] ${compact ? 'text-2xl sm:text-4xl' : 'text-3xl sm:text-5xl'}`}>
          Describe your dream home
        </h2>
        <p className={`text-[var(--brand-muted)] leading-relaxed max-w-2xl mx-auto ${compact ? 'mt-2 mb-6 text-base' : 'mt-4 mb-8 text-lg'}`}>
          Tell us in your own words: where, how many bedrooms, your budget and anything you need, like parking or pets. We
          will shortlist homes that fit.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(query);
          }}
        >
          <div className="ai-neon">
            <div className="flex items-center gap-2 rounded-full bg-[var(--brand-surface)] p-1.5 sm:p-2 sm:pl-3">
              <Sparkles className="hidden sm:block w-5 h-5 ml-2 shrink-0 text-[var(--brand-muted)]" aria-hidden="true" />
              <input
                value={query}
                onChange={(e) => { setQuery(e.target.value); setSearched(false); }}
                maxLength={300}
                aria-label="Describe the home you are looking for"
                placeholder={listing === 'rent' ? RENT_PLACEHOLDER : SALE_PLACEHOLDER}
                className="flex-1 min-w-0 bg-transparent px-3 sm:px-2 py-3 text-base outline-none placeholder:text-[var(--brand-muted)]/70"
              />
              <button
                type="submit"
                disabled={loading || !query.trim()}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--brand-accent)] px-5 sm:px-8 h-12 text-xs uppercase tracking-[0.18em] text-white hover:bg-[var(--brand-accent-hover)] disabled:opacity-50 transition-colors"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-label="Searching" />
                ) : (
                  <>
                    <span className="hidden sm:inline">Search</span> <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {!compact && (
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => {
                  setQuery(ex);
                  submit(ex);
                }}
                className="rounded-full bg-[var(--brand-wash)] px-4 py-2 text-sm text-[var(--brand-ink)] hover:bg-[var(--brand-line)] transition-colors text-left"
              >
                {ex}
              </button>
            ))}
          </div>
        )}

        {searched && !loading && typeof total === 'number' && (
          <p className="mt-4 text-sm text-[var(--brand-ink)]" role="status">
            {total > 0
              ? `${total} ${total === 1 ? 'property matches' : 'properties match'} your criteria`
              : 'Sorry, no properties met your search criteria. Try broadening your search'}
          </p>
        )}
        {error && <p className="mt-4 text-sm text-red-700" role="alert">{error}</p>}
        <p className="mt-4 text-xs text-[var(--brand-muted)]">
          Suggestions are generated by AI and may contain errors. Please confirm details with the listing agent.
        </p>
      </div>
    </section>
  );
}
