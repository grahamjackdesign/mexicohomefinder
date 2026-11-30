'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, ArrowRight, Loader2 } from 'lucide-react';
import SearchAutocomplete from '@/components/SearchAutocomplete';

const FLAG_ON = process.env.NEXT_PUBLIC_AI_SEARCH_ENABLED === 'true';
const IS_DEV = process.env.NODE_ENV !== 'production';

const SUGGESTIONS = {
  sale: [
    'A 3 bedroom town house in Oaxaca with off-street parking',
    'A 2 bedroom condo in Playa del Carmen under $400,000',
    'A house with a pool in Mérida, 4 bedrooms, under $600,000',
  ],
  rent: [
    '3 bedroom apartment in Tulum for under $1,000 a month',
    'A 2 bedroom condo in Playa del Carmen with parking, pets allowed',
    'A house in Mérida with a pool, up to $2,000 a month',
  ],
};

export default function HeroAiSearch() {
  const router = useRouter();
  const [mode, setMode] = useState<'sale' | 'rent'>('sale');
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [idx, setIdx] = useState(0);
  const [visible, setVisible] = useState(true);

  const enabled = FLAG_ON || IS_DEV;

  // Rotate the suggestion every 4s with a short fade
  useEffect(() => {
    if (!enabled || query || focused) return;
    const t = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIdx((i) => (i + 1) % SUGGESTIONS[mode].length);
        setVisible(true);
      }, 300);
    }, 4000);
    return () => clearInterval(t);
  }, [enabled, query, focused, mode]);

  // Fall back to the classic location search until AI search is switched on
  if (!enabled) {
    return (
      <div className="bg-white rounded-[var(--radius-card)] p-2">
        <SearchAutocomplete variant="hero" placeholder="Search by city, state, or neighborhood..." />
      </div>
    );
  }

  const submit = async () => {
    const q = query.trim();
    if (!q || loading) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/ai-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q, listing: mode }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || 'Search failed');
      router.push(data.url);
    } catch (e: any) {
      setError(e.message || 'Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  const seg = (on: boolean) =>
    `px-5 h-9 inline-flex items-center rounded-full text-sm transition-colors ${
      on ? 'bg-white text-[var(--brand-ink)]' : 'text-white/90 hover:text-white'
    }`;

  return (
    <div>
      <div
        className="inline-flex rounded-full p-1 mb-3 backdrop-blur-md bg-white/15 border border-white/30"
        role="tablist"
        aria-label="Search for sale or for rent"
      >
        {(['sale', 'rent'] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => {
              setMode(m);
              setIdx(0);
              setVisible(true);
            }}
            className={seg(mode === m)}
          >
            {m === 'sale' ? 'For Sale' : 'For Rent'}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className="ai-neon">
          <div className="relative flex items-center gap-2 rounded-full bg-white p-1.5 sm:p-2 sm:pl-3">
            <Sparkles className="hidden sm:block w-5 h-5 ml-2 shrink-0 text-[var(--brand-muted)]" aria-hidden="true" />
            <div className="relative flex-1 min-w-0">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                maxLength={300}
                aria-label="Describe the home you are looking for"
                className="w-full bg-transparent px-3 sm:px-2 py-3 text-base text-[var(--brand-ink)] outline-none"
              />
              {!query && (
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-y-0 left-3 sm:left-2 right-2 flex items-center text-base text-[var(--brand-muted)] transition-opacity duration-300 ${
                    visible ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <span className="truncate">{SUGGESTIONS[mode][idx]}</span>
                </span>
              )}
            </div>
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
      {error && (
        <p className="mt-3 text-sm text-white bg-red-700/80 rounded-full px-4 py-2 inline-block" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
