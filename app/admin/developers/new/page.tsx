import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import DeveloperForm from '@/components/admin/DeveloperForm';

export const metadata = { title: 'New Developer | Admin' };

export default function NewDeveloperPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <Link href="/admin/developers" className="inline-flex items-center gap-2 text-gray-600 hover:text-primary mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Developers
        </Link>
        <h1 className="text-3xl font-display font-bold text-primary mb-8">New developer</h1>
        <DeveloperForm mode="create" />
      </div>
    </div>
  );
}
