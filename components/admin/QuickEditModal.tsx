'use client';

import { useMemo, useRef, useState } from 'react';
import { X, Loader2, Languages } from 'lucide-react';
import { adminFetch } from '@/lib/admin-fetch';
import RichTextEditor, { type RichTextHandle } from '@/components/admin/RichTextEditor';
import PhotoOrder, { type PhotoItem } from '@/components/admin/PhotoOrder';
import { plainToHtml } from '@/lib/rich-text';
import { allowedStatuses, effectiveStatus, STATUS_LABELS, type ListingStatus } from '@/lib/listing-status';

const AMENITIES: { key: string; label: string }[] = [
  { key: 'has_pool', label: 'Pool' }, { key: 'has_ac', label: 'Air conditioning' },
  { key: 'pets_allowed', label: 'Pets allowed' }, { key: 'is_furnished', label: 'Furnished' },
  { key: 'has_covered_parking', label: 'Covered parking' }, { key: 'has_elevator', label: 'Elevator' },
  { key: 'has_24_7_security', label: '24/7 security' }, { key: 'has_reception', label: 'Reception' },
  { key: 'has_gym', label: 'Gym' }, { key: 'has_spa', label: 'Spa' }, { key: 'has_sauna', label: 'Sauna' },
  { key: 'has_jacuzzi', label: 'Jacuzzi' }, { key: 'has_bbq_area', label: 'BBQ area' },
  { key: 'has_laundry', label: 'Laundry' }, { key: 'has_storage', label: 'Storage' },
  { key: 'has_event_room', label: 'Event room' }, { key: 'has_restaurant', label: 'Restaurant' },
  { key: 'has_pet_area', label: 'Pet area' }, { key: 'has_playground', label: 'Playground' },
  { key: 'has_soccer_field', label: 'Soccer field' }, { key: 'has_padel_court', label: 'Padel court' },
];

const TEXT_KEYS = ['title', 'title_en', 'description_en', 'description', 'contact_name', 'contact_email', 'contact_phone', 'parking'] as const;
const NUM_KEYS = ['price', 'bedrooms', 'bathrooms', 'sqft'] as const;

type Row = Record<string, any>;

function toForm(p: Row) {
  const f: Record<string, any> = {};
  TEXT_KEYS.forEach((k) => (f[k] = p[k] ?? ''));
  NUM_KEYS.forEach((k) => (f[k] = p[k] ?? ''));
  f.currency = p.currency === 'MXN' ? 'MXN' : 'USD';
  f.listing_status = effectiveStatus(p);
  f.construction_stage = p.construction_stage ?? 'ready'; // shown as ready to move in until set
  f.delivery_date = p.delivery_date ?? '';
  f.contact_whatsapp = Boolean(p.contact_whatsapp);
  AMENITIES.forEach(({ key }) => (f[key] = Boolean(p[key])));
  return f;
}

const input = 'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-300';
const label = 'block text-xs font-medium text-gray-500 mb-1';

export default function QuickEditModal({
  property,
  onClose,
  onSaved,
}: {
  property: Row;
  onClose: () => void;
  onSaved: (updated: Row) => void;
}) {
  const initial = useMemo(() => toForm(property), [property]);
  const [form, setForm] = useState<Record<string, any>>(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [translating, setTranslating] = useState(false);
  const [translatingTitle, setTranslatingTitle] = useState(false);
  const [translateError, setTranslateError] = useState('');
  const [prevEnglishHtml, setPrevEnglishHtml] = useState<string | null>(null);

  // Photos: only the order can change here. Ids stay with a photo as it moves (the same URL may appear twice).
  const initialPhotos = useMemo<PhotoItem[]>(
    () => (Array.isArray(property.images) ? (property.images as string[]) : []).map((url, i) => ({ id: `p${i}`, url })),
    [property]
  );
  const [photos, setPhotos] = useState<PhotoItem[]>(initialPhotos);
  const photosChanged = photos.some((p, i) => p.id !== initialPhotos[i]?.id);

  // English description: formatted copy if it is still current, otherwise the plain text.
  const initialRichHtml = useMemo(() => {
    const plainNow = property.description_en ?? '';
    if (property.description_rich && property.description_rich_plain != null && property.description_rich_plain === plainNow) {
      return property.description_rich as string;
    }
    return plainToHtml(plainNow);
  }, [property]);
  const editorRef = useRef<RichTextHandle>(null);
  const [richHtml, setRichHtml] = useState(initialRichHtml);
  const [richDirty, setRichDirty] = useState(false);

  const set = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }));
  const onRichChange = (html: string, plain: string) => {
    setRichHtml(html);
    setRichDirty(true);
    set('description_en', plain);
  };

  const original = (form.description || '').trim();
  const english = (form.description_en || '').trim();
  // Worth translating when there is original text and the English box is empty or just a copy of it.
  const needsTranslation = Boolean(original) && (!english || english === original);

  const translateTitle = async () => {
    setTranslatingTitle(true);
    setTranslateError('');
    try {
      const res = await adminFetch('/api/admin/translate-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: form.title, kind: 'title' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not translate');
      set('title_en', data.translation);
    } catch (e: any) {
      setTranslateError(e.message || 'Could not translate');
    } finally {
      setTranslatingTitle(false);
    }
  };

  const translate = async () => {
    setTranslating(true);
    setTranslateError('');
    try {
      const res = await adminFetch('/api/admin/translate-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: form.description }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not translate');
      setPrevEnglishHtml(editorRef.current?.getHtml() ?? '');
      editorRef.current?.setHtml(plainToHtml(data.translation));
    } catch (e: any) {
      setTranslateError(e.message || 'Could not translate');
    } finally {
      setTranslating(false);
    }
  };

  const save = async () => {
    // Send only what changed, so an untouched legacy value can never block a save.
    const changes: Record<string, any> = {};
    for (const k of Object.keys(form)) {
      if (form[k] !== initial[k]) changes[k] = NUM_KEYS.includes(k as any) && form[k] !== '' ? Number(form[k]) : form[k];
    }
    if ('delivery_date' in changes && changes.delivery_date === '') changes.delivery_date = null;
    if (changes.construction_stage === 'ready') changes.delivery_date = null;
    // Formatting changes can leave the plain text identical, so send both whenever the editor was touched.
    if (richDirty) {
      changes.description_en = form.description_en;
      changes.description_rich = richHtml;
    }
    if (photosChanged) changes.images = photos.map((p) => p.url);
    if (Object.keys(changes).length === 0) return onClose();

    setSaving(true);
    setError('');
    try {
      const res = await adminFetch('/api/admin/quick-edit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: property.id, ...changes }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not save');
      if (data.property) onSaved(data.property);
      onClose();
    } catch (e: any) {
      setError(e.message || 'Could not save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center overflow-y-auto p-4 sm:p-8" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-3xl shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4 p-5 border-b border-gray-100">
          <div className="min-w-0">
            <p className="text-xs text-gray-400">Quick edit{property.mhf_ref ? <> · <span className="font-mono tracking-wide text-gray-600 select-all">{property.mhf_ref}</span></> : null}</p>
            <h2 className="font-semibold text-gray-900 truncate">{property.title_en || property.title}</h2>
          </div>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-700" aria-label="Close"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-5 space-y-6">
          {/* Price + status */}
          <section className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className={label}>Price</label>
              <input className={input} type="number" min={0} value={form.price} onChange={(e) => set('price', e.target.value)} />
            </div>
            <div>
              <label className={label}>Currency</label>
              <select className={input} value={form.currency} onChange={(e) => set('currency', e.target.value)}>
                <option value="USD">USD</option>
                <option value="MXN">MXN</option>
              </select>
            </div>
            <div>
              <label className={label}>Market status</label>
              <select className={input} value={form.listing_status} onChange={(e) => set('listing_status', e.target.value as ListingStatus)}>
                {allowedStatuses(property.listing_type).map((s) => (
                  <option key={s} value={s}>{STATUS_LABELS.en[s]}</option>
                ))}
              </select>
            </div>
          </section>

          {/* Build stage (homes for sale) */}
          {property.listing_type === 'sale' && (
            <section className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className={label}>Build stage</label>
                <select className={input} value={form.construction_stage} onChange={(e) => set('construction_stage', e.target.value)}>
                  <option value="ready">Ready to move in</option>
                  <option value="under_construction">Under construction</option>
                  <option value="pre_sale">Off-plan</option>
                </select>
              </div>
              {form.construction_stage !== 'ready' && (
                <div>
                  <label className={label}>Estimated delivery</label>
                  <input className={input} type="date" value={form.delivery_date} onChange={(e) => set('delivery_date', e.target.value)} />
                </div>
              )}
            </section>
          )}

          {/* Photos */}
          {photos.length > 1 && (
            <section className="space-y-2">
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-sm font-medium text-gray-800">Photos <span className="font-normal text-gray-400">({photos.length})</span></p>
                <p className="text-xs text-gray-400">Drag to reorder. The first photo is the cover.</p>
              </div>
              <PhotoOrder items={photos} onChange={setPhotos} />
            </section>
          )}

          {/* Title */}
          <section className="space-y-3">
            <div>
              <label className={label}>Title (English: this is what the site shows)</label>
              <input className={input} maxLength={200} value={form.title_en} onChange={(e) => set('title_en', e.target.value)} />
              <p className="text-xs text-gray-400 mt-1">Leave empty to show the original title.</p>
            </div>
            <div>
              <div className="flex items-center justify-between gap-3 mb-1">
                <label className={`${label} mb-0`}>Title (original)</label>
                <button
                  type="button"
                  onClick={translateTitle}
                  disabled={translatingTitle || !form.title.trim()}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-700 transition disabled:opacity-40"
                  title="Translate the original title into the English box. You can edit it before saving."
                >
                  {translatingTitle ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Languages className="w-3.5 h-3.5" />}
                  Translate to English
                </button>
              </div>
              <input className={input} maxLength={200} value={form.title} onChange={(e) => set('title', e.target.value)} />
            </div>
          </section>

          {/* Description */}
          <section className="space-y-3">
            <div>
              <label className={label}>Description (English: this is what the site shows)</label>
              <RichTextEditor ref={editorRef} initialHtml={initialRichHtml} onChange={onRichChange} />
              <p className="text-xs text-gray-400 mt-1">Leave empty to show the original description. Enter starts a new paragraph, Shift+Enter a line break.</p>
            </div>
            <div>
              <div className="flex items-center justify-between gap-3 mb-1">
                <label className={`${label} mb-0`}>Description (original)</label>
                <div className="flex items-center gap-3">
                  {prevEnglishHtml !== null && (
                    <button type="button" onClick={() => { editorRef.current?.setHtml(prevEnglishHtml); setPrevEnglishHtml(null); }} className="text-xs text-gray-500 underline">
                      Undo translation
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={translate}
                    disabled={translating || !original}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition disabled:opacity-40 ${
                      needsTranslation ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100' : 'border-gray-200 hover:bg-gray-50 text-gray-700'
                    }`}
                    title="Translate the original into the English box. You can review and edit it before saving."
                  >
                    {translating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Languages className="w-3.5 h-3.5" />}
                    Translate to English
                  </button>
                </div>
              </div>
              <textarea className={`${input} font-mono leading-relaxed`} rows={5} value={form.description} onChange={(e) => set('description', e.target.value)} />
              {needsTranslation && !translateError && (
                <p className="text-xs text-amber-700 mt-1">The English text is empty or identical to the original, so the site shows it untranslated.</p>
              )}
              {translateError && <p className="text-xs text-red-600 mt-1" role="alert">{translateError}</p>}
            </div>
            <div>
              <p className={label}>Preview, as it appears on the property page</p>
              <div className="border border-dashed border-gray-200 rounded-lg p-3 text-gray-600 leading-relaxed text-base max-h-56 overflow-y-auto [&_p]:mb-4 [&_p:last-child]:mb-0">
                {form.description_en?.trim() ? (
                  <div dangerouslySetInnerHTML={{ __html: richHtml }} />
                ) : form.description?.trim() ? (
                  <p className="whitespace-pre-line">{form.description}</p>
                ) : (
                  <span className="text-gray-300">No description</span>
                )}
              </div>
            </div>
          </section>

          {/* Features */}
          <section className="space-y-3">
            <p className="text-sm font-medium text-gray-800">Features</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div><label className={label}>Bedrooms</label><input className={input} type="number" min={0} value={form.bedrooms} onChange={(e) => set('bedrooms', e.target.value)} /></div>
              <div><label className={label}>Bathrooms</label><input className={input} type="number" min={0} step="0.5" value={form.bathrooms} onChange={(e) => set('bathrooms', e.target.value)} /></div>
              <div><label className={label}>Size (m²)</label><input className={input} type="number" min={0} value={form.sqft} onChange={(e) => set('sqft', e.target.value)} /></div>
              <div><label className={label}>Parking spaces</label><input className={input} value={form.parking} onChange={(e) => set('parking', e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2">
              {AMENITIES.map(({ key, label: text }) => (
                <label key={key} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                  <input type="checkbox" checked={form[key]} onChange={(e) => set(key, e.target.checked)} className="w-4 h-4" />
                  {text}
                </label>
              ))}
            </div>
          </section>

          {/* Contact */}
          <section className="space-y-3">
            <p className="text-sm font-medium text-gray-800">Contact details</p>
            <div className="grid sm:grid-cols-3 gap-4">
              <div><label className={label}>Name</label><input className={input} value={form.contact_name} onChange={(e) => set('contact_name', e.target.value)} /></div>
              <div><label className={label}>Email (enquiries are sent here)</label><input className={input} type="email" value={form.contact_email} onChange={(e) => set('contact_email', e.target.value)} /></div>
              <div><label className={label}>Phone</label><input className={input} type="tel" value={form.contact_phone} onChange={(e) => set('contact_phone', e.target.value)} /></div>
            </div>
            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input type="checkbox" checked={form.contact_whatsapp} onChange={(e) => set('contact_whatsapp', e.target.checked)} className="w-4 h-4" />
              This phone number is on WhatsApp
            </label>
          </section>
        </div>

        <div className="flex items-center justify-between gap-3 p-5 border-t border-gray-100">
          <p className="text-sm text-red-600 min-h-5" role="alert">{error}</p>
          <div className="flex gap-2">
            <button onClick={onClose} className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50">Cancel</button>
            <button onClick={save} disabled={saving} className="px-5 py-2 text-sm font-medium bg-gray-900 text-white rounded-lg hover:bg-black disabled:opacity-50 flex items-center gap-2">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />} Save changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
