'use client';

import { useEffect, useRef, useState } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { ROTATING_PROMPTS, STARTERS } from '@/lib/living-areas';
import LivingWizard from '@/components/LivingWizard';

const CHIP_LABELS = ['Where would I feel at home?', 'What about security?', 'What will it cost?', 'Do I need Spanish?'];

export default function HeroLivingAsk() {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [idx, setIdx] = useState(0);
  const [visible, setVisible] = useState(true);
  const [asked, setAsked] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  // Rotate the example prompt inside the bar every 4s with a short fade.
  useEffect(() => {
    if (query || focused) return;
    let swap: ReturnType<typeof setTimeout>;
    const t = setInterval(() => {
      setVisible(false);
      swap = setTimeout(() => {
        setIdx((i) => (i + 1) % ROTATING_PROMPTS.length);
        setVisible(true);
      }, 300);
    }, 4000);
    return () => {
      clearInterval(t);
      clearTimeout(swap);
    };
  }, [query, focused]);

  const submit = () => {
    const q = query.trim();
    if (q) setAsked(q);
  };

  return (
    <div>
      <p className="text-base sm:text-lg font-light text-white mb-3">What would you like to know about living in Mexico?</p>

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
                ref={input}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                maxLength={300}
                aria-label="Ask a question about living in Mexico"
                className="w-full bg-transparent px-3 sm:px-2 py-3 text-base text-[var(--brand-ink)] outline-none"
              />
              {!query && (
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-y-0 left-3 sm:left-2 right-2 flex items-center text-base text-[var(--brand-muted)] transition-opacity duration-300 ${
                    visible ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <span className="truncate">{ROTATING_PROMPTS[idx]}</span>
                </span>
              )}
            </div>
            <button
              type="submit"
              disabled={!query.trim()}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--brand-accent)] px-5 sm:px-8 h-12 text-xs uppercase tracking-[0.18em] text-white hover:bg-[var(--brand-accent-hover)] disabled:opacity-50 transition-colors"
            >
              <span>Ask</span> <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </form>

      <div className="mt-3 flex flex-wrap gap-2" aria-label="Suggested questions">
        {STARTERS.map((s, i) => (
          <button
            key={s.q}
            type="button"
            onClick={() => {
              setQuery(s.q);
              input.current?.focus();
            }}
            className="rounded-full border border-white/35 bg-white/15 px-4 py-2 text-sm font-normal text-white backdrop-blur-md hover:bg-white/25 transition-colors"
          >
            {CHIP_LABELS[i]}
          </button>
        ))}
      </div>

      {asked && <LivingWizard question={asked} onClose={() => setAsked(null)} />}
    </div>
  );
}
