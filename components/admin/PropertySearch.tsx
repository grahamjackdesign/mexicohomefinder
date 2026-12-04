'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Search, X, Building2, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

type Row = Record<string, any>;
type ClientHit = { id: string; business_name: string | null };

const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
// Lower-case and drop accents, one character at a time so positions line up with the original text.
const fold = (s: string) => Array.from(s).map((ch) => ch.normalize('NFD').replace(/\p{M}/gu, '')).join('').toLowerCase();
const clientLabel = (c: ClientHit) => c.business_name || 'Unnamed client';

function Highlight({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>;
  const folded = fold(text);
  const needle = fold(q);
  const i = folded.indexOf(needle);
  if (i < 0 || folded.length !== text.length) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-yellow-100 text-inherit rounded-sm">{text.slice(i, i + needle.length)}</mark>
      {text.slice(i + needle.length)}
    </>
  );
}

function statusTag(p: Row): { label: string; className: string } {
  if (!p.show_on_mhf) return { label: 'Hidden', className: 'bg-gray-100 text-gray-600' };
  if (p.status && p.status !== 'active') return { label: p.status, className: 'bg-gray-100 text-gray-600' };
  if (p.approval_status && p.approval_status !== 'approved') return { label: p.approval_status, className: 'bg-amber-50 text-amber-700' };
  return { label: 'Live', className: 'bg-green-50 text-green-700' };
}

/**
 * Admin search across ALL properties (not just the rows loaded in the panels).
 * Matches MHF ref, title (original and English) and client name. Picking a client narrows
 * the search to that client; picking a property calls onSelect with the full row.
 */
export default function PropertySearch({ onSelect }: { onSelect: (property: Row) => void }) {
  const listId = useId();
  const [query, setQuery] = useState('');
  const [client, setClient] = useState<ClientHit | null>(null);
  const [clients, setClients] = useState<ClientHit[]>([]);
  const [results, setResults] = useState<Row[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const seq = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const q = clean(query);

  useEffect(() => {
    if (!client && q.length < 2) {
      seq.current++;
      setClients([]); setResults([]); setLoading(false); setError('');
      return;
    }
    const id = ++seq.current;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        // Database functions do the matching so accents and case are ignored ("merida" finds "Mérida").
        const propQuery = supabase.rpc('admin_search_properties', { q, p_client_id: client?.id ?? null, lim: 8 });
        const clientQuery = client
          ? Promise.resolve({ data: [] as ClientHit[], error: null })
          : supabase.rpc('admin_search_clients', { q, lim: 4 });

        const [props, cl] = await Promise.all([propQuery, clientQuery]);
        if (id !== seq.current) return; // a newer search has started
        if (props.error) throw props.error;
        if (cl.error) throw cl.error;

        const rows = (props.data ?? []) as Row[];
        setResults(rows);
        setClients((cl.data ?? []) as ClientHit[]);
        setError('');
        setActive(-1);

        const missing = [...new Set(rows.map((r) => r.client_id).filter(Boolean))].filter((cid) => !(cid in names));
        if (missing.length) {
          const { data } = await supabase.from('clients').select('id, business_name').in('id', missing);
          if (id === seq.current && data) {
            setNames((prev) => ({ ...prev, ...Object.fromEntries(data.map((c: ClientHit) => [c.id, clientLabel(c)])) }));
          }
        }
      } catch (e: any) {
        if (id === seq.current) { setError(e?.message || 'Search failed'); setResults([]); setClients([]); }
      } finally {
        if (id === seq.current) setLoading(false);
      }
    }, 250);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, client]);

  // Close when clicking elsewhere
  useEffect(() => {
    const onDown = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const items: ({ kind: 'client'; client: ClientHit } | { kind: 'property'; row: Row })[] = [
    ...clients.map((c) => ({ kind: 'client' as const, client: c })),
    ...results.map((r) => ({ kind: 'property' as const, row: r })),
  ];

  const choose = (i: number) => {
    const item = items[i];
    if (!item) return;
    if (item.kind === 'client') {
      setClient(item.client);
      setQuery('');
      setActive(-1);
      input.current?.focus();
    } else {
      onSelect(item.row);
      setOpen(false);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((a) => Math.min(items.length - 1, a + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      if (active >= 0) choose(active);
      else {
        // Enter on an exact MHF ref (or a single hit) opens it straight away
        const exact = results.find((r) => r.mhf_ref && r.mhf_ref.toLowerCase() === q.toLowerCase());
        if (exact) { onSelect(exact); setOpen(false); }
        else if (items.length === 1) choose(0);
      }
    }
    else if (e.key === 'Escape') { setOpen(false); }
    else if (e.key === 'Backspace' && !query && client) { setClient(null); }
  };

  const showPanel = open && (client !== null || q.length >= 2);

  return (
    <div ref={box} className="relative mb-6">
      <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2 focus-within:ring-2 focus-within:ring-blue-200">
        <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
        {client && (
          <span className="flex items-center gap-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-full pl-2 pr-1 py-0.5 flex-shrink-0 max-w-[40%]">
            <Building2 className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">{clientLabel(client)}</span>
            <button type="button" aria-label="Remove client filter" onClick={() => { setClient(null); input.current?.focus(); }} className="p-0.5 rounded-full hover:bg-blue-100">
              <X className="w-3 h-3" />
            </button>
          </span>
        )}
        <input
          ref={input}
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder={client ? 'Search this client’s properties by title or MHF ref…' : 'Search by MHF ref, title or client…'}
          className="flex-1 min-w-0 bg-transparent text-sm focus:outline-none placeholder:text-gray-400"
        />
        {loading && <Loader2 className="w-4 h-4 text-gray-400 animate-spin flex-shrink-0" />}
        {(query || client) && !loading && (
          <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); setClient(null); input.current?.focus(); }} className="p-1 text-gray-400 hover:text-gray-700">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {showPanel && (
        <ul id={listId} role="listbox" className="absolute left-0 right-0 mt-2 z-30 bg-white border border-gray-200 rounded-xl shadow-lg max-h-[26rem] overflow-y-auto divide-y divide-gray-50">
          {error && <li className="px-4 py-3 text-sm text-red-600">{error}</li>}
          {!error && !loading && items.length === 0 && <li className="px-4 py-3 text-sm text-gray-500">No matches</li>}
          {items.map((item, i) => {
            const on = i === active;
            if (item.kind === 'client') {
              return (
                <li
                  key={`c-${item.client.id}`}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={on}
                  onMouseEnter={() => setActive(i)}
                  onMouseDown={(e) => { e.preventDefault(); choose(i); }}
                  className={`px-4 py-2.5 text-sm cursor-pointer flex items-center gap-2 ${on ? 'bg-blue-50' : ''}`}
                >
                  <Building2 className="w-4 h-4 text-blue-500 flex-shrink-0" />
                  <span className="text-gray-900"><Highlight text={clientLabel(item.client)} q={q} /></span>
                  <span className="text-xs text-gray-400 ml-auto">Client · search within</span>
                </li>
              );
            }
            const p = item.row;
            const tag = statusTag(p);
            const sub = [names[p.client_id], p.listing_type === 'rent' ? 'Rental' : 'Sale', [p.neighborhood || p.municipality, p.state].filter(Boolean).join(', ')].filter(Boolean).join(' · ');
            return (
              <li
                key={p.id}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={on}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => { e.preventDefault(); choose(i); }}
                className={`px-4 py-2.5 cursor-pointer flex items-start gap-3 ${on ? 'bg-blue-50' : ''}`}
              >
                <span className="font-mono text-xs text-gray-500 bg-gray-100 rounded px-1.5 py-0.5 mt-0.5 flex-shrink-0">
                  {p.mhf_ref ? <Highlight text={p.mhf_ref} q={q} /> : '—'}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm text-gray-900 truncate"><Highlight text={p.title_en || p.title || 'Untitled'} q={q} /></span>
                  <span className="block text-xs text-gray-500 truncate">{sub || '—'}</span>
                </span>
                <span className={`text-[11px] font-medium rounded-full px-2 py-0.5 flex-shrink-0 capitalize ${tag.className}`}>{tag.label}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
