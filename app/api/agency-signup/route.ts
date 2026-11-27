import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { z } from 'zod';
import { Resend } from 'resend';
import { supabaseAdmin } from '@/lib/supabase';
import { esc } from '@/lib/escape-html';
import { copy, AGENCY_TERMS_VERSION } from '@/lib/agency-copy';

const resend = new Resend(process.env.RESEND_API_KEY);
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'jack@brokerlink.mx';

const schema = z.object({
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().min(6).max(40),
  website: z.string().trim().min(3).max(300),
  consent: z.literal(true),
  lang: z.enum(['es', 'en']).default('es'),
  company: z.string().optional(), // honeypot
  utm: z.record(z.string(), z.string()).optional(),
});

const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

function normaliseUrl(raw: string): string | null {
  try {
    const u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    if (!['http:', 'https:'].includes(u.protocol) || !u.hostname.includes('.')) return null;
    return u.toString();
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (limited(ip)) return NextResponse.json({ error: 'rate' }, { status: 429 });

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'generic' }, { status: 400 }); }

  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'invalid' }, { status: 400 });
  const d = parsed.data;

  // Honeypot: pretend success so bots learn nothing
  if (d.company) return NextResponse.json({ ok: true });

  const website = normaliseUrl(d.website);
  if (!website) return NextResponse.json({ error: 'url' }, { status: 400 });

  if (!supabaseAdmin) return NextResponse.json({ error: 'generic' }, { status: 500 });

  const { error } = await supabaseAdmin.from('agency_signups').insert({
    first_name: d.firstName,
    last_name: d.lastName,
    email: d.email.toLowerCase(),
    phone: d.phone,
    website_url: website,
    consent_import: true,
    consent_text: copy[d.lang].f.consent, // exact wording the person agreed to
    terms_version: AGENCY_TERMS_VERSION,
    lang: d.lang,
    ip_hash: crypto.createHash('sha256').update(ip).digest('hex'),
    user_agent: req.headers.get('user-agent')?.slice(0, 300) || null,
    utm: d.utm || null,
  });
  if (error) {
    console.error('agency_signups insert error:', error);
    return NextResponse.json({ error: 'generic' }, { status: 500 });
  }

  // Emails are best-effort: the signup is already saved.
  try {
    await resend.emails.send({
      from: 'MexicoHomeFinder <contact@mexicohomefinder.com>',
      to: ADMIN_EMAIL,
      replyTo: d.email,
      subject: `New agency signup: ${d.firstName} ${d.lastName}`.replace(/[\r\n]+/g, ' '),
      html: `<h2>New agency signup (free 6 months)</h2>
<p><strong>${esc(d.firstName)} ${esc(d.lastName)}</strong><br/>${esc(d.email)}<br/>${esc(d.phone)}<br/><a href="${esc(website)}">${esc(website)}</a></p>
<p>Consent to import listings: <strong>yes</strong> (terms ${esc(AGENCY_TERMS_VERSION)}, ${esc(d.lang)})</p>`,
    });
    const es = d.lang === 'es';
    await resend.emails.send({
      from: 'MexicoHomeFinder <contact@mexicohomefinder.com>',
      to: d.email,
      subject: es ? 'Recibimos tu solicitud — Mexico Home Finder' : 'We received your request — Mexico Home Finder',
      html: `<p>${es ? 'Hola' : 'Hi'} ${esc(d.firstName)},</p>
<p>${es
  ? 'Gracias por tu interés en publicar en Mexico Home Finder. Recibimos tu autorización para importar las propiedades de tu sitio web y te escribiremos pronto. Puedes pedir que retiremos tus propiedades en cualquier momento respondiendo a este correo.'
  : 'Thanks for your interest in listing on Mexico Home Finder. We received your authorisation to import the properties from your website and will be in touch shortly. You can ask us to remove your listings at any time by replying to this email.'}</p>
<p>Mexico Home Finder</p>`,
    });
  } catch (e) {
    console.error('agency signup email error:', e);
  }

  return NextResponse.json({ ok: true });
}
