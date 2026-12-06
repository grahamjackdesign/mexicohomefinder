'use client';

import { useState } from 'react';
import { CheckCircle, Loader2, Send } from 'lucide-react';

const inputClass =
  'w-full rounded-2xl border border-[var(--brand-line)] bg-white px-4 py-3 text-sm text-[var(--brand-ink)] placeholder:text-[var(--brand-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-accent)]/30';

export default function DevelopmentEnquiryForm({
  kind,
  id,
  name,
}: {
  kind: 'development' | 'developer';
  id: string;
  name: string;
}) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: `Hi, I'd like more information about ${name}.`,
    website: '', // honeypot
  });
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError('');
    try {
      const res = await fetch('/api/development-enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, id, ...form }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || 'Something went wrong. Please try again.');
      }
      setDone(true);
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSending(false);
    }
  };

  if (done) {
    return (
      <div className="rounded-3xl bg-white border border-[var(--brand-line)] p-8 text-center">
        <CheckCircle className="w-10 h-10 mx-auto mb-3 text-green-600" />
        <p className="text-lg text-[var(--brand-ink)]">Thank you, we have your message.</p>
        <p className="text-sm text-[var(--brand-muted)] mt-1">Gracias, recibimos tu mensaje.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <input className={inputClass} placeholder="Your name" value={form.name} onChange={set('name')} required maxLength={150} />
      <div className="grid sm:grid-cols-2 gap-3">
        <input className={inputClass} type="email" placeholder="Email" value={form.email} onChange={set('email')} required maxLength={200} />
        <input className={inputClass} type="tel" placeholder="Phone / WhatsApp (optional)" value={form.phone} onChange={set('phone')} maxLength={50} />
      </div>
      <textarea className={inputClass} rows={4} value={form.message} onChange={set('message')} maxLength={4000} />
      {/* Honeypot: hidden from people, filled by bots */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={form.website}
        onChange={set('website')}
        className="absolute left-[-9999px] h-0 w-0 opacity-0"
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={sending}
        className="inline-flex items-center gap-2 rounded-full bg-[var(--brand-accent)] px-6 py-3 text-sm text-white hover:bg-[var(--brand-accent-hover)] transition-colors disabled:opacity-60"
      >
        {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        Send enquiry
      </button>
    </form>
  );
}
