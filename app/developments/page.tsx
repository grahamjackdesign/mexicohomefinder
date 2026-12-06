import Link from 'next/link';
import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import DevelopmentCard from '@/components/DevelopmentCard';
import { supabaseServer } from '@/lib/supabase';
import { getUnitSummaries, type Development } from '@/lib/developments';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'New Developments in Mexico',
  description:
    'Browse new residential developments across Mexico: condos, gated communities and master-planned projects from established developers.',
};

export default async function DevelopmentsPage() {
  const { data } = await supabaseServer
    .from('developments')
    .select('*, developer:developers(id, slug, name)')
    .eq('is_active', true)
    .order('featured', { ascending: false })
    .order('created_at', { ascending: false });

  const developments = (data || []) as (Development & { developer: { id: string; slug: string; name: string } | null })[];
  const summaries = await getUnitSummaries(developments.map((d) => d.id));

  return (
    <>
      <Header />
      <main className="min-h-screen bg-[var(--brand-bg)] pt-24 sm:pt-28 pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <h1 className="text-3xl sm:text-4xl text-[var(--brand-ink)]">New developments in Mexico</h1>
            <p className="mt-3 text-[var(--brand-muted)]">
              Residential projects from established developers, with every available home in one place.{' '}
              <Link href="/developers" className="underline underline-offset-4">Browse developers</Link>
            </p>
          </div>

          {developments.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {developments.map((d) => (
                <DevelopmentCard key={d.id} development={d} developerName={d.developer?.name} summary={summaries.get(d.id)} />
              ))}
            </div>
          ) : (
            <p className="rounded-3xl border border-[var(--brand-line)] bg-white p-10 text-center text-[var(--brand-muted)]">
              New developments are coming soon.
            </p>
          )}

          <div className="mt-16 rounded-3xl border border-[var(--brand-line)] bg-white p-8 sm:p-10">
            <h2 className="text-2xl text-[var(--brand-ink)]">Developing in Mexico?</h2>
            <p className="mt-2 max-w-2xl text-[var(--brand-muted)]">
              We give your development its own page and your company its own profile, in front of buyers searching
              across Mexico. Get in touch and we will set it up for you.
            </p>
            <Link
              href="/#contact-form"
              className="mt-5 inline-block rounded-full bg-[var(--brand-accent)] px-6 py-3 text-sm text-white hover:bg-[var(--brand-accent-hover)] transition-colors"
            >
              Talk to us
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
