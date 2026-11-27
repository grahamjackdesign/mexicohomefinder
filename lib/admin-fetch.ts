import { supabase } from '@/lib/supabase';

/** fetch() wrapper for admin API routes: attaches the current user's access token. */
export async function adminFetch(input: string, init: RequestInit = {}) {
  const { data: { session } } = await supabase.auth.getSession();
  const headers = new Headers(init.headers);
  if (session?.access_token) {
    headers.set('Authorization', `Bearer ${session.access_token}`);
  }
  return fetch(input, { ...init, headers });
}
