import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Building2, Calendar, Globe, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import DevelopmentCard from '@/components/DevelopmentCard';
import DevelopmentEnquiryForm from '@/components/DevelopmentEnquiryForm';
import { supabaseServer } from '@/lib/supabase';
import { toWhatsAppNumber } from '@/lib/phone';
import { SITE_URL, getUnitSummaries, jsonLdString, localised, type Developer, type Development } from '@/lib/developments';

export const revalidate = 300;

async function getDeveloper(slug: string): Promise<Developer | null> {
  const { data } = await supabaseServer.from('developers').select('*').eq('slug', slug).eq('is_active', true).maybeSingle();
  return (data as Developer) || null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const dv = await getDeveloper(slug);
  if (!dv) return { title: 'Developer not found' };
  const description = dv.meta_description || localised(dv.tagline_en, dv.tagline) || localised(dv.description_en, dv.description).slice(0, 160);
  return {
    title: dv.meta_title || `${dv.name}: developments in Mexico`,
    description,
    alternates: { canonical: `/developers/${dv.slug}` },
    openGraph: { title: dv.meta_title || dv.name, description, images: dv.hero_image_url ? [dv.hero_image_url] : dv.logo_url ? [dv.logo_url] : undefined },
  };
}

export default async function DeveloperPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const dv = await getDeveloper(slug);
  if (!dv) notFound();

  const { data } = await supabaseServer
    .from('developments')
    .select('*')
    .eq('developer_id', dv.id)
    .eq('is_active', true)
    .order('featured', { ascending: false })
    .order('created_at', { ascending: false });
  const developments = (data || []) as Development[];
  const summaries = await getUnitSummaries(developments.map((d) => d.id));
  const totalHomes = developments.reduce((n, d) => n + (summaries.get(d.id)?.count || 0), 0);

  const description = localised(dv.description_en, dv.description);
  const tagline = localised(dv.tagline_en, dv.tagline);
  const hq = [dv.hq_city, dv.hq_state].filter(Boolean).join(', ');
  const wa = toWhatsAppNumber(dv.contact_whatsapp);
  const website = dv.website_url && /^https?:\/\//i.test(dv.website_url) ? dv.website_url : null;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: dv.name,
    legalName: dv.legal_name || undefined,
    url: `${SITE_URL}/developers/${dv.slug}`,
    sameAs: website ? [website] : undefined,
    logo: dv.logo_url || undefined,
    description: description.slice(0, 500) || undefined,
    foundingDate: dv.year_founded ? String(dv.year_founded) : undefined,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      <Header />
      <main className="min-h-screen bg-[var(--brand-bg)] pt-20 sm:pt-24 pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav className="mb-4 text-sm text-[var(--brand-muted)]">
            <Link href="/developers" className="hover:underline">Developers</Link> / {dv.name}
          </nav>

          <section className="overflow-hidden rounded-3xl border border-[var(--brand-line)] bg-white">
            {dv.hero_image_url && <img src={dv.hero_image_url} alt={dv.name} className="h-56 w-full object-cover sm:h-72" />}
            <div className="flex flex-col gap-6 p-6 sm:p-10 md:flex-row md:items-center">
              {dv.logo_url ? (
                <img src={dv.logo_url} alt={dv.name} className="h-24 w-24 rounded-2xl object-contain" />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-[var(--brand-wash)] text-[var(--brand-muted)]"><Building2 className="h-10 w-10" /></div>
              )}
              <div className="flex-1">
                <h1 className="text-3xl sm:text-4xl text-[var(--brand-ink)]">{dv.name}</h1>
                {tagline && <p className="mt-2 text-[var(--brand-muted)]">{tagline}</p>}
                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--brand-muted)]">
                  {hq && <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" />{hq}</span>}
                  {dv.year_founded && <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" />Founded {dv.year_founded}</span>}
                  <span className="flex items-center gap-1.5"><Building2 className="h-4 w-4" />{developments.length} {developments.length === 1 ? 'development' : 'developments'}{totalHomes > 0 ? ` · ${totalHomes} homes available` : ''}</span>
                  {website && <a href={website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 underline underline-offset-4"><Globe className="h-4 w-4" />Website</a>}
                </div>
              </div>
            </div>
          </section>

          {description && (
            <section className="mt-10 max-w-3xl">
              <h2 className="mb-3 text-2xl text-[var(--brand-ink)]">About {dv.name}</h2>
              <p className="whitespace-pre-line leading-relaxed text-[var(--brand-ink)]/90">{description}</p>
            </section>
          )}

          <section className="mt-12">
            <h2 className="mb-5 text-2xl text-[var(--brand-ink)]">Developments by {dv.name}</h2>
            {developments.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {developments.map((d) => <DevelopmentCard key={d.id} development={d} summary={summaries.get(d.id)} />)}
              </div>
            ) : (
              <p className="rounded-3xl border border-[var(--brand-line)] bg-white p-8 text-center text-[var(--brand-muted)]">No developments published yet.</p>
            )}
          </section>

          <section className="mt-12 grid gap-8 lg:grid-cols-2" id="contact">
            <div className="space-y-2 text-sm">
              {dv.contact_phone && <a href={`tel:${dv.contact_phone}`} className="flex items-center gap-2 text-[var(--brand-ink)]"><Phone className="h-4 w-4" />{dv.contact_phone}</a>}
              {dv.contact_email && <a href={`mailto:${dv.contact_email}`} className="flex items-center gap-2 text-[var(--brand-ink)]"><Mail className="h-4 w-4" />{dv.contact_email}</a>}
              {wa && (
                <a href={`https://wa.me/${wa}?text=${encodeURIComponent(`Hi, I'd like more information about ${dv.name}.`)}`} target="_blank" rel="noopener noreferrer"
                   className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-white"><MessageCircle className="h-4 w-4" /> WhatsApp</a>
              )}
            </div>
            <div className="rounded-3xl border border-[var(--brand-line)] bg-white p-6 sm:p-8">
              <h2 className="mb-4 text-xl text-[var(--brand-ink)]">Contact {dv.name}</h2>
              <DevelopmentEnquiryForm kind="developer" id={dv.id} name={dv.name} />
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
