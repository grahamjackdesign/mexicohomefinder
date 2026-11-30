import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

// Emails allowed to use admin API routes. Override with ADMIN_EMAILS (comma-separated).
const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || 'jack@mexicohomefinder.com')
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

/**
 * Verifies the caller's Supabase access token (Authorization: Bearer <token>)
 * and that the user is an admin. Returns a NextResponse to send back if the
 * check fails, or null if the caller is an authorised admin.
 */
export async function requireAdmin(req: NextRequest): Promise<NextResponse | null> {
  if (!supabaseAdmin) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
  const header = req.headers.get('authorization') || '';
  const token = header.toLowerCase().startsWith('bearer ') ? header.slice(7).trim() : '';
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  const email = data?.user?.email?.toLowerCase();
  if (error || !email || !ADMIN_EMAILS.includes(email)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  return null;
}
