'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminFetch } from '@/lib/admin-fetch';
import ImageUploadField from '@/components/admin/ImageUploadField';

const input = 'w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent';

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      {children}
      {hint && <p className="text-xs text-gray-500 mt-1">{hint}</p>}
    </div>
  );
}

const slugify = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export default function DeveloperForm({ developer, mode }: { developer?: any; mode: 'create' | 'edit' }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [slug, setSlug] = useState<string>(developer?.slug || '');
  const [slugTouched, setSlugTouched] = useState(mode === 'edit');

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const f = new FormData(e.currentTarget);
    const g = (k: string) => (f.get(k) ?? '').toString();
    const body = {
      slug,
      name: g('name'),
      legal_name: g('legal_name'),
      tagline: g('tagline'),
      tagline_en: g('tagline_en'),
      description: g('description'),
      description_en: g('description_en'),
      logo_url: g('logo_url'),
      hero_image_url: g('hero_image_url'),
      website_url: g('website_url'),
      year_founded: g('year_founded'),
      hq_city: g('hq_city'),
      hq_state: g('hq_state'),
      contact_email: g('contact_email'),
      contact_phone: g('contact_phone'),
      contact_whatsapp: g('contact_whatsapp'),
      meta_title: g('meta_title'),
      meta_description: g('meta_description'),
      is_active: f.get('is_active') === 'on',
      featured: f.get('featured') === 'on',
    };
    try {
      const res = await adminFetch(mode === 'create' ? '/api/admin/developers' : `/api/admin/developers/${developer.id}`, {
        method: mode === 'create' ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || 'Could not save');
      router.push('/admin/developers');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Could not save');
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!confirm(`Delete ${developer.name}? Its developments are kept but will have no developer.`)) return;
    const res = await adminFetch(`/api/admin/developers/${developer.id}`, { method: 'DELETE' });
    if (res.ok) {
      router.push('/admin/developers');
      router.refresh();
    } else {
      setError('Could not delete');
    }
  };

  return (
    <form onSubmit={submit} className="space-y-8">
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-primary mb-6">Company</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <Field label="Name *">
            <input
              className={input}
              name="name"
              required
              defaultValue={developer?.name}
              placeholder="Luminaria Development Group"
              onChange={(e) => { if (!slugTouched) setSlug(slugify(e.target.value)); }}
            />
          </Field>
          <Field label="URL slug *" hint="/developers/your-slug. Lowercase letters, numbers and hyphens.">
            <input
              className={input}
              required
              value={slug}
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              onChange={(e) => { setSlugTouched(true); setSlug(e.target.value.toLowerCase()); }}
            />
          </Field>
          <Field label="Legal name"><input className={input} name="legal_name" defaultValue={developer?.legal_name ?? ''} /></Field>
          <Field label="Website" hint="Must start with https://"><input className={input} name="website_url" defaultValue={developer?.website_url ?? ''} placeholder="https://" /></Field>
          <Field label="Tagline (Spanish / original)"><input className={input} name="tagline" defaultValue={developer?.tagline ?? ''} /></Field>
          <Field label="Tagline (English)" hint="Shown on the site when filled in."><input className={input} name="tagline_en" defaultValue={developer?.tagline_en ?? ''} /></Field>
          <Field label="HQ city"><input className={input} name="hq_city" defaultValue={developer?.hq_city ?? ''} /></Field>
          <Field label="HQ state"><input className={input} name="hq_state" defaultValue={developer?.hq_state ?? ''} /></Field>
          <Field label="Year founded"><input className={input} name="year_founded" type="number" min={1800} max={2100} defaultValue={developer?.year_founded ?? ''} /></Field>
        </div>
        <div className="mt-6 grid md:grid-cols-2 gap-6">
          <Field label="Description (Spanish / original)"><textarea className={input} name="description" rows={5} defaultValue={developer?.description ?? ''} /></Field>
          <Field label="Description (English)" hint="Shown on the site when filled in."><textarea className={input} name="description_en" rows={5} defaultValue={developer?.description_en ?? ''} /></Field>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-primary mb-6">Images</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <ImageUploadField name="logo_url" label="Logo" folder="developers" maxDimension={800} defaultValue={developer?.logo_url} hint="PNG, JPG or WebP. A square or wide logo on a transparent PNG works best." />
          <ImageUploadField name="hero_image_url" label="Banner image" folder="developers" defaultValue={developer?.hero_image_url} />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-primary mb-2">Contact</h2>
        <p className="text-sm text-gray-500 mb-6">Enquiries from the developer page go here. A development&apos;s own contact, if set, takes priority on its page. You always get a copy.</p>
        <div className="grid md:grid-cols-3 gap-6">
          <Field label="Email"><input className={input} name="contact_email" type="email" defaultValue={developer?.contact_email ?? ''} /></Field>
          <Field label="Phone"><input className={input} name="contact_phone" defaultValue={developer?.contact_phone ?? ''} /></Field>
          <Field label="WhatsApp" hint="Country code + number"><input className={input} name="contact_whatsapp" defaultValue={developer?.contact_whatsapp ?? ''} placeholder="524151234567" /></Field>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-primary mb-6">SEO</h2>
        <div className="space-y-4">
          <Field label="Meta title"><input className={input} name="meta_title" defaultValue={developer?.meta_title ?? ''} /></Field>
          <Field label="Meta description"><textarea className={input} name="meta_description" rows={3} defaultValue={developer?.meta_description ?? ''} /></Field>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <h2 className="text-xl font-semibold text-primary">Status</h2>
        <label className="flex items-center gap-3">
          <input type="checkbox" name="is_active" defaultChecked={developer?.is_active !== false} className="w-5 h-5" />
          <span><span className="font-medium text-gray-900">Active</span><span className="block text-sm text-gray-500">Profile is publicly visible</span></span>
        </label>
        <label className="flex items-center gap-3">
          <input type="checkbox" name="featured" defaultChecked={developer?.featured} className="w-5 h-5" />
          <span><span className="font-medium text-gray-900">Featured</span><span className="block text-sm text-gray-500">List first on /developers</span></span>
        </label>
      </div>

      {error && <p className="text-red-600">{error}</p>}
      <div className="flex items-center justify-between gap-4">
        <div>{mode === 'edit' && <button type="button" onClick={remove} className="px-4 py-2 text-red-600 hover:underline">Delete developer</button>}</div>
        <div className="flex gap-4">
          <button type="button" onClick={() => router.back()} className="px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50">Cancel</button>
          <button type="submit" disabled={saving} className="px-6 py-3 bg-secondary text-white font-semibold rounded-lg hover:bg-secondary-dark disabled:opacity-50">
            {saving ? 'Saving...' : mode === 'create' ? 'Create developer' : 'Save changes'}
          </button>
        </div>
      </div>
    </form>
  );
}
