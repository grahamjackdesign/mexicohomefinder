import { notFound, permanentRedirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase';

// Legacy: development pages used to live at the site root (/laluminaria). They now live at
// /developments/[slug]. Known slugs redirect; anything else is a proper 404 (this used to render
// a hardcoded La Luminaria page for every unmatched URL).
export default async function LegacyDevelopmentRedirect({ params }: { params: Promise<{ developmentSlug: string }> }) {
  const { developmentSlug } = await params;
  const { data } = await supabaseServer
    .from('developments')
    .select('slug')
    .eq('slug', developmentSlug)
    .eq('is_active', true)
    .maybeSingle();
  if (!data) notFound();
  permanentRedirect(`/developments/${data.slug}`);
}
