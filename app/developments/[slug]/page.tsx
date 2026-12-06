import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Building2, Calendar, Check, FileDown, Layers, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import DevelopmentHomes from '@/components/DevelopmentHomes';
import DevelopmentEnquiryForm from '@/components/DevelopmentEnquiryForm';
import { supabaseServer } from '@/lib/supabase';
import { toWhatsAppNumber } from '@/lib/phone';
import {
  SITE_URL, STAGE_LABELS, UNIT_STAGE_LABELS, contactFor, fmtMoney, formatDelivery, getLiveUnits, jsonLdString, localised, safeMapEmbed, stagesPresent, summariseUnits,
  type Developer, type Development,
} from '@/lib/developments';

export const revalidate = 300;

type Row = Development & { developer: Developer | null };

async function getDevelopment(slug: string): Promise<Row | null> {
  const { data } = await supabaseServer
    .from('developments')
    .select('*, developer:developers(*)')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle();
  return (data as Row) || null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const d = await getDevelopment(slug);
  if (!d) return { title: 'Development not found' };
  const description =
    d.meta_description || localised(d.tagline_en, d.tagline) || localised(d.description_en, d.description).slice(0, 160);
  return {
    title: d.meta_title || `${d.name}${d.city ? ` in ${d.city}` : ''}`,
    description,
    alternates: { canonical: `/developments/${d.slug}` },
    openGraph: { title: d.meta_title || d.name, description, images: d.hero_image_url ? [d.hero_image_url] : undefined },
  };
}

export default async function DevelopmentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const dev = await getDevelopment(slug);
  if (!dev) notFound();

  const developer = dev.developer?.is_active ? dev.developer : null;
  const units = await getLiveUnits([dev.id]);
  const summary = summariseUnits(units).get(dev.id);
  const contact = contactFor(dev, developer);
  const wa = toWhatsAppNumber(contact.whatsapp);
  const mapEmbed = safeMapEmbed(dev.map_embed_url);
  const delivery = formatDelivery(dev.delivery_date);
  const description = localised(dev.description_en, dev.description);
  const tagline = localised(dev.tagline_en, dev.tagline);
  const place = [dev.address, dev.city, dev.state].filter(Boolean).join(', ');
  const gallery = (dev.gallery_images || []).filter(Boolean);

  const facts = [
    (stagesPresent(summary).length > 0 || dev.stage) && {
      icon: Layers,
      label: 'Stage',
      value: stagesPresent(summary).length > 0 ? stagesPresent(summary).map((st) => UNIT_STAGE_LABELS[st]).join(' · ') : STAGE_LABELS[dev.stage!],
    },
    delivery && { icon: Calendar, label: 'Delivery', value: delivery },
    dev.total_units != null && { icon: Building2, label: 'Total homes', value: String(dev.total_units) },
    (dev.city || dev.state) && { icon: MapPin, label: 'Location', value: [dev.city, dev.state].filter(Boolean).join(', ') },
  ].filter(Boolean) as { icon: typeof Layers; label: string; value: string }[];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Place',
    name: dev.name,
    description: description.slice(0, 500) || undefined,
    url: `${SITE_URL}/developments/${dev.slug}`,
    image: dev.hero_image_url ? [dev.hero_image_url, ...gallery] : undefined,
    address: { '@type': 'PostalAddress', streetAddress: dev.address || undefined, addressLocality: dev.city || undefined, addressRegion: dev.state || undefined, addressCountry: 'MX' },
    ...(dev.latitude != null && dev.longitude != null && { geo: { '@type': 'GeoCoordinates', latitude: dev.latitude, longitude: dev.longitude } }),
    ...(developer && { provider: { '@type': 'Organization', name: developer.name, url: `${SITE_URL}/developers/${developer.slug}` } }),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      <Header />
      <main className="min-h-screen bg-[var(--brand-bg)] pt-20 sm:pt-24 pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav className="mb-4 text-sm text-[var(--brand-muted)]">
            <Link href="/developments" className="hover:underline">Developments</Link> / {dev.name}
          </nav>

          {/* Hero panel */}
          <section className="relative overflow-hidden rounded-3xl bg-[var(--brand-wash)]">
            {dev.hero_image_url && <img src={dev.hero_image_url} alt={dev.name} className="h-[46vh] min-h-[320px] w-full object-cover" />}
            <div className={dev.hero_image_url ? 'absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent' : 'hidden'} />
            <div className={`${dev.hero_image_url ? 'absolute bottom-0 left-0 right-0 text-white' : 'text-[var(--brand-ink)]'} p-6 sm:p-10`}>
              <h1 className="text-3xl sm:text-5xl">{dev.name}</h1>
              {developer && (
                <p className="mt-2 text-sm sm:text-base opacity-90">
                  by <Link href={`/developers/${developer.slug}`} className="underline underline-offset-4">{developer.name}</Link>
                </p>
              )}
              {tagline && <p className="mt-3 max-w-2xl text-base sm:text-lg opacity-90">{tagline}</p>}
            </div>
          </section>

          {/* Key facts */}
          {(facts.length > 0 || (summary && summary.count > 0)) && (
            <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {facts.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3 rounded-2xl border border-[var(--brand-line)] bg-white p-4">
                  <Icon className="h-5 w-5 text-[var(--brand-muted)]" />
                  <div>
                    <div className="text-xs text-[var(--brand-muted)]">{label}</div>
                    <div className="text-[var(--brand-ink)]">{value}</div>
                  </div>
                </div>
              ))}
              {summary && (summary.fromMxn || summary.fromUsd) && (
                <div className="rounded-2xl border border-[var(--brand-line)] bg-white p-4">
                  <div className="text-xs text-[var(--brand-muted)]">Homes from</div>
                  {summary.fromMxn && <div className="text-[var(--brand-ink)]">{fmtMoney(summary.fromMxn)} MXN</div>}
                  {summary.fromUsd && <div className="text-xs text-[var(--brand-muted)]">{fmtMoney(summary.fromUsd)} USD</div>}
                </div>
              )}
            </section>
          )}

          {/* About + amenities */}
          {(description || (dev.amenities && dev.amenities.length > 0)) && (
            <section className="mt-10 grid gap-8 lg:grid-cols-3">
              {description && (
                <div className="lg:col-span-2">
                  <h2 className="mb-3 text-2xl text-[var(--brand-ink)]">About {dev.name}</h2>
                  <p className="whitespace-pre-line leading-relaxed text-[var(--brand-ink)]/90">{description}</p>
                  {dev.brochure_url && (
                    <a href={dev.brochure_url} target="_blank" rel="noopener noreferrer"
                       className="mt-5 inline-flex items-center gap-2 rounded-full border border-[var(--brand-ink)] px-5 py-2.5 text-sm text-[var(--brand-ink)] hover:bg-[var(--brand-ink)] hover:text-white transition-colors">
                      <FileDown className="h-4 w-4" /> Download brochure
                    </a>
                  )}
                </div>
              )}
              {dev.amenities && dev.amenities.length > 0 && (
                <div className="rounded-3xl border border-[var(--brand-line)] bg-white p-6">
                  <h2 className="mb-3 text-lg text-[var(--brand-ink)]">Amenities</h2>
                  <ul className="space-y-2 text-sm text-[var(--brand-ink)]">
                    {dev.amenities.map((a) => (
                      <li key={a} className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />{a}</li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          {/* Available homes */}
          <section className="mt-12" id="homes">
            <h2 className="mb-5 text-2xl text-[var(--brand-ink)]">
              Available homes{summary ? ` (${summary.count})` : ''}
            </h2>
            {units.length > 0 ? (
              <DevelopmentHomes units={units} />
            ) : (
              <p className="rounded-3xl border border-[var(--brand-line)] bg-white p-8 text-center text-[var(--brand-muted)]">
                No homes are listed yet. Send us an enquiry below for availability and pricing.
              </p>
            )}
          </section>

          {/* Gallery */}
          {gallery.length > 0 && (
            <section className="mt-12">
              <h2 className="mb-5 text-2xl text-[var(--brand-ink)]">Gallery</h2>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                {gallery.map((src, i) => (
                  <img key={`${src}-${i}`} src={src} alt={`${dev.name} ${i + 1}`} loading="lazy" className="aspect-[4/3] w-full rounded-2xl object-cover" />
                ))}
              </div>
            </section>
          )}

          {/* Location */}
          {(mapEmbed || place) && (
            <section className="mt-12">
              <h2 className="mb-3 text-2xl text-[var(--brand-ink)]">Location</h2>
              {place && <p className="mb-4 flex items-center gap-2 text-[var(--brand-muted)]"><MapPin className="h-4 w-4" />{place}</p>}
              {mapEmbed && (
                <iframe src={mapEmbed} title={`Map of ${dev.name}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
                        className="h-[360px] w-full rounded-3xl border border-[var(--brand-line)]" />
              )}
            </section>
          )}

          {/* Developer + enquiry */}
          <section className="mt-12 grid gap-8 lg:grid-cols-2" id="contact">
            <div className="space-y-6">
              {developer && (
                <div className="rounded-3xl border border-[var(--brand-line)] bg-white p-6">
                  <div className="text-xs text-[var(--brand-muted)]">Developer</div>
                  <div className="mt-2 flex items-center gap-4">
                    {developer.logo_url && <img src={developer.logo_url} alt={developer.name} className="h-14 w-14 rounded-xl object-contain" />}
                    <div>
                      <div className="text-lg text-[var(--brand-ink)]">{developer.name}</div>
                      <Link href={`/developers/${developer.slug}`} className="text-sm underline underline-offset-4 text-[var(--brand-muted)]">
                        View developer profile
                      </Link>
                    </div>
                  </div>
                </div>
              )}
              {(contact.email || contact.phone || wa) && (
                <div className="space-y-2 text-sm">
                  {contact.phone && <a href={`tel:${contact.phone}`} className="flex items-center gap-2 text-[var(--brand-ink)]"><Phone className="h-4 w-4" />{contact.phone}</a>}
                  {contact.email && <a href={`mailto:${contact.email}`} className="flex items-center gap-2 text-[var(--brand-ink)]"><Mail className="h-4 w-4" />{contact.email}</a>}
                  {wa && (
                    <a href={`https://wa.me/${wa}?text=${encodeURIComponent(`Hi, I'd like more information about ${dev.name}.`)}`} target="_blank" rel="noopener noreferrer"
                       className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-white">
                      <MessageCircle className="h-4 w-4" /> WhatsApp
                    </a>
                  )}
                </div>
              )}
            </div>
            <div className="rounded-3xl border border-[var(--brand-line)] bg-white p-6 sm:p-8">
              <h2 className="mb-4 text-xl text-[var(--brand-ink)]">Request information</h2>
              <DevelopmentEnquiryForm kind="development" id={dev.id} name={dev.name} />
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
