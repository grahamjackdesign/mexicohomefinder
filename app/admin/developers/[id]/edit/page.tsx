'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { adminFetch } from '@/lib/admin-fetch';
import DeveloperForm from '@/components/admin/DeveloperForm';

export default function EditDeveloperPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [developer, setDeveloper] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      const res = await adminFetch(`/api/admin/developers/${id}`);
      if (res.status === 401 || res.status === 403) return router.push('/');
      const d = await res.json();
      if (!res.ok) return setError(d.error || 'Failed to load');
      setDeveloper(d.developer);
    })();
  }, [id, router]);

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <Link href="/admin/developers" className="inline-flex items-center gap-2 text-gray-600 hover:text-primary mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Developers
        </Link>
        <h1 className="text-3xl font-display font-bold text-primary mb-8">{developer ? `Edit ${developer.name}` : 'Edit developer'}</h1>
        {error && <p className="text-red-600">{error}</p>}
        {!developer && !error && <p className="text-gray-500">Loading…</p>}
        {developer && <DeveloperForm mode="edit" developer={developer} />}
      </div>
    </div>
  );
}
