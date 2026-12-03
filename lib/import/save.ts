import { supabaseAdmin } from '@/lib/supabase';
import { safeFetch } from './safe-fetch';

const EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/jpg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

export type ImportSignup = {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  agent_user_id: string;
};

// Copies photos into our own storage, then saves the listing as a hidden draft owned by the agent.
export async function saveImportedDraft(
  signup: ImportSignup,
  row: Record<string, any>,
  photoUrls: string[],
  warnings: string[],
  sourceUrl: string
): Promise<{ ok: true; id: string; title: string; photos: number; warnings: string[] } | { ok: false; error: string }> {
  if (!supabaseAdmin) return { ok: false, error: 'Server error' };

  const images: string[] = [];
  const stamp = Date.now();
  for (let start = 0; start < photoUrls.length; start += 5) {
    const batch = photoUrls.slice(start, start + 5);
    const results = await Promise.all(
      batch.map(async (pu, j) => {
        try {
          const r = await safeFetch(pu, { accept: 'image/*', maxBytes: 8_000_000, timeoutMs: 15000 });
          const type = r.contentType.split(';')[0].trim().toLowerCase();
          if (!r.ok || !EXT[type] || r.buffer.length < 15_000) return null;
          const path = `imports/${signup.agent_user_id}/${stamp}_${start + j}.${EXT[type]}`;
          const { error } = await supabaseAdmin!.storage.from('properties').upload(path, r.buffer, { contentType: type, cacheControl: '31536000', upsert: false });
          if (error) return null;
          return supabaseAdmin!.storage.from('properties').getPublicUrl(path).data.publicUrl;
        } catch {
          return null;
        }
      })
    );
    results.forEach((u) => u && images.push(u));
  }
  if (images.length < 4 && !warnings.some((w) => w.startsWith('Only'))) warnings.push(`Only ${images.length} photos could be copied.`);

  // Was the signup phone ticked as WhatsApp? Best-effort lookup so imports keep working before the migration runs.
  let contactWhatsapp = false;
  try {
    const { data: wa, error: waErr } = await supabaseAdmin
      .from('agency_signups')
      .select('whatsapp')
      .eq('agent_user_id', signup.agent_user_id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    contactWhatsapp = !waErr && Boolean(wa?.whatsapp);
  } catch {
    contactWhatsapp = false;
  }

  const { data, error } = await supabaseAdmin
    .from('properties')
    .insert({
      ...row,
      images,
      agent_user_id: signup.agent_user_id,
      site: 'mexico-home-finder',
      approval_status: 'draft',
      status: 'draft',
      show_on_mhf: false,
      source: 'import',
      source_url: sourceUrl,
      contact_name: `${signup.first_name} ${signup.last_name}`,
      contact_email: signup.email,
      contact_phone: signup.phone,
      ...(contactWhatsapp ? { contact_whatsapp: true } : {}),
    })
    .select('id, title')
    .single();
  if (error) {
    console.error('import insert error:', error);
    return { ok: false, error: `Could not save: ${error.message}` };
  }
  return { ok: true, id: data.id, title: data.title, photos: images.length, warnings };
}
