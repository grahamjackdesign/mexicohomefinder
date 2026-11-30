'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { adminFetch } from '@/lib/admin-fetch';
import { getStateNames, getMunicipalitiesByState } from '@/lib/locations';

type Draft = {
  id: string; title: string; description?: string; listing_type: string; property_category: string; price: number; currency: string;
  bedrooms?: number | null; bathrooms?: number | null; sqft?: number | null; state?: string; municipality?: string; neighborhood?: string;
  images: string[]; approval_status: string; show_on_mhf?: boolean; source_url?: string;
};
type Signup = { id: string; agent_user_id?: string; company_name?: string; first_name: string; last_name: string; email: string; website_url: string; status: string };
type UrlRow = { url: string; imported: boolean };
type LogLine = { ok: boolean; text: string };
type EbItem = { id: string; title: string; type: string; operation: string; price: string; location: string; imported: boolean };

const input = 'w-full border border-gray-300 rounded-lg px-2.5 py-1.5 text-sm';
const btn = 'px-4 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50';

async function api(path: string, init?: RequestInit) {
  const res = await adminFetch(path, init);
  const data = await res.json().catch(() => ({}));
  return { res, data };
}
const post = (path: string, body: unknown) =>
  api(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

export default function AgencyImportDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [signup, setSignup] = useState<Signup | null>(null);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [edits, setEdits] = useState<Record<string, Partial<Draft>>>({});
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [error, setError] = useState('');

  const [urls, setUrls] = useState<UrlRow[]>([]);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [notes, setNotes] = useState<string[]>([]);
  const [finding, setFinding] = useState(false);
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [log, setLog] = useState<LogLine[]>([]);
  const stop = useRef(false);

  // EasyBroker
  const [ebKey, setEbKey] = useState('');
  const [ebItems, setEbItems] = useState<EbItem[]>([]);
  const [ebPicked, setEbPicked] = useState<Set<string>>(new Set());
  const [ebLoading, setEbLoading] = useState(false);

  const load = useCallback(async () => {
    const { res, data } = await api(`/api/admin/import/drafts?signupId=${id}`);
    if (res.status === 401 || res.status === 403) return router.push('/');
    if (!res.ok) return setError(data.error || 'Failed to load');
    setSignup(data.signup);
    setDrafts(data.properties);
  }, [id, router]);

  useEffect(() => { load(); }, [load]);

  const find = async () => {
    setFinding(true); setError(''); setUrls([]); setNotes([]);
    const { res, data } = await post('/api/admin/import/discover', { signupId: id });
    setFinding(false);
    if (!res.ok) return setError(data.error || 'Discovery failed');
    setUrls(data.urls); setNotes(data.notes || []);
    setPicked(new Set(data.urls.filter((u: UrlRow) => !u.imported).map((u: UrlRow) => u.url)));
  };

  const runImport = async () => {
    const list = Array.from(picked);
    stop.current = false;
    setImporting(true); setLog([]); setProgress({ done: 0, total: list.length });
    let okCount = 0;
    for (let i = 0; i < list.length; i++) {
      if (stop.current) break;
      const { res, data } = await post('/api/admin/import/listing', { signupId: id, url: list[i] });
      if (res.ok && data.skipped) setLog((l) => [...l, { ok: true, text: `Already imported: ${list[i]}` }]);
      else if (res.ok) {
        okCount++;
        setLog((l) => [...l, { ok: true, text: `${data.title} (${data.photos} photos)${data.warnings?.length ? ' ⚠ ' + data.warnings.join(' ') : ''}` }]);
      } else setLog((l) => [...l, { ok: false, text: `${list[i]}: ${data.error || 'failed'}` }]);
      setProgress({ done: i + 1, total: list.length });
    }
    setImporting(false);
    if (okCount > 0) await post('/api/admin/import/manage', { action: 'finish', signupId: id });
    load();
  };

  const ebList = async () => {
    setEbLoading(true); setError(''); setEbItems([]);
    const { res, data } = await post('/api/admin/import/easybroker', { signupId: id, apiKey: ebKey, action: 'list' });
    setEbLoading(false);
    if (!res.ok) return setError(data.error || 'EasyBroker request failed');
    setEbItems(data.items);
    setEbPicked(new Set(data.items.filter((i: EbItem) => !i.imported).map((i: EbItem) => i.id)));
  };

  const ebImport = async () => {
    const list = Array.from(ebPicked);
    stop.current = false;
    setImporting(true); setLog([]); setProgress({ done: 0, total: list.length });
    let okCount = 0;
    for (let i = 0; i < list.length; i++) {
      if (stop.current) break;
      const { res, data } = await post('/api/admin/import/easybroker', { signupId: id, apiKey: ebKey, action: 'import', id: list[i] });
      if (res.ok && data.skipped) setLog((l) => [...l, { ok: true, text: `Already imported: ${list[i]}` }]);
      else if (res.ok) {
        okCount++;
        setLog((l) => [...l, { ok: true, text: `${data.title} (${data.photos} photos)${data.warnings?.length ? ' ⚠ ' + data.warnings.join(' ') : ''}` }]);
      } else setLog((l) => [...l, { ok: false, text: `${list[i]}: ${data.error || 'failed'}` }]);
      setProgress({ done: i + 1, total: list.length });
    }
    setImporting(false);
    if (okCount > 0) await post('/api/admin/import/manage', { action: 'finish', signupId: id });
    setEbItems((items) => items.map((it) => (list.includes(it.id) ? { ...it, imported: true } : it)));
    load();
  };

  const field = (d: Draft, k: keyof Draft) => (edits[d.id]?.[k] ?? d[k]) as any;
  const edit = (d: Draft, k: keyof Draft, v: any) => setEdits((e) => ({ ...e, [d.id]: { ...e[d.id], [k]: v } }));

  const save = async (d: Draft) => {
    const fields = edits[d.id];
    if (!fields) return;
    const { res, data } = await post('/api/admin/import/manage', { action: 'update', id: d.id, fields });
    if (!res.ok) return setError(data.error || 'Save failed');
    setEdits((e) => { const n = { ...e }; delete n[d.id]; return n; });
    load();
  };

  const act = async (action: 'publish' | 'unpublish' | 'delete', ids: string[]) => {
    if (!ids.length) return;
    if (action === 'delete' && !confirm(`Delete ${ids.length} listing(s)? This cannot be undone.`)) return;
    if (action === 'publish') {
      const pending = ids.filter((i) => edits[i]);
      if (pending.length && !confirm('Some listings have unsaved edits that will NOT be published. Continue?')) return;
    }
    const { res, data } = await post('/api/admin/import/manage', { action, ids });
    if (!res.ok) return setError(data.error || 'Failed');
    setSelected(new Set());
    load();
  };

  const toggle = (set: Set<string>, v: string) => { const n = new Set(set); n.has(v) ? n.delete(v) : n.add(v); return n; };
  const states = getStateNames();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/admin/agency-imports" className="text-sm text-gray-600 underline">← All agencies</Link>
        </div>
        {error && <p className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-2 text-sm">{error}</p>}

        {signup && (
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h1 className="text-2xl font-semibold text-gray-900">{signup.company_name || `${signup.first_name} ${signup.last_name}`}</h1>
            <p className="text-sm text-gray-500 mt-1">{signup.first_name} {signup.last_name} · {signup.email} · status: {signup.status}</p>
            <a href={signup.website_url} target="_blank" rel="noreferrer" className="text-sm text-blue-600 underline">{signup.website_url}</a>
            {!signup.agent_user_id && <p className="text-sm text-red-600 mt-2">This signup has no agent account, so listings cannot be imported yet.</p>}
          </div>
        )}

        {/* Step 1+2 */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h2 className="font-semibold text-gray-900">1. Find the listings on their website</h2>
            <button onClick={find} disabled={finding || importing || !signup?.agent_user_id} className={`${btn} bg-gray-900 text-white`}>
              {finding ? 'Searching the site…' : urls.length ? 'Search again' : 'Find listings'}
            </button>
          </div>
          {notes.map((n, i) => <p key={i} className="text-sm text-gray-500">{n}</p>)}

          {urls.length > 0 && (
            <>
              <div className="flex items-center justify-between flex-wrap gap-3">
                <p className="text-sm text-gray-700">{picked.size} of {urls.length} selected</p>
                <div className="flex gap-3 text-sm">
                  <button className="underline text-gray-600" onClick={() => setPicked(new Set(urls.map((u) => u.url)))}>Select all</button>
                  <button className="underline text-gray-600" onClick={() => setPicked(new Set())}>None</button>
                </div>
              </div>
              <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-lg divide-y divide-gray-100">
                {urls.map((u) => (
                  <label key={u.url} className="flex items-center gap-3 px-3 py-2 text-sm cursor-pointer hover:bg-gray-50">
                    <input type="checkbox" checked={picked.has(u.url)} onChange={() => setPicked(toggle(picked, u.url))} />
                    <span className="truncate flex-1">{u.url}</span>
                    {u.imported && <span className="text-xs text-green-700 bg-green-100 px-2 py-0.5 rounded-full">imported</span>}
                  </label>
                ))}
              </div>
              <div className="flex items-center gap-3">
                <h2 className="font-semibold text-gray-900 mr-auto">2. Import the selected pages as drafts</h2>
                {importing && <button onClick={() => { stop.current = true; }} className={`${btn} border border-gray-300`}>Stop</button>}
                <button onClick={runImport} disabled={importing || picked.size === 0} className={`${btn} bg-gray-900 text-white`}>
                  {importing ? `Importing ${progress.done}/${progress.total}…` : `Import ${picked.size}`}
                </button>
              </div>
            </>
          )}

          {log.length > 0 && (
            <div className="max-h-56 overflow-y-auto text-sm space-y-1 bg-gray-50 rounded-lg p-3">
              {log.map((l, i) => <p key={i} className={l.ok ? 'text-gray-700' : 'text-red-600'}>{l.ok ? '✓' : '✗'} {l.text}</p>)}
            </div>
          )}
        </div>

        {/* EasyBroker */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <div>
            <h2 className="font-semibold text-gray-900">Or import from EasyBroker</h2>
            <p className="text-sm text-gray-500 mt-1">For agencies whose website loads its listings with JavaScript. Use the agency’s EasyBroker API key (production). It is used for this session only and is never saved.</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <input type="password" autoComplete="off" value={ebKey} onChange={(e) => setEbKey(e.target.value)} placeholder="EasyBroker API key" className={`${input} flex-1 min-w-[16rem]`} />
            <button onClick={ebList} disabled={ebLoading || importing || ebKey.trim().length < 10 || !signup?.agent_user_id} className={`${btn} bg-gray-900 text-white`}>
              {ebLoading ? 'Loading…' : ebItems.length ? 'Reload' : 'Load listings'}
            </button>
          </div>
          {ebItems.length > 0 && (
            <>
              <div className="flex items-center justify-between flex-wrap gap-3">
                <p className="text-sm text-gray-700">{ebPicked.size} of {ebItems.length} selected</p>
                <div className="flex gap-3 text-sm">
                  <button className="underline text-gray-600" onClick={() => setEbPicked(new Set(ebItems.map((i) => i.id)))}>Select all</button>
                  <button className="underline text-gray-600" onClick={() => setEbPicked(new Set())}>None</button>
                </div>
              </div>
              <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-lg divide-y divide-gray-100">
                {ebItems.map((i) => (
                  <label key={i.id} className="flex items-center gap-3 px-3 py-2 text-sm cursor-pointer hover:bg-gray-50">
                    <input type="checkbox" checked={ebPicked.has(i.id)} onChange={() => setEbPicked(toggle(ebPicked, i.id))} />
                    <span className="truncate flex-1">{i.title} <span className="text-gray-400">· {i.location} · {i.price}</span></span>
                    {i.imported && <span className="text-xs text-green-700 bg-green-100 px-2 py-0.5 rounded-full">imported</span>}
                  </label>
                ))}
              </div>
              <div className="flex items-center gap-3 justify-end">
                {importing && <button onClick={() => { stop.current = true; }} className={`${btn} border border-gray-300`}>Stop</button>}
                <button onClick={ebImport} disabled={importing || ebPicked.size === 0} className={`${btn} bg-gray-900 text-white`}>
                  {importing ? `Importing ${progress.done}/${progress.total}…` : `Import ${ebPicked.size} as drafts`}
                </button>
              </div>
            </>
          )}
        </div>

        {/* Step 3 */}
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h2 className="font-semibold text-gray-900">3. Review and publish ({drafts.length})</h2>
            {selected.size > 0 && (
              <div className="flex gap-2">
                <button onClick={() => act('publish', Array.from(selected))} className={`${btn} bg-green-600 text-white`}>Publish {selected.size}</button>
                <button onClick={() => act('delete', Array.from(selected))} className={`${btn} border border-red-300 text-red-700`}>Delete {selected.size}</button>
              </div>
            )}
          </div>
          {drafts.length > 0 && (
            <button className="text-sm underline text-gray-600" onClick={() => setSelected(selected.size === drafts.length ? new Set() : new Set(drafts.map((d) => d.id)))}>
              {selected.size === drafts.length ? 'Clear selection' : 'Select all'}
            </button>
          )}
          {drafts.length === 0 && <p className="text-sm text-gray-500">Nothing imported yet.</p>}

          {drafts.map((d) => {
            const imgs: string[] = field(d, 'images') || [];
            const muni = getMunicipalitiesByState(field(d, 'state') || '').map((m) => m.name);
            const dirty = !!edits[d.id];
            return (
              <div key={d.id} className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <input type="checkbox" className="mt-1" checked={selected.has(d.id)} onChange={() => setSelected(toggle(selected, d.id))} />
                  <div className="flex-1 min-w-0 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <input className={`${input} flex-1 min-w-[16rem] font-medium`} value={field(d, 'title') || ''} onChange={(e) => edit(d, 'title', e.target.value)} />
                      <span className={`text-xs px-2.5 py-1 rounded-full ${d.show_on_mhf ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{d.show_on_mhf ? 'Live' : 'Draft'}</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <select className={input} value={field(d, 'listing_type')} onChange={(e) => edit(d, 'listing_type', e.target.value)}>
                        <option value="sale">For sale</option><option value="rent">For rent</option>
                      </select>
                      <select className={input} value={field(d, 'property_category')} onChange={(e) => edit(d, 'property_category', e.target.value)}>
                        {['house', 'condo', 'apartment', 'land', 'townhouse', 'villa'].map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <input className={input} type="number" placeholder="Price" value={field(d, 'price') || ''} onChange={(e) => edit(d, 'price', Number(e.target.value) || 0)} />
                      <select className={input} value={field(d, 'currency')} onChange={(e) => edit(d, 'currency', e.target.value)}>
                        <option value="USD">USD</option><option value="MXN">MXN</option>
                      </select>
                      <input className={input} type="number" placeholder="Beds" value={field(d, 'bedrooms') ?? ''} onChange={(e) => edit(d, 'bedrooms', e.target.value === '' ? null : Number(e.target.value))} />
                      <input className={input} type="number" step="0.5" placeholder="Baths" value={field(d, 'bathrooms') ?? ''} onChange={(e) => edit(d, 'bathrooms', e.target.value === '' ? null : Number(e.target.value))} />
                      <input className={input} type="number" placeholder="Built m²" value={field(d, 'sqft') || ''} onChange={(e) => edit(d, 'sqft', Number(e.target.value) || 0)} />
                      <input className={input} placeholder="Neighbourhood" value={field(d, 'neighborhood') || ''} onChange={(e) => edit(d, 'neighborhood', e.target.value)} />
                      <select className={`${input} ${!field(d, 'state') ? 'border-red-400' : ''}`} value={field(d, 'state') || ''} onChange={(e) => { edit(d, 'state', e.target.value); edit(d, 'municipality', ''); }}>
                        <option value="">State…</option>{states.map((s) => <option key={s}>{s}</option>)}
                      </select>
                      <select className={`${input} ${!field(d, 'municipality') ? 'border-red-400' : ''}`} value={field(d, 'municipality') || ''} onChange={(e) => edit(d, 'municipality', e.target.value)}>
                        <option value="">Municipality…</option>{muni.map((m) => <option key={m}>{m}</option>)}
                      </select>
                    </div>
                    <textarea className={`${input} h-24`} value={field(d, 'description') || ''} onChange={(e) => edit(d, 'description', e.target.value)} />
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {imgs.map((u, i) => (
                        <div key={u} className="relative shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={u} alt="" className="h-20 w-28 object-cover rounded-lg" />
                          {i === 0 && <span className="absolute left-1 bottom-1 text-[10px] bg-black/60 text-white px-1.5 rounded">cover</span>}
                          <button onClick={() => edit(d, 'images', imgs.filter((x) => x !== u))} className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-600 text-white text-xs leading-none" aria-label="Remove photo">×</button>
                        </div>
                      ))}
                      {imgs.length === 0 && <p className="text-sm text-red-600">No photos</p>}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      {d.source_url?.startsWith('http') && <a href={d.source_url} target="_blank" rel="noreferrer" className="text-blue-600 underline mr-auto truncate max-w-xs">Source page</a>}
                      {dirty && <button onClick={() => save(d)} className={`${btn} bg-gray-900 text-white`}>Save changes</button>}
                      {!d.show_on_mhf ? (
                        <button onClick={() => act('publish', [d.id])} className={`${btn} bg-green-600 text-white`}>Publish</button>
                      ) : (
                        <>
                          <Link href={`/properties/${d.id}`} target="_blank" className="underline text-gray-600">View live</Link>
                          <button onClick={() => act('unpublish', [d.id])} className={`${btn} border border-gray-300`}>Unpublish</button>
                        </>
                      )}
                      <button onClick={() => act('delete', [d.id])} className={`${btn} border border-red-300 text-red-700`}>Delete</button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
