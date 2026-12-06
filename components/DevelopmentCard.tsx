import Link from 'next/link';
import { MapPin, Building2 } from 'lucide-react';
import { Development, STAGE_LABELS, UNIT_STAGE_LABELS, UnitSummary, fmtMoney, formatDelivery, localised, stagesPresent } from '@/lib/developments';

export default function DevelopmentCard({
  development,
  developerName,
  summary,
}: {
  development: Development;
  developerName?: string | null;
  summary?: UnitSummary;
}) {
  const tagline = localised(development.tagline_en, development.tagline);
  const place = [development.city, development.state].filter(Boolean).join(', ');
  const delivery = formatDelivery(development.delivery_date);

  return (
    <Link
      href={`/developments/${development.slug}`}
      className="group block overflow-hidden rounded-3xl border border-[var(--brand-line)] bg-white transition-shadow hover:shadow-lg"
    >
      <div className="relative aspect-[4/3] bg-[var(--brand-wash)]">
        {development.hero_image_url ? (
          <img
            src={development.hero_image_url}
            alt={development.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[var(--brand-muted)]">
            <Building2 className="h-10 w-10" />
          </div>
        )}
        {/* Stages of the homes on offer; falls back to the project's overall status */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {stagesPresent(summary).length > 0
            ? stagesPresent(summary).map((st) => (
                <span key={st} className="rounded-full bg-white/95 px-3 py-1 text-xs text-[var(--brand-ink)]">{UNIT_STAGE_LABELS[st]}</span>
              ))
            : development.stage && (
                <span className="rounded-full bg-white/95 px-3 py-1 text-xs text-[var(--brand-ink)]">{STAGE_LABELS[development.stage]}</span>
              )}
        </div>
      </div>
      <div className="p-5">
        <h3 className="text-xl text-[var(--brand-ink)]">{development.name}</h3>
        {developerName && <p className="text-sm text-[var(--brand-muted)]">by {developerName}</p>}
        {place && (
          <p className="mt-2 flex items-center gap-1 text-sm text-[var(--brand-muted)]">
            <MapPin className="h-4 w-4" /> {place}
          </p>
        )}
        {tagline && <p className="mt-3 line-clamp-2 text-sm text-[var(--brand-ink)]">{tagline}</p>}
        <div className="mt-4 flex items-end justify-between border-t border-[var(--brand-line)] pt-4 text-sm">
          <div className="text-[var(--brand-muted)]">
            {summary && summary.count > 0 ? `${summary.count} ${summary.count === 1 ? 'home' : 'homes'} available` : delivery ? `Delivery ${delivery}` : 'Details coming soon'}
          </div>
          {summary && (summary.fromMxn || summary.fromUsd) && (
            <div className="text-right">
              <div className="text-xs text-[var(--brand-muted)]">From</div>
              {summary.fromMxn && <div className="text-[var(--brand-ink)]">{fmtMoney(summary.fromMxn)} MXN</div>}
              {summary.fromUsd && <div className="text-xs text-[var(--brand-muted)]">{fmtMoney(summary.fromUsd)} USD</div>}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
