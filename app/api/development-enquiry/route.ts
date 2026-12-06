import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { Resend } from 'resend';
import { supabaseAdmin, supabaseServer } from '@/lib/supabase';
import { ADMIN_EMAIL } from '@/lib/admin-email';
import { esc } from '@/lib/escape-html';
import { contactFor } from '@/lib/developments';

const resend = new Resend(process.env.RESEND_API_KEY);

const schema = z.object({
  kind: z.enum(['development', 'developer']),
  id: z.string().uuid(),
  name: z.string().trim().min(1).max(150),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(50).optional().default(''),
  message: z.string().trim().max(4000).optional().default(''),
  website: z.string().max(200).optional().default(''), // honeypot: real visitors never fill this in
});

// Enquiry about a development or a developer. Goes to the development's contact (falling back to its
// developer's, then to us); ADMIN_EMAIL always gets a copy.
export async function POST(req: NextRequest) {
  let parsed;
  try {
    parsed = schema.safeParse(await req.json());
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
  if (!parsed.success) return NextResponse.json({ error: 'Please check the form and try again.' }, { status: 400 });
  const { kind, id, name, email, phone, message, website } = parsed.data;

  // Bots get a fake success so they don't retry.
  if (website) return NextResponse.json({ success: true });

  const db = supabaseAdmin || supabaseServer;
  let subjectName: string;
  let recipient: string | null;

  if (kind === 'development') {
    const { data: dev } = await db
      .from('developments')
      .select('name, contact_email, contact_phone, contact_whatsapp, developer:developers(contact_email, contact_phone, contact_whatsapp)')
      .eq('id', id)
      .eq('is_active', true)
      .maybeSingle();
    if (!dev) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    subjectName = dev.name;
    recipient = contactFor(dev, (dev as any).developer ?? null).email;
  } else {
    const { data: dv } = await db.from('developers').select('name, contact_email').eq('id', id).eq('is_active', true).maybeSingle();
    if (!dv) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    subjectName = dv.name;
    recipient = dv.contact_email?.trim() || null;
  }

  const to = recipient || ADMIN_EMAIL;
  const label = kind === 'development' ? 'Development / Desarrollo' : 'Developer / Desarrollador';

  const html = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:560px;margin:0 auto;color:#222;">
      <h2 style="margin:0 0 4px;">New enquiry / Nueva consulta</h2>
      <p style="margin:0 0 20px;color:#666;font-size:13px;">via Mexico Home Finder</p>
      <p style="margin:0 0 4px;font-size:11px;color:#999;text-transform:uppercase;letter-spacing:.5px;">${label}</p>
      <p style="margin:0 0 20px;font-size:17px;font-weight:600;">${esc(subjectName)}</p>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <tr><td style="padding:8px 0;color:#888;width:110px;">Name / Nombre</td><td style="padding:8px 0;font-weight:600;">${esc(name)}</td></tr>
        <tr><td style="padding:8px 0;color:#888;">Email</td><td style="padding:8px 0;"><a href="mailto:${esc(email)}">${esc(email)}</a></td></tr>
        ${phone ? `<tr><td style="padding:8px 0;color:#888;">Phone / Teléfono</td><td style="padding:8px 0;">${esc(phone)}</td></tr>` : ''}
      </table>
      ${message ? `<p style="margin:20px 0 6px;font-size:11px;color:#999;text-transform:uppercase;letter-spacing:.5px;">Message / Mensaje</p><p style="margin:0;white-space:pre-wrap;line-height:1.6;">${esc(message)}</p>` : ''}
    </div>`;

  try {
    await resend.emails.send({
      from: 'MexicoHomeFinder <contact@mexicohomefinder.com>',
      to,
      ...(to.toLowerCase() !== ADMIN_EMAIL.toLowerCase() ? { bcc: ADMIN_EMAIL } : {}),
      replyTo: email,
      subject: `New enquiry: ${subjectName}`,
      html,
    });
  } catch (err) {
    console.error('development-enquiry email failed', err);
    return NextResponse.json({ error: 'Could not send your message. Please try again.' }, { status: 502 });
  }

  return NextResponse.json({ success: true });
}
