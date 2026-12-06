'use client';

import { useRef, useState } from 'react';
import { Loader2, Upload, X } from 'lucide-react';
import { adminFetch } from '@/lib/admin-fetch';

const inputClass = 'flex-1 min-w-0 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent';

/**
 * A URL box with an Upload button and a preview. Behaves like a normal named input inside a <form>
 * (so FormData.get(name) works), but the value can also come from uploading a file.
 */
export default function ImageUploadField({
  name,
  label,
  defaultValue,
  folder,
  maxDimension = 2000,
  hint,
}: {
  name: string;
  label: string;
  defaultValue?: string | null;
  folder: 'developers' | 'developments';
  maxDimension?: number;
  hint?: string;
}) {
  const [value, setValue] = useState(defaultValue ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const original = e.target.files?.[0];
    e.target.value = '';
    if (!original) return;
    setBusy(true);
    setError('');
    try {
      // Shrink big photos in the browser first; storage allows 2 MB per file.
      const { default: imageCompression } = await import('browser-image-compression');
      const file = await imageCompression(original, { maxSizeMB: 1.5, maxWidthOrHeight: maxDimension, useWebWorker: true });
      const body = new FormData();
      body.append('file', file, original.name);
      body.append('folder', folder);
      const res = await adminFetch('/api/admin/upload-image', { method: 'POST', body });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || 'Upload failed');
      setValue(d.url);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      <div className="flex items-center gap-2">
        {value && /^(https?:\/\/|\/)/.test(value) && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="h-10 w-10 shrink-0 rounded border border-gray-200 object-contain bg-gray-50" />
        )}
        <input name={name} value={value} onChange={(e) => setValue(e.target.value)} className={inputClass} placeholder="Upload, or paste an https:// link" />
        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={onFile} />
        <button type="button" disabled={busy} onClick={() => fileRef.current?.click()}
                className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} Upload
        </button>
        {value && !busy && (
          <button type="button" onClick={() => setValue('')} title="Clear" className="p-2 text-gray-400 hover:text-gray-700"><X className="w-4 h-4" /></button>
        )}
      </div>
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
      {hint && !error && <p className="text-xs text-gray-500 mt-1">{hint}</p>}
    </div>
  );
}
