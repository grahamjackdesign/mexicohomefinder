import { NextRequest } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export type AgentContext = {
  userId: string;
  agent: { id: string; user_id: string; email: string; name: string | null };
};

// Resolves the signed-in agent from the Bearer token the dashboard sends.
// Returns null when the token is missing/invalid or the user has no agent_users profile.
export async function getAgent(req: NextRequest): Promise<AgentContext | null> {
  const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token || !supabaseAdmin) return null;

  const { data: { user } } = await supabaseAdmin.auth.getUser(token);
  if (!user) return null;

  const { data: agent } = await supabaseAdmin
    .from('agent_users')
    .select('id, user_id, email, name')
    .eq('user_id', user.id)
    .maybeSingle();
  if (!agent) return null;

  return { userId: user.id, agent };
}
