'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ArrowRight, ArrowLeft, Sparkles, ExternalLink } from 'lucide-react';
import {
  STARTERS,
  PRIORITIES,
  recommend,
  type Answers,
  type Priority,
  type Setting,
  type Area,
} from '@/lib/living-areas';

type CountRow = { state: string; municipality: string | null; listing_type: 'sale' | 'rent'; n: number };
type Intent = 'buy' | 'rent' | 'explore';

const ADVISORY_US = 'https://travel.state.gov/en/international-travel/travel-advisories/mexico.html';
const ADVISORY_CA = 'https://travel.gc.ca/destinations/mexico';

// Areas where the state alone is an honest filter for counting and linking listings.
const STATE_IS_AREA = new Set(['nayarit']);

const SETTINGS: { id: Setting | 'any'; label: string; hint: string }[] = [
  { id: 'coast', label: 'On the coast', hint: 'Beach, ocean air, a relaxed tempo' },
  { id: 'city', label: 'In a city', hint: 'Culture, restaurants, hospitals, energy' },
  { id: 'highlands', label: 'Colonial highlands', hint: 'Cobbled streets, mild weather, history' },
  { id: 'lake', label: 'By a lake', hint: 'Calm water, quiet villages' },
  { id: 'any', label: 'Not sure yet', hint: 'Show me what fits best overall' },
];

const PACES: { id: 1 | 3 | 5; label: string; hint: string }[] = [
  { id: 1, label: 'Quiet and slow', hint: 'Few crowds, early evenings' },
  { id: 3, label: 'A balance', hint: 'Things to do, but calm to come home to' },
  { id: 5, label: 'Lively and busy', hint: 'Always something happening' },
];

const SPANISH: { id: 1 | 3 | 5; label: string; hint: string }[] = [
  { id: 1, label: 'Almost none', hint: 'I need English to work in daily life' },
  { id: 3, label: 'Some', hint: 'I can manage the basics and I am learning' },
  { id: 5, label: 'Comfortable', hint: 'I can get by in Spanish' },
];

const INTENTS: { id: Intent; label: string; hint: string }[] = [
  { id: 'buy', label: 'Buying', hint: 'Show me homes for sale' },
  { id: 'rent', label: 'Renting first', hint: 'Show me rentals' },
  { id: 'explore', label: 'Just exploring', hint: 'I want to learn first' },
];

const QUESTIONS = ['setting', 'pace', 'priorities', 'spanish', 'intent'] as const;

export default function LivingWizard({ question, onClose }: { question: string; onClose: () => void }) {
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState(-1); // -1 intro, 0..4 questions, 5 results
  const [setting, setSetting] = useState<Setting | 'any' | null>(null);
  const [pace, setPace] = useState<1 | 3 | 5 | null>(null);
  const [priorities, setPriorities] = useState<Priority[]>([]);
  const [spanish, setSpanish] = useState<1 | 3 | 5 | null>(null);
  const [intent, setIntent] = useState<Intent | null>(null);
  const [counts, setCounts] = useState<CountRow[] | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const starter = STARTERS.find((s) => s.q === question);
  const answer =
    starter?.a ??
    'Good question. The honest answer depends on where in Mexico you would live, because the country varies so much from one region to the next. A few quick questions will point you to areas that fit.';

  useEffect(() => setMounted(true), []);

  // Lock page scroll, close on Escape, and move focus into the dialog.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    panelRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  // Keep the top of the panel in view when the step changes.
  useEffect(() => {
    panelRef.current?.scrollTo({ top: 0 });
  }, [step]);

  // Live listing counts, fetched only when results are shown.
  useEffect(() => {
    if (step !== 5 || counts) return;
    fetch('/api/living-areas/counts')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setCounts(d?.rows ?? []))
      .catch(() => setCounts([]));
  }, [step, counts]);

  const results = useMemo(() => {
    if (step !== 5 || !setting || !pace || !spanish) return [];
    const answers: Answers = { setting, pace, priorities, spanish };
    return recommend(answers, 3);
  }, [step, setting, pace, priorities, spanish]);

  const total = QUESTIONS.length;
  const goBack = () => setStep((s) => Math.max(-1, s - 1));
  const choose = (fn: () => void) => {
    fn();
    setStep((s) => s + 1);
  };

  const togglePriority = (p: Priority) =>
    setPriorities((cur) => (cur.includes(p) ? cur.filter((x) => x !== p) : cur.length >= 3 ? cur : [...cur, p]));

  const countFor = (a: Area): number | null => {
    if (!counts) return null;
    const type = intent === 'rent' ? 'rent' : 'sale';
    const rows = counts.filter((r) => r.listing_type === type && r.state === a.state);
    if (a.municipality) return rows.filter((r) => r.municipality === a.municipality).reduce((s, r) => s + r.n, 0);
    if (STATE_IS_AREA.has(a.id)) return rows.reduce((s, r) => s + r.n, 0);
    return null;
  };

  const listingsHref = (a: Area) => {
    const base = intent === 'rent' ? '/rentals' : '/properties';
    if (countFor(a) === 0) return base; // nothing listed in this area yet: do not send them to an empty page
    const q = new URLSearchParams({ state: a.state });
    if (a.municipality) q.set('municipality', a.municipality);
    return `${base}?${q.toString()}`;
  };

  const optionBtn =
    'w-full text-left rounded-xl border border-[var(--brand-line)] bg-white px-4 py-3.5 transition-colors hover:border-[var(--brand-accent)] hover:bg-[var(--brand-wash)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]';

  if (!mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-6"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Find where in Mexico fits you"
        className="relative w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white text-[var(--brand-ink)] shadow-2xl outline-none"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-[var(--brand-line)] px-5 sm:px-8 pt-5 pb-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[var(--brand-muted)]">
              <Sparkles className="w-4 h-4 text-[var(--brand-accent)]" aria-hidden="true" />
              Find your place in Mexico
            </div>
            <button type="button" onClick={onClose} aria-label="Close" className="p-1 text-[var(--brand-muted)] hover:text-[var(--brand-ink)]">
              <X className="w-5 h-5" />
            </button>
          </div>
          {step >= 0 && step < total && (
            <div className="mt-3 flex items-center gap-3">
              <div className="h-1 flex-1 rounded-full bg-[var(--brand-line)] overflow-hidden" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step + 1}>
                <div className="h-full bg-[var(--brand-accent)] transition-all" style={{ width: `${((step + 1) / total) * 100}%` }} />
              </div>
              <span className="text-xs text-[var(--brand-muted)]">{step + 1} of {total}</span>
            </div>
          )}
        </div>

        <div className="px-5 sm:px-8 py-6 sm:py-8">
          {/* Intro: their question and a short written answer */}
          {step === -1 && (
            <div>
              <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-[var(--brand-wash)] px-4 py-3 text-[15px] leading-relaxed">{question}</div>
              <div className="mt-4 max-w-[92%] rounded-2xl rounded-bl-md border border-[var(--brand-line)] px-4 py-3.5 text-[15px] leading-relaxed">
                <p>{answer}</p>
                {question.toLowerCase().includes('security') && (
                  <p className="mt-3 text-sm">
                    <a className="underline underline-offset-2" href={ADVISORY_US} target="_blank" rel="noopener noreferrer">US State Department advisory</a>
                    {' · '}
                    <a className="underline underline-offset-2" href={ADVISORY_CA} target="_blank" rel="noopener noreferrer">Government of Canada advisory</a>
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setStep(0)}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--brand-accent)] px-7 h-12 text-xs uppercase tracking-[0.18em] text-white hover:bg-[var(--brand-accent-hover)] transition-colors"
              >
                Find areas that fit me <ArrowRight className="w-4 h-4" />
              </button>
              <p className="mt-3 text-xs text-[var(--brand-muted)]">Five quick questions. No sign-up.</p>
            </div>
          )}

          {step === 0 && (
            <Question title="What kind of setting appeals to you?">
              {SETTINGS.map((o) => (
                <button key={o.id} type="button" className={optionBtn} onClick={() => choose(() => setSetting(o.id))}>
                  <span className="block font-medium">{o.label}</span>
                  <span className="block text-sm text-[var(--brand-muted)]">{o.hint}</span>
                </button>
              ))}
            </Question>
          )}

          {step === 1 && (
            <Question title="What pace of life suits you?">
              {PACES.map((o) => (
                <button key={o.id} type="button" className={optionBtn} onClick={() => choose(() => setPace(o.id))}>
                  <span className="block font-medium">{o.label}</span>
                  <span className="block text-sm text-[var(--brand-muted)]">{o.hint}</span>
                </button>
              ))}
            </Question>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-2xl font-light">What matters most to you?</h2>
              <p className="mt-1 text-sm text-[var(--brand-muted)]">Pick up to three.</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {PRIORITIES.map((p) => {
                  const on = priorities.includes(p.id);
                  const full = !on && priorities.length >= 3;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      aria-pressed={on}
                      disabled={full}
                      onClick={() => togglePriority(p.id)}
                      className={`${optionBtn} ${on ? '!border-[var(--brand-accent)] !bg-[var(--brand-wash)]' : ''} ${full ? 'opacity-40' : ''}`}
                    >
                      <span className="block font-medium">{p.label}</span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                disabled={priorities.length === 0}
                onClick={() => setStep(3)}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--brand-accent)] px-7 h-12 text-xs uppercase tracking-[0.18em] text-white hover:bg-[var(--brand-accent-hover)] disabled:opacity-40 transition-colors"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {step === 3 && (
            <Question title="How is your Spanish?">
              {SPANISH.map((o) => (
                <button key={o.id} type="button" className={optionBtn} onClick={() => choose(() => setSpanish(o.id))}>
                  <span className="block font-medium">{o.label}</span>
                  <span className="block text-sm text-[var(--brand-muted)]">{o.hint}</span>
                </button>
              ))}
            </Question>
          )}

          {step === 4 && (
            <Question title="Where are you in the process?">
              {INTENTS.map((o) => (
                <button key={o.id} type="button" className={optionBtn} onClick={() => choose(() => setIntent(o.id))}>
                  <span className="block font-medium">{o.label}</span>
                  <span className="block text-sm text-[var(--brand-muted)]">{o.hint}</span>
                </button>
              ))}
            </Question>
          )}

          {step === 5 && (
            <div>
              <h2 className="text-2xl font-light">Areas that may fit you</h2>
              <p className="mt-1 text-sm text-[var(--brand-muted)]">
                Based on your answers. These are starting points to research and visit, not a verdict.
              </p>

              <div className="mt-6 space-y-5">
                {results.map((r, i) => {
                  const n = countFor(r.area);
                  return (
                    <article key={r.area.id} className="rounded-2xl border border-[var(--brand-line)] p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs uppercase tracking-[0.16em] text-[var(--brand-accent)]">{i === 0 ? 'Best fit' : r.strength}</p>
                          <h3 className="mt-1 text-xl font-medium">{r.area.name}</h3>
                          <p className="text-sm text-[var(--brand-muted)]">{r.area.state} · {r.area.climate}</p>
                        </div>
                      </div>
                      {r.reasons.length > 0 && (
                        <p className="mt-3 text-sm">
                          <span className="text-[var(--brand-muted)]">Fits you because it is </span>
                          {r.reasons.join(', ')}.
                        </p>
                      )}
                      <p className="mt-3 text-[15px] leading-relaxed">{r.area.pitch}</p>
                      <p className="mt-2 text-[15px] leading-relaxed">
                        <span className="font-medium">Worth knowing: </span>{r.area.tradeoff}
                      </p>
                      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                        <a
                          href={listingsHref(r.area)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-accent)] px-5 h-10 text-xs uppercase tracking-[0.16em] text-white hover:bg-[var(--brand-accent-hover)] transition-colors"
                        >
                          {n === 0 ? (intent === 'rent' ? 'Browse all rentals' : 'Browse all homes') : intent === 'rent' ? 'See rentals' : 'See homes'}
                          {n ? ` (${n})` : ''} <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                        <a
                          className="inline-flex items-center gap-1 underline underline-offset-2 text-[var(--brand-muted)] hover:text-[var(--brand-ink)]"
                          href={ADVISORY_US}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Check the current US advisory for {r.area.state} <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>

              <p className="mt-6 text-xs leading-relaxed text-[var(--brand-muted)]">
                This is general guidance, not legal, tax or safety advice. Conditions change and vary within every area, so visit before you decide and take independent advice.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setStep(0);
                    setSetting(null);
                    setPace(null);
                    setPriorities([]);
                    setSpanish(null);
                    setIntent(null);
                  }}
                  className="inline-flex items-center rounded-full border border-[var(--brand-line)] px-6 h-11 text-xs uppercase tracking-[0.16em] hover:bg-[var(--brand-wash)] transition-colors"
                >
                  Start over
                </button>
                <a href="/properties" className="inline-flex items-center rounded-full border border-[var(--brand-line)] px-6 h-11 text-xs uppercase tracking-[0.16em] hover:bg-[var(--brand-wash)] transition-colors">
                  Browse sales
                </a>
                <a href="/rentals" className="inline-flex items-center rounded-full border border-[var(--brand-line)] px-6 h-11 text-xs uppercase tracking-[0.16em] hover:bg-[var(--brand-wash)] transition-colors">
                  Browse rentals
                </a>
              </div>
            </div>
          )}

          {step >= 0 && step < 5 && (
            <button type="button" onClick={goBack} className="mt-6 inline-flex items-center gap-1.5 text-sm text-[var(--brand-muted)] hover:text-[var(--brand-ink)]">
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

function Question({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-2xl font-light">{title}</h2>
      <div className="mt-5 grid gap-3">{children}</div>
    </div>
  );
}
