'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { adminFetch } from '@/lib/admin-fetch';

type Row = {
  id: string; created_at: string; first_name: string; last_name: string; email: string; phone: string;
  website_url: string; status: string; company_name?: string; agent_user_id?: string; account_status?: string;
  counts: { draft: number; live: number };
};

export default function AgencyImports() {
  const router = useRouter();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      const res = await adminFetch('/api/admin/import/signups');
      if (res.status === 401 || res.status === 403) return router.push('/');
      const d = await res.json();
      if (!res.ok) return setError(d.error || 'Failed to load');
      setRows(d.signups);
    })();
  }, [router]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold text-gray-900">Agency imports</h1>
          <Link href="/admin/properties" className="text-sm text-gray-600 underline">Back to admin</Link>
        </div>
        {error && <p className="text-red-600 mb-4">{error}</p>}
        {!rows && !error && <p className="text-gray-500">Loading…</p>}
        {rows && rows.length === 0 && <p className="text-gray-500">No agency signups yet.</p>}
        <div className="space-y-3">
          {rows?.map((r) => (
            <Link key={r.id} href={`/admin/agency-imports/${r.id}`} className="block bg-white border border-gray-200 rounded-xl p-5 hover:border-gray-400 transition">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-gray-900">{r.company_name || `${r.first_name} ${r.last_name}`}</p>
                  <p className="text-sm text-gray-500">{r.first_name} {r.last_name} · {r.email} · {r.phone}</p>
                  <p className="text-sm text-gray-500">{r.website_url}</p>
                </div>
                <div className="text-right text-sm">
                  <span className={`inline-block px-3 py-1 rounded-full ${r.status === 'imported' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{r.status}</span>
                  <p className="text-gray-500 mt-2">{r.counts.draft} draft · {r.counts.live} live</p>
                  <p className="text-gray-400 text-xs mt-1">account: {r.account_status || (r.agent_user_id ? 'linked' : 'none')} · {new Date(r.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
