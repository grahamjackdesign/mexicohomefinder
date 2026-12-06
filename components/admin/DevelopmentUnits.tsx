'use client';

import { useState } from 'react';
import Link from 'next/link';
import { adminFetch } from '@/lib/admin-fetch';
import PropertySearch from '@/components/admin/PropertySearch';

type Unit = {
  id: string; mhf_ref: string | null; title: string; title_en: string | null; price: number; currency: string | null;
  listing_type: string; status: string; show_on_mhf: boolean; approval_status: string | null; listing_status: string | null;
  bedrooms: number | null; bathrooms: number | null; neighborhood: string | null;
};

// A unit only appears on the public development page when it is live on MHF.
function visibility(u: Unit): { label: string; className: string } {
  if (u.status !== 'active') return { label: u.status, className: 'bg-gray-100 text-gray-600' };
  if (u.approval_status && u.approval_status !== 'approved') return { label: u.approval_status, className: 'bg-amber-50 text-amber-700' };
  if (!u.show_on_mhf) return { label: 'Not shown on MHF', className: 'bg-gray-100 text-gray-600' };
  if (u.listing_status === 'sold' || u.listing_status === 'rented') return { label: u.listing_status, className: 'bg-gray-100 text-gray-600' };
  return { label: 'Live', className: 'bg-green-50 text-green-700' };
}

export default function DevelopmentUnits({ developmentId, units, onChanged }: { developmentId: string; units: Unit[]; onChanged: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const send = async (body: { add?: string[]; remove?: string[] }) => {
    setBusy(true);
    setError('');
    const res = await adminFetch(`/api/admin/developments/${developmentId}/units`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    setBusy(false);
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      return setError(d.error || 'Could not update');
    }
    onChanged();
  };

  const add = (p: Record<string, any>) => {
    if (units.some((u) => u.id === p.id)) return setError('That home is already in this development.');
    if (p.development_id && p.development_id !== developmentId && !confirm('This home is already assigned to another development. Move it here?')) return;
    send({ add: [p.id] });
  };

  const live = units.filter((u) => visibility(u).label === 'Live').length;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h2 className="text-xl font-semibold text-primary mb-1">Homes in this development</h2>
      <p className="text-sm text-gray-500 mb-4">
        {units.length} assigned · {live} live on the public page. Adding a home here does not publish it; it must also be approved and switched on for MHF.
      </p>
      <div className="mb-4"><PropertySearch onSelect={add} /></div>
      {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
      {units.length === 0 && <p className="text-gray-500 text-sm">No homes assigned yet. Search above by MHF ref or title.</p>}
      <div className="divide-y divide-gray-100">
        {units.map((u) => {
          const v = visibility(u);
          return (
            <div key={u.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{u.title_en || u.title}</p>
                <p className="text-xs text-gray-500">
                  {u.mhf_ref} · {u.bedrooms ?? '–'} bd · {u.bathrooms ?? '–'} ba · ${Number(u.price).toLocaleString('en-US')} {u.currency}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className={`px-2 py-1 rounded text-xs ${v.className}`}>{v.label}</span>
                <Link href={`/properties/${u.id}`} target="_blank" className="text-xs underline text-gray-500">View</Link>
                <button disabled={busy} onClick={() => send({ remove: [u.id] })} className="text-xs text-red-600 hover:underline disabled:opacity-50">Remove</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
