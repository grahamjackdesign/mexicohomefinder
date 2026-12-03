import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { z } from 'zod';
import { Resend } from 'resend';
import { ADMIN_EMAIL } from '@/lib/admin-email';
import { supabaseAdmin } from '@/lib/supabase';
import { esc } from '@/lib/escape-html';
import { copy, AGENCY_TERMS_VERSION } from '@/lib/agency-copy';

const resend = new Resend(process.env.RESEND_API_KEY);

const schema = z.object({
  agencyName: z.string().trim().min(2).max(150),
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().min(6).max(40),
  website: z.string().trim().min(3).max(300),
  whatsapp: z.boolean().default(false),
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


const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://mexicohomefinder.com';
const FREE_MAIL = /^(gmail|hotmail|outlook|yahoo|icloud|live|prodigy|me|msn|protonmail)\./i;

// Does the email domain match the website domain? A hint for the admin, never a block.
function domainMatch(email: string, website: string): 'match' | 'freemail' | 'mismatch' {
  const ed = email.split('@')[1]?.toLowerCase() || '';
  if (FREE_MAIL.test(ed)) return 'freemail';
  try {
    const wd = new URL(website).hostname.replace(/^www\./, '').toLowerCase();
    return ed === wd || ed.endsWith('.' + wd) || wd.endsWith('.' + ed) ? 'match' : 'mismatch';
  } catch {
    return 'mismatch';
  }
}

type AccountResult = { status: 'created' | 'existing' | 'failed'; agentUserId?: string; link?: string };

// Creates the login + agent_users profile. The agent proves they own the email by using the set-password link.
async function createAgentAccount(a: { email: string; name: string; phone: string; company: string; lang: 'es' | 'en' }): Promise<AccountResult> {
  if (!supabaseAdmin) return { status: 'failed' };
  try {
    const { data: existing } = await supabaseAdmin.from('agent_users').select('id').ilike('email', a.email.replace(/[\\%_]/g, '\\$&')).maybeSingle();
    if (existing) return { status: 'existing', agentUserId: existing.id };

    const { data: auth, error: authErr } = await supabaseAdmin.auth.admin.createUser({
      email: a.email,
      password: crypto.randomBytes(24).toString('base64url'), // never used; they set their own via the link
      email_confirm: true,
    });
    if (authErr || !auth?.user) {
      console.error('agency account createUser error:', authErr);
      return { status: 'failed' };
    }

    const { data: agent, error: insErr } = await supabaseAdmin
      .from('agent_users')
      .insert({
        user_id: auth.user.id,
        email: a.email,
        name: a.name,
        phone: a.phone,
        company_name: a.company,
        role: 'agent',
        source: 'mhf',
      })
      .select('id')
      .single();
    if (insErr || !agent) {
      console.error('agency account agent_users insert error:', insErr);
      await supabaseAdmin.auth.admin.deleteUser(auth.user.id);
      return { status: 'failed' };
    }

    // Our own welcome page verifies this token itself (no redirect allow-list or PKCE needed).
    const { data: link, error: linkErr } = await supabaseAdmin.auth.admin.generateLink({
      type: 'recovery',
      email: a.email,
    });
    if (linkErr) console.error('agency account generateLink error:', linkErr);
    const hashed = link?.properties?.hashed_token;
    return {
      status: 'created',
      agentUserId: agent.id,
      link: hashed ? `${SITE}/list-property/welcome?token_hash=${encodeURIComponent(hashed)}&lang=${a.lang}` : undefined,
    };
  } catch (e) {
    console.error('agency account error:', e);
    return { status: 'failed' };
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

  const { data: signup, error } = await supabaseAdmin
    .from('agency_signups')
    .insert({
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
    })
    .select('id')
    .single();
  if (error || !signup) {
    console.error('agency_signups insert error:', error);
    return NextResponse.json({ error: 'generic' }, { status: 500 });
  }

  const email = d.email.toLowerCase();
  const account = await createAgentAccount({
    email,
    name: `${d.firstName} ${d.lastName}`,
    phone: d.phone,
    company: d.agencyName,
    lang: d.lang,
  });

  // New columns come from sql/agency_accounts.sql; if not run yet this just logs.
  const { error: updErr } = await supabaseAdmin
    .from('agency_signups')
    .update({ company_name: d.agencyName, agent_user_id: account.agentUserId ?? null, account_status: account.status })
    .eq('id', signup.id);
  if (updErr) console.error('agency_signups update error (run sql/agency_accounts.sql?):', updErr);

  // Separate best-effort writes so signups still work if sql/whatsapp_flag.sql hasn't been run yet.
  if (d.whatsapp) {
    const { error: waErr } = await supabaseAdmin.from('agency_signups').update({ whatsapp: true }).eq('id', signup.id);
    if (waErr) console.error('agency_signups whatsapp update error (run sql/whatsapp_flag.sql?):', waErr);
    if (account.agentUserId && account.status === 'created') {
      const { error: waErr2 } = await supabaseAdmin.from('agent_users').update({ whatsapp: true }).eq('id', account.agentUserId);
      if (waErr2) console.error('agent_users whatsapp update error:', waErr2);
    }
  }

  const match = domainMatch(email, website);
  const matchNote =
    match === 'match'
      ? 'Email domain matches the website.'
      : match === 'freemail'
      ? 'Free email address (cannot verify ownership of the site from it). Check before importing.'
      : 'WARNING: email domain does not match the website. Check before importing.';

  // Emails are best-effort: the signup is already saved.
  try {
    await resend.emails.send({
      from: 'MexicoHomeFinder <contact@mexicohomefinder.com>',
      to: ADMIN_EMAIL,
      replyTo: d.email,
      subject: `New agency signup: ${d.agencyName}`.replace(/[\r\n]+/g, ' '),
      html: `<h2>New agency signup (free 3 months)</h2>
<p><strong>${esc(d.agencyName)}</strong><br/>${esc(d.firstName)} ${esc(d.lastName)}<br/>${esc(d.email)}<br/>${esc(d.phone)}${d.whatsapp ? ' (WhatsApp)' : ''}<br/><a href="${esc(website)}">${esc(website)}</a></p>
<p>Consent to import listings: <strong>yes</strong> (terms ${esc(AGENCY_TERMS_VERSION)}, ${esc(d.lang)})</p>
<p>Account: <strong>${esc(account.status)}</strong>. ${esc(matchNote)}</p>`,
    });
    const es = d.lang === 'es';
    const intro = es
      ? 'Gracias por tu interés en publicar en Mexico Home Finder. Recibimos tu autorización para importar las propiedades de tu sitio web. Las revisaremos y las verás en tu panel antes de que se publiquen.'
      : 'Thanks for your interest in listing on Mexico Home Finder. We received your authorisation to import the properties from your website. We will review them and you will see them in your dashboard before they go live.';
    const access =
      account.status === 'created' && account.link
        ? `<p>${es ? 'Crea tu contraseña para acceder a tu panel:' : 'Set your password to open your dashboard:'}</p>
<p><a href="${esc(account.link)}">${es ? 'Crear contraseña y entrar' : 'Set password and sign in'}</a></p>
<p style="color:#666;font-size:13px">${es ? 'Si el botón no funciona, entra a' : 'If the link does not work, go to'} ${SITE}/list-property/forgot-password</p>`
        : account.status === 'existing'
        ? `<p>${es ? 'Ya tienes una cuenta con este correo. Entra aquí:' : 'You already have an account with this email. Log in here:'} <a href="${SITE}/list-property/login">${SITE}/list-property/login</a></p>`
        : '';
    await resend.emails.send({
      from: 'MexicoHomeFinder <contact@mexicohomefinder.com>',
      to: d.email,
      subject: es ? 'Recibimos tu solicitud — Mexico Home Finder' : 'We received your request — Mexico Home Finder',
      html: `<p>${es ? 'Hola' : 'Hi'} ${esc(d.firstName)},</p>
<p>${intro}</p>
${access}
<p>Mexico Home Finder</p>`,
    });
  } catch (e) {
    console.error('agency signup email error:', e);
  }

  return NextResponse.json({ ok: true });
}
