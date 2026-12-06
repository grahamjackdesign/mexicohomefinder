'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Pencil, Eye } from 'lucide-react';
import { adminFetch } from '@/lib/admin-fetch';

type Row = { id: string; slug: string; name: string; hq_city: string | null; hq_state: string | null; is_active: boolean; featured: boolean; development_count: number };

export default function DevelopersAdmin() {
  const router = useRouter();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      const res = await adminFetch('/api/admin/developers');
      if (res.status === 401 || res.status === 403) return router.push('/');
      const d = await res.json();
      if (!res.ok) return setError(d.error || 'Failed to load');
      setRows(d.developers);
    })();
  }, [router]);

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-primary">Developers</h1>
            <p className="text-gray-600 mt-2">
              Companies behind developments. <Link href="/admin/developments" className="underline">Manage developments</Link>
            </p>
          </div>
          <Link href="/admin/developers/new" className="flex items-center gap-2 px-6 py-3 bg-secondary text-white font-semibold rounded-lg hover:bg-secondary-dark">
            <Plus className="w-5 h-5" /> New developer
          </Link>
        </div>
        {error && <p className="text-red-600 mb-4">{error}</p>}
        {!rows && !error && <p className="text-gray-500">Loading…</p>}
        {rows && rows.length === 0 && <p className="text-gray-500">No developers yet.</p>}
        <div className="space-y-3">
          {rows?.map((r) => (
            <div key={r.id} className="bg-white border border-gray-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-medium text-gray-900">{r.name}</p>
                <p className="text-sm text-gray-500">
                  /developers/{r.slug} · {[r.hq_city, r.hq_state].filter(Boolean).join(', ') || 'No HQ set'} · {r.development_count} {r.development_count === 1 ? 'development' : 'developments'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`px-2 py-1 rounded text-xs font-semibold ${r.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>{r.is_active ? 'Active' : 'Inactive'}</span>
                {r.featured && <span className="px-2 py-1 rounded text-xs font-semibold bg-yellow-100 text-yellow-800">Featured</span>}
                {r.is_active && <Link href={`/developers/${r.slug}`} target="_blank" className="p-2 text-gray-500 hover:text-gray-900" title="View"><Eye className="w-4 h-4" /></Link>}
                <Link href={`/admin/developers/${r.id}/edit`} className="p-2 text-gray-500 hover:text-gray-900" title="Edit"><Pencil className="w-4 h-4" /></Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
