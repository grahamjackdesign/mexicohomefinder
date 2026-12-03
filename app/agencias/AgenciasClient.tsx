'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Check, Loader2, ChevronDown } from 'lucide-react';
import { useTranslations } from '@/components/TranslationProvider';
import { copy, GA_STATS, GA_SHOTS, GA_PERIOD, type Lang } from '@/lib/agency-copy';

const SHOW_PLACEHOLDERS = process.env.NODE_ENV !== 'production';
const panel = 'mx-3 sm:mx-4 mt-3 sm:mt-4 rounded-[var(--radius-panel)] px-4 sm:px-8 lg:px-12 py-16 sm:py-24';

export default function AgenciasClient() {
  const { locale, setLocale } = useTranslations();
  const lang: Lang = locale === 'en' ? 'en' : 'es';
  const c = copy[lang];

  const [form, setForm] = useState({ agencyName: '', firstName: '', lastName: '', email: '', phone: '', website: '', company: '' });
  const [consent, setConsent] = useState(false);
  const [whatsapp, setWhatsapp] = useState(false);
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');
  const [open, setOpen] = useState<number | null>(null);
  const [utm, setUtm] = useState<Record<string, string>>({});

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const u: Record<string, string> = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach((k) => {
      const v = p.get(k);
      if (v) u[k] = v.slice(0, 100);
    });
    setUtm(u);
  }, []);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.agencyName.trim() || !form.firstName.trim() || !form.lastName.trim() || !form.email.trim() || !form.phone.trim() || !form.website.trim()) {
      return setError(c.err.required);
    }
    if (!consent) return setError(c.err.consent);
    setState('sending');
    try {
      const res = await fetch('/api/agency-signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, whatsapp, consent: true, lang, utm }),
      });
      if (res.ok) {
        (window as any).dataLayer?.push({ event: 'generate_lead', form: 'agencias' });
        return setState('done');
      }
      const data = await res.json().catch(() => ({}));
      setError(data.error === 'rate' ? c.err.rate : data.error === 'url' ? c.err.url : data.error === 'invalid' ? c.err.email : c.err.generic);
    } catch {
      setError(c.err.generic);
    }
    setState('idle');
  };

  const input =
    'w-full rounded-full border border-[var(--brand-line)] bg-[var(--brand-bg)] px-5 py-3.5 text-base outline-none focus:border-[var(--brand-ink)]';
  const btn =
    'inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-xs font-normal uppercase tracking-[0.18em] transition-colors';

  const shots = GA_SHOTS.filter((s) => s.src || SHOW_PLACEHOLDERS);
  const showStats = GA_STATS.some(Boolean) || SHOW_PLACEHOLDERS;

  return (
    <main>
      {/* Hero */}
      <section className="relative min-h-[calc(100svh-1.5rem)] flex items-end sm:items-center overflow-hidden mx-3 sm:mx-4 mt-3 sm:mt-4 rounded-[var(--radius-panel)]">
        <Image src="/images/hero/luxury-1.jpg" alt="" fill priority className="object-cover" />
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.65), rgba(0,0,0,0.25) 55%, rgba(0,0,0,0.4))' }}
        />
        <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-32 pb-20">
          <div className="flex items-center gap-3 mb-6">
            <span className="inline-flex px-4 py-2 rounded-full bg-white/15 border border-white/30 text-white text-xs uppercase tracking-[0.2em] backdrop-blur-md">
              {c.badge}
            </span>
            <div className="flex rounded-full bg-white/15 border border-white/30 p-0.5 backdrop-blur-md">
              {(['es', 'en'] as Lang[]).map((l) => (
                <button
                  key={l}
                  onClick={() => setLocale(l)}
                  className={`px-3 py-1 rounded-full text-xs uppercase tracking-wider ${lang === l ? 'bg-white text-[var(--brand-ink)]' : 'text-white'}`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
          <h1 className="text-4xl sm:text-6xl font-light text-white max-w-3xl mb-6">{c.h1}</h1>
          <p className="text-lg sm:text-xl font-light text-white/90 max-w-2xl mb-10">{c.sub}</p>
          <div className="flex flex-wrap gap-3">
            <a href="#form" className={`${btn} bg-[var(--brand-accent)] text-white hover:bg-[var(--brand-accent-hover)]`}>
              {c.cta} <ArrowRight className="w-4 h-4" />
            </a>
            <a href="#how" className={`${btn} border border-white/80 text-white hover:bg-white hover:text-[var(--brand-ink)]`}>
              {c.cta2}
            </a>
          </div>
        </div>
      </section>

      {/* Mission: curated, un-duplicated listings */}
      <section className={`${panel} bg-[var(--brand-wash)]`}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl sm:text-5xl font-light mb-4">{c.missionTitle}</h2>
            <p className="text-lg text-[var(--brand-muted)] leading-relaxed">{c.missionIntro}</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {c.mission.map((m) => (
              <div key={m.t} className="rounded-[var(--radius-card)] bg-[var(--brand-surface)] p-8">
                <h3 className="text-xl font-normal mb-3">{m.t}</h3>
                <p className="text-[var(--brand-muted)] leading-relaxed">{m.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className={`${panel} bg-[var(--brand-surface)]`}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-5xl font-light mb-4">{c.howTitle}</h2>
            <p className="text-lg text-[var(--brand-muted)]">{c.howSub}</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {c.steps.map((s, i) => (
              <div key={i} className="rounded-[var(--radius-card)] bg-[var(--brand-bg)] p-8">
                <div className="w-12 h-12 rounded-full bg-[var(--brand-ink)] text-white flex items-center justify-center text-lg font-light mb-6">
                  {i + 1}
                </div>
                <h3 className="text-xl font-normal mb-3">{s.t}</h3>
                <p className="text-[var(--brand-muted)] leading-relaxed">{s.d}</p>
              </div>
            ))}
          </div>

          {/* Business model: builds trust */}
          <div className="mt-8 rounded-[var(--radius-card)] bg-[var(--brand-bg)] p-8 sm:p-10">
            <div className="max-w-3xl mx-auto text-center mb-10">
              <h3 className="text-2xl sm:text-3xl font-light mb-4">{c.bizTitle}</h3>
              <p className="text-lg text-[var(--brand-muted)] leading-relaxed">{c.bizIntro}</p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {c.biz.map((b) => (
                <div key={b.t} className="border-t border-[var(--brand-line)] pt-5">
                  <div className="text-sm uppercase tracking-[0.2em] text-[var(--brand-muted)] mb-2">{b.t}</div>
                  <p className="leading-relaxed">{b.d}</p>
                </div>
              ))}
            </div>
            <p className="text-center text-sm text-[var(--brand-muted)] mt-8">{c.bizNote}</p>
          </div>

          {/* Traffic: GA4 screenshot */}
          <div className="mt-8 rounded-[var(--radius-card)] bg-[var(--brand-bg)] p-8 sm:p-10">
            <div className="max-w-3xl mx-auto text-center mb-10">
              <h3 className="text-2xl sm:text-3xl font-light">{c.trafficTitle}</h3>
            </div>
            <img
              src="/google_analytics.png"
              alt={c.trafficAlt}
              className="w-full rounded-[calc(var(--radius-card)-8px)]"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* How the site works */}
      <section className={`${panel} bg-[var(--brand-wash)]`}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-5xl font-light mb-4">{c.worksTitle}</h2>
            <p className="text-lg text-[var(--brand-muted)]">{c.worksSub}</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {c.works.map((w, i) => (
              <div key={w.t} className="relative rounded-[var(--radius-card)] bg-[var(--brand-surface)] p-7">
                <span className="text-sm uppercase tracking-[0.2em] text-[var(--brand-muted)]">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="text-lg font-normal mt-3 mb-2">{w.t}</h3>
                <p className="text-[var(--brand-muted)] leading-relaxed">{w.d}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 rounded-[var(--radius-card)] bg-[var(--brand-ink)] text-white p-8 sm:p-10 text-center">
            <h3 className="text-2xl sm:text-3xl font-light mb-2">{c.promiseTitle}</h3>
            <p className="text-white/80 text-lg">{c.promise}</p>
          </div>
        </div>
      </section>

      {/* GA4 proof — hidden in production until figures/screenshots are supplied */}
      {(showStats || shots.length > 0) && (
        <section className={`${panel} bg-[var(--brand-surface)]`}>
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-5xl font-light mb-4">{c.statsTitle}</h2>
              <p className="text-lg text-[var(--brand-muted)]">
                {c.statsSub} {GA_PERIOD && <span>({GA_PERIOD})</span>}
              </p>
            </div>
            {showStats && (
              <div className="grid sm:grid-cols-3 gap-6 mb-10">
                {c.statLabels.map((label, i) => (
                  <div key={label} className="rounded-[var(--radius-card)] bg-[var(--brand-surface)] p-8 text-center">
                    <div className="text-5xl font-light mb-2">{GA_STATS[i] ?? '— —'}</div>
                    <div className="text-sm uppercase tracking-[0.15em] text-[var(--brand-muted)]">{label}</div>
                  </div>
                ))}
              </div>
            )}
            <div className="grid md:grid-cols-2 gap-6">
              {shots.map((s, i) => (
                <figure key={i} className="rounded-[var(--radius-card)] bg-[var(--brand-surface)] p-3">
                  {s.src ? (
                    <img src={s.src} alt={s.alt[lang]} className="w-full rounded-[calc(var(--radius-card)-8px)]" loading="lazy" />
                  ) : (
                    <div className="aspect-[16/10] rounded-[calc(var(--radius-card)-8px)] border-2 border-dashed border-[var(--brand-line)] flex items-center justify-center text-sm text-[var(--brand-muted)] text-center p-6">
                      GA4 screenshot placeholder (dev only)
                      <br />
                      /public/images/agencias/
                    </div>
                  )}
                  <figcaption className="px-3 pt-3 pb-1 text-xs text-[var(--brand-muted)]">{c.shotCaption}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Pricing after free period */}
      <section className={`${panel} bg-[var(--brand-wash)]`}>
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-5xl font-light mb-4">{c.priceTitle}</h2>
            <p className="text-lg text-[var(--brand-muted)]">{c.priceSub}</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            {c.tiers.map((t) => (
              <div key={t.n} className="rounded-[var(--radius-card)] bg-[var(--brand-surface)] p-8 text-center">
                <div className="text-sm uppercase tracking-[0.15em] text-[var(--brand-muted)] mb-4">{t.n}</div>
                <div className="text-5xl font-light">{t.p}</div>
                <div className="text-sm text-[var(--brand-muted)] mt-2">{c.priceUnit}</div>
              </div>
            ))}
          </div>
          <p className="text-center text-sm text-[var(--brand-muted)] mt-6">{c.priceNote}</p>
        </div>
      </section>

      {/* Benefits */}
      <section className={`${panel} bg-[var(--brand-surface)]`}>
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl sm:text-5xl font-light text-center mb-14">{c.benefitsTitle}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10">
            {c.benefits.map((b) => (
              <div key={b.t} className="flex gap-4">
                <span className="mt-1 w-8 h-8 shrink-0 rounded-full bg-[var(--brand-wash)] flex items-center justify-center">
                  <Check className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-lg font-normal mb-1">{b.t}</h3>
                  <p className="text-[var(--brand-muted)] leading-relaxed">{b.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Form */}
      <section id="form" className={`${panel} bg-[var(--brand-wash)]`}>
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl sm:text-5xl font-light mb-4">{c.formTitle}</h2>
            <p className="text-lg text-[var(--brand-muted)]">{c.formSub}</p>
          </div>
          <div className="rounded-[var(--radius-card)] bg-[var(--brand-surface)] p-6 sm:p-10">
            {state === 'done' ? (
              <div className="text-center py-8">
                <div className="mx-auto mb-6 w-16 h-16 rounded-full bg-[var(--brand-wash)] flex items-center justify-center">
                  <Check className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-light mb-2">{c.ok.t}</h3>
                <p className="text-[var(--brand-muted)]">{c.ok.d}</p>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4" noValidate>
                <input className={input} type="text" placeholder={c.f.agency} aria-label={c.f.agency} value={form.agencyName} onChange={set('agencyName')} autoComplete="organization" required />
                <div className="grid sm:grid-cols-2 gap-4">
                  <input className={input} placeholder={c.f.first} aria-label={c.f.first} value={form.firstName} onChange={set('firstName')} autoComplete="given-name" />
                  <input className={input} placeholder={c.f.last} aria-label={c.f.last} value={form.lastName} onChange={set('lastName')} autoComplete="family-name" />
                </div>
                <input className={input} type="email" placeholder={c.f.email} aria-label={c.f.email} value={form.email} onChange={set('email')} autoComplete="email" />
                <input className={input} type="tel" placeholder={c.f.phone} aria-label={c.f.phone} value={form.phone} onChange={set('phone')} autoComplete="tel" />
                <label className="flex gap-3 items-center -mt-1 cursor-pointer">
                  <input type="checkbox" checked={whatsapp} onChange={(e) => setWhatsapp(e.target.checked)} className="w-5 h-5 shrink-0 accent-[var(--brand-accent)]" />
                  <span className="text-sm text-[var(--brand-muted)]">{c.f.wa}</span>
                </label>
                <input className={input} type="text" inputMode="url" placeholder={c.f.urlPh} aria-label={c.f.url} value={form.website} onChange={set('website')} autoComplete="url" />
                {/* honeypot */}
                <input type="text" name="company" tabIndex={-1} autoComplete="off" value={form.company} onChange={set('company')} className="hidden" aria-hidden="true" />

                <label className="flex gap-3 items-start pt-2 cursor-pointer">
                  <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 w-5 h-5 shrink-0 accent-[var(--brand-accent)]" />
                  <span className="text-sm leading-relaxed text-[var(--brand-muted)]">{c.f.consent}</span>
                </label>
                <p className="text-sm pl-8 space-x-4">
                  <Link href="/agencias/terminos" target="_blank" className="underline text-[var(--brand-ink)]">{c.f.terms}</Link>
                  <Link href="/privacy" target="_blank" className="underline text-[var(--brand-ink)]">{c.f.privacy}</Link>
                </p>

                {error && <p className="text-sm text-red-700" role="alert">{error}</p>}

                <button type="submit" disabled={state === 'sending'} className={`${btn} w-full bg-[var(--brand-accent)] text-white hover:bg-[var(--brand-accent-hover)] disabled:opacity-60`}>
                  {state === 'sending' ? (<><Loader2 className="w-4 h-4 animate-spin" /> {c.f.sending}</>) : c.f.submit}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className={`${panel} bg-[var(--brand-surface)] mb-3 sm:mb-4`}>
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl sm:text-5xl font-light text-center mb-12">{c.faqTitle}</h2>
          <div className="divide-y divide-[var(--brand-line)]">
            {c.faq.map((f, i) => (
              <div key={f.q}>
                <button className="w-full flex items-center justify-between gap-4 py-5 text-left" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
                  <span className="text-lg">{f.q}</span>
                  <ChevronDown className={`w-5 h-5 shrink-0 transition-transform ${open === i ? 'rotate-180' : ''}`} />
                </button>
                {open === i && <p className="pb-5 text-[var(--brand-muted)] leading-relaxed">{f.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
