import Link from 'next/link';
import { Building2, MapPin } from 'lucide-react';
import { fmtMoney } from '@/lib/developments';
import { UNIT_STAGE_LABELS, formatMonthYear, type UnitStage } from '@/lib/development-stages';

export type PropertyDevelopment = {
  slug: string;
  name: string;
  city: string | null;
  state: string | null;
  /** Build stage of the home being viewed (not the whole development). */
  unitStage: UnitStage | null;
  unitDelivery: string | null;
  unitCount: number;
  fromMxn: number | null;
  fromUsd: number | null;
  developer: { slug: string; name: string; logo_url: string | null } | null;
};

// Shown on a listing that belongs to a development: where it sits, how many homes are available,
// and (quietly) who builds it.
export default function PropertyDevelopmentCard({ development: d }: { development: PropertyDevelopment }) {
  const place = [d.city, d.state].filter(Boolean).join(', ');
  return (
    <div className="mb-4 rounded-2xl border border-[var(--brand-line)] bg-white p-5">
      <p className="text-xs uppercase tracking-wide text-[var(--brand-muted)]">Part of a development</p>
      <Link href={`/developments/${d.slug}`} className="mt-1 block text-xl text-[var(--brand-ink)] hover:underline">
        {d.name}
      </Link>
      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--brand-muted)]">
        {place && <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{place}</span>}
      </div>
      {d.unitStage && (
        <p className="mt-3 text-sm text-[var(--brand-ink)]">
          <span className="rounded-full bg-[var(--brand-wash)] px-2.5 py-0.5 text-xs">This home: {UNIT_STAGE_LABELS[d.unitStage]}</span>
          {d.unitStage !== 'ready' && d.unitDelivery && (
            <span className="ml-2 text-[var(--brand-muted)]">estimated delivery {formatMonthYear(d.unitDelivery)}</span>
          )}
        </p>
      )}

      {d.unitCount > 0 && (
        <p className="mt-3 text-sm text-[var(--brand-ink)]">
          {d.unitCount} {d.unitCount === 1 ? 'home' : 'homes'} available
          {d.fromMxn ? <span className="text-[var(--brand-muted)]"> · from {fmtMoney(d.fromMxn)} MXN{d.fromUsd ? ` (${fmtMoney(d.fromUsd)} USD)` : ''}</span> : null}
        </p>
      )}

      <Link
        href={`/developments/${d.slug}#homes`}
        className="mt-4 block rounded-full border border-[var(--brand-ink)] px-4 py-2.5 text-center text-sm text-[var(--brand-ink)] transition-colors hover:bg-[var(--brand-ink)] hover:text-white"
      >
        {d.unitCount > 1 ? `View all ${d.unitCount} homes` : 'View the development'}
      </Link>

      {d.developer && (
        <Link
          href={`/developers/${d.developer.slug}`}
          className="mt-4 flex items-center gap-3 border-t border-[var(--brand-line)] pt-4 text-sm text-[var(--brand-muted)] hover:text-[var(--brand-ink)]"
        >
          {d.developer.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={d.developer.logo_url} alt="" className="h-8 w-8 shrink-0 rounded-md object-contain" />
          ) : (
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[var(--brand-wash)]"><Building2 className="h-4 w-4" /></span>
          )}
          <span>Developed by <span className="underline underline-offset-4">{d.developer.name}</span></span>
        </Link>
      )}
    </div>
  );
}
