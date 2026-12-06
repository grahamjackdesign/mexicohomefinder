'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Pencil, Eye } from 'lucide-react';
import { adminFetch } from '@/lib/admin-fetch';

type Row = {
  id: string; slug: string; name: string; city: string | null; state: string | null; is_active: boolean; featured: boolean;
  unit_count: number; developer: { id: string; name: string } | null; hero_image_url: string | null;
};

export default function DevelopmentsAdminPage() {
  const router = useRouter();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      const res = await adminFetch('/api/admin/developments');
      if (res.status === 401 || res.status === 403) return router.push('/');
      const d = await res.json();
      if (!res.ok) return setError(d.error || 'Failed to load');
      setRows(d.developments);
    })();
  }, [router]);

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-primary">Developments</h1>
            <p className="text-gray-600 mt-2">
              Large residential projects and their homes. <Link href="/admin/developers" className="underline">Manage developers</Link>
            </p>
          </div>
          <Link href="/admin/developments/new" className="flex items-center gap-2 px-6 py-3 bg-secondary text-white font-semibold rounded-lg hover:bg-secondary-dark transition-colors">
            <Plus className="w-5 h-5" /> New development
          </Link>
        </div>
        {error && <p className="text-red-600 mb-4">{error}</p>}
        {!rows && !error && <p className="text-gray-500">Loading…</p>}
        {rows && rows.length === 0 && <p className="text-gray-500">No developments yet.</p>}
        <div className="space-y-3">
          {rows?.map((r) => (
            <div key={r.id} className="bg-white border border-gray-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-medium text-gray-900">{r.name}</p>
                <p className="text-sm text-gray-500">
                  /developments/{r.slug} · {[r.city, r.state].filter(Boolean).join(', ') || 'No location'} · {r.developer ? r.developer.name : 'No developer'} · {r.unit_count} {r.unit_count === 1 ? 'home' : 'homes'} assigned
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`px-2 py-1 rounded text-xs font-semibold ${r.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>{r.is_active ? 'Active' : 'Inactive'}</span>
                {r.featured && <span className="px-2 py-1 rounded text-xs font-semibold bg-yellow-100 text-yellow-800">Featured</span>}
                {r.is_active && <Link href={`/developments/${r.slug}`} target="_blank" className="p-2 text-gray-500 hover:text-gray-900" title="View"><Eye className="w-4 h-4" /></Link>}
                <Link href={`/admin/developments/${r.id}/edit`} className="p-2 text-gray-500 hover:text-gray-900" title="Edit"><Pencil className="w-4 h-4" /></Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
