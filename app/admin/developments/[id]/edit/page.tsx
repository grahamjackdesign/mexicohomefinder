'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { adminFetch } from '@/lib/admin-fetch';
import DevelopmentForm from '@/components/DevelopmentForm';
import DevelopmentUnits from '@/components/admin/DevelopmentUnits';

export default function EditDevelopmentPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [development, setDevelopment] = useState<any>(null);
  const [units, setUnits] = useState<any[]>([]);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const res = await adminFetch(`/api/admin/developments/${id}`);
    if (res.status === 401 || res.status === 403) return router.push('/');
    const d = await res.json();
    if (!res.ok) return setError(d.error || 'Failed to load');
    setDevelopment(d.development);
    setUnits(d.units);
  }, [id, router]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <Link href="/admin/developments" className="inline-flex items-center gap-2 text-gray-600 hover:text-primary transition-colors mb-4">
            <ArrowLeft className="w-4 h-4" /> Back to Developments
          </Link>
          <h1 className="text-3xl font-display font-bold text-primary">{development ? `Edit ${development.name}` : 'Edit development'}</h1>
        </div>
        {error && <p className="text-red-600">{error}</p>}
        {!development && !error && <p className="text-gray-500">Loading…</p>}
        {development && (
          <>
            <DevelopmentUnits developmentId={development.id} units={units} onChanged={load} />
            <DevelopmentForm mode="edit" development={development} />
          </>
        )}
      </div>
    </div>
  );
}
