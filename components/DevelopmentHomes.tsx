'use client';

import { useState } from 'react';
import PropertyCard from '@/components/PropertyCard';
import { UNIT_STAGES, UNIT_STAGE_LABELS, type UnitStage } from '@/lib/development-stages';

type Unit = { id: string; construction_stage?: UnitStage | null } & Record<string, any>;

// The homes grid on a development page, with filter chips when the homes are at different stages.
export default function DevelopmentHomes({ units }: { units: Unit[] }) {
  const [filter, setFilter] = useState<'all' | UnitStage>('all');
  const counts: Partial<Record<UnitStage, number>> = {};
  units.forEach((u) => { if (u.construction_stage) counts[u.construction_stage] = (counts[u.construction_stage] || 0) + 1; });
  const present = UNIT_STAGES.filter((st) => counts[st]);
  const shown = filter === 'all' ? units : units.filter((u) => u.construction_stage === filter);

  const chip = (active: boolean) =>
    `rounded-full border px-4 py-1.5 text-sm transition-colors ${
      active
        ? 'border-[var(--brand-ink)] bg-[var(--brand-ink)] text-white'
        : 'border-[var(--brand-line)] bg-white text-[var(--brand-ink)] hover:bg-[var(--brand-wash)]'
    }`;

  return (
    <div>
      {present.length > 1 && (
        <div className="mb-5 flex flex-wrap gap-2">
          <button type="button" className={chip(filter === 'all')} onClick={() => setFilter('all')}>All ({units.length})</button>
          {present.map((st) => (
            <button key={st} type="button" className={chip(filter === st)} onClick={() => setFilter(st)}>
              {UNIT_STAGE_LABELS[st]} ({counts[st]})
            </button>
          ))}
        </div>
      )}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p) => <PropertyCard key={p.id} property={p as any} />)}
      </div>
    </div>
  );
}
