import Link from 'next/link';
import type { Metadata } from 'next';
import { Building2, MapPin } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { supabaseServer } from '@/lib/supabase';
import { getUnitSummaries, localised, type Developer } from '@/lib/developments';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Developers in Mexico',
  description: 'Residential developers building across Mexico, with their current and upcoming developments.',
};

export default async function DevelopersPage() {
  const { data } = await supabaseServer
    .from('developers')
    .select('*')
    .eq('is_active', true)
    .order('featured', { ascending: false })
    .order('name');
  const developers = (data || []) as Developer[];

  const { data: devs } = await supabaseServer
    .from('developments')
    .select('id, developer_id')
    .eq('is_active', true)
    .not('developer_id', 'is', null);
  const idsByDeveloper = new Map<string, string[]>();
  (devs || []).forEach((d: any) => idsByDeveloper.set(d.developer_id, [...(idsByDeveloper.get(d.developer_id) || []), d.id]));
  const summaries = await getUnitSummaries((devs || []).map((d: any) => d.id));

  return (
    <>
      <Header />
      <main className="min-h-screen bg-[var(--brand-bg)] pt-24 sm:pt-28 pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <h1 className="text-3xl sm:text-4xl text-[var(--brand-ink)]">Developers</h1>
            <p className="mt-3 text-[var(--brand-muted)]">
              The companies behind Mexico&apos;s new residential developments.{' '}
              <Link href="/developments" className="underline underline-offset-4">Browse developments</Link>
            </p>
          </div>

          {developers.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {developers.map((dv) => {
                const ids = idsByDeveloper.get(dv.id) || [];
                const homes = ids.reduce((n, id) => n + (summaries.get(id)?.count || 0), 0);
                const tagline = localised(dv.tagline_en, dv.tagline);
                const hq = [dv.hq_city, dv.hq_state].filter(Boolean).join(', ');
                return (
                  <Link key={dv.id} href={`/developers/${dv.slug}`}
                        className="group block rounded-3xl border border-[var(--brand-line)] bg-white p-6 transition-shadow hover:shadow-lg">
                    <div className="flex items-center gap-4">
                      {dv.logo_url ? (
                        <img src={dv.logo_url} alt={dv.name} className="h-16 w-16 rounded-2xl object-contain" />
                      ) : (
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--brand-wash)] text-[var(--brand-muted)]"><Building2 className="h-7 w-7" /></div>
                      )}
                      <div>
                        <h2 className="text-xl text-[var(--brand-ink)]">{dv.name}</h2>
                        {hq && <p className="flex items-center gap-1 text-sm text-[var(--brand-muted)]"><MapPin className="h-3.5 w-3.5" />{hq}</p>}
                      </div>
                    </div>
                    {tagline && <p className="mt-4 line-clamp-2 text-sm text-[var(--brand-ink)]">{tagline}</p>}
                    <p className="mt-4 border-t border-[var(--brand-line)] pt-4 text-sm text-[var(--brand-muted)]">
                      {ids.length} {ids.length === 1 ? 'development' : 'developments'}{homes > 0 ? ` · ${homes} homes available` : ''}
                    </p>
                  </Link>
                );
              })}
            </div>
          ) : (
            <p className="rounded-3xl border border-[var(--brand-line)] bg-white p-10 text-center text-[var(--brand-muted)]">Developers are coming soon.</p>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
