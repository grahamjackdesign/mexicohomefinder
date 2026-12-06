import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { supabaseAdmin } from '@/lib/supabase';
import { requireAdmin } from '@/lib/admin-auth';

const BUCKET = 'properties'; // existing public bucket (2 MB per-file limit)
const MAX_BYTES = 2 * 1024 * 1024;
const FOLDERS = ['developers', 'developments'] as const;

// Identify the image from its first bytes, not from the name or type the browser claims.
// SVG is deliberately not accepted: it can carry scripts and would be served from the storage domain.
function sniff(b: Buffer): { ext: string; type: string } | null {
  if (b.length > 12 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { ext: 'png', type: 'image/png' };
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: 'jpg', type: 'image/jpeg' };
  if (b.length > 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return { ext: 'webp', type: 'image/webp' };
  return null;
}

// POST multipart: file + folder ('developers' | 'developments'). Returns { url }.
export async function POST(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  const form = await req.formData().catch(() => null);
  const file = form?.get('file');
  const folder = String(form?.get('folder') ?? '');
  if (!(file instanceof File) || !(FOLDERS as readonly string[]).includes(folder)) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: 'Image is over 2 MB. Try a smaller one.' }, { status: 413 });
  }
  const buf = Buffer.from(await file.arrayBuffer());
  const kind = sniff(buf);
  if (!kind) return NextResponse.json({ error: 'Use a PNG, JPG or WebP image.' }, { status: 415 });

  const path = `developments/${folder}/${Date.now()}-${randomUUID()}.${kind.ext}`;
  const { error } = await supabaseAdmin!.storage.from(BUCKET).upload(path, buf, {
    contentType: kind.type,
    cacheControl: '31536000',
    upsert: false,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const { data } = supabaseAdmin!.storage.from(BUCKET).getPublicUrl(path);
  return NextResponse.json({ url: data.publicUrl });
}
