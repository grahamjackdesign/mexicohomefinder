import { fetchText } from './safe-fetch';
import { askClaudeJson } from './claude';

const SKIP = /\.(jpe?g|png|gif|webp|svg|pdf|css|js|ico|xml|zip|mp4)(\?|$)|\/(wp-content|wp-json|wp-admin|feed|tag|category|categoria|author|cart|checkout|login|cdn-cgi)\b/i;

function sameSite(u: URL, origin: URL) {
  const a = u.hostname.replace(/^www\./, '');
  const b = origin.hostname.replace(/^www\./, '');
  return a === b || a.endsWith('.' + b);
}

function locs(xml: string): string[] {
  return Array.from(xml.matchAll(/<loc>\s*(?:<!\[CDATA\[)?\s*([^<\s]+?)\s*(?:\]\]>)?\s*<\/loc>/gi)).map((m) => m[1].replace(/&amp;/g, '&'));
}

function links(html: string, base: URL): string[] {
  const out: string[] = [];
  for (const m of html.matchAll(/<a\s[^>]*href\s*=\s*["']([^"'#]+)["']/gi)) {
    try {
      out.push(new URL(m[1].replace(/&amp;/g, '&'), base).toString());
    } catch {}
  }
  return out;
}

async function fromSitemaps(origin: URL, notes: string[]): Promise<string[]> {
  const queue: string[] = [];
  try {
    const robots = await fetchText(new URL('/robots.txt', origin).toString(), { timeoutMs: 8000 });
    if (robots.ok) for (const m of robots.text.matchAll(/^sitemap:\s*(\S+)/gim)) queue.push(m[1]);
  } catch {}
  for (const p of ['/sitemap.xml', '/sitemap_index.xml', '/wp-sitemap.xml']) queue.push(new URL(p, origin).toString());

  const seen = new Set<string>();
  const urls = new Set<string>();
  let fetched = 0;
  while (queue.length && fetched < 20 && urls.size < 3000) {
    const sm = queue.shift()!;
    if (seen.has(sm)) continue;
    seen.add(sm);
    try {
      const r = await fetchText(sm, { timeoutMs: 10000, maxBytes: 5_000_000 });
      fetched++;
      if (!r.ok) continue;
      const found = locs(r.text);
      if (/<sitemapindex/i.test(r.text)) {
        // Prefer sitemaps that look like listings, then the rest
        found.sort((a, b) => Number(/propert|listing|inmueble|casa|prop|post/i.test(b)) - Number(/propert|listing|inmueble|casa|prop|post/i.test(a)));
        queue.push(...found);
      } else {
        found.forEach((u) => urls.add(u));
      }
    } catch {}
  }
  if (urls.size) notes.push(`Found ${urls.size} URLs in the sitemap.`);
  return Array.from(urls);
}

type Cls = { detail?: number[]; index?: number[] };

async function classify(paths: string[]): Promise<Cls> {
  const system = `You classify URLs from a Mexican real estate agency website. Reply with ONLY JSON: {"detail": [numbers], "index": [numbers]}.
"detail" = pages for ONE individual property for sale or rent (a house, condo, apartment, lot, villa...).
"index" = pages that LIST many properties (search results, category listings, "propiedades", "en venta", "en renta").
Exclude blog posts, about/contact pages, agents/team pages, developments overview pages that are not one property, legal pages.`;
  return askClaudeJson<Cls>(system, paths.map((p, i) => `${i}\t${p}`).join('\n'), 3000);
}

export async function discoverListingUrls(siteUrl: string): Promise<{ urls: string[]; notes: string[] }> {
  const notes: string[] = [];
  const origin = new URL(siteUrl);
  const clean = (arr: string[]) => {
    const set = new Set<string>();
    for (const raw of arr) {
      try {
        const u = new URL(raw);
        if (!sameSite(u, origin) || SKIP.test(u.pathname + u.search) || u.pathname === '/' ) continue;
        u.hash = '';
        set.add(u.toString());
      } catch {}
    }
    return Array.from(set);
  };

  let candidates = clean(await fromSitemaps(origin, notes));

  if (!candidates.length) {
    notes.push('No sitemap found: crawling the home page instead.');
    try {
      const home = await fetchText(origin.toString());
      if (!home.ok) throw new Error(`Home page returned ${home.status}`);
      candidates = clean(links(home.text, new URL(home.finalUrl)));
      // Second round: open the pages Claude says are listing indexes and collect their links.
      const paths = candidates.slice(0, 300).map((u) => new URL(u).pathname + new URL(u).search);
      const cls = await classify(paths);
      const idx = (cls.index || []).slice(0, 5).map((i) => candidates[i]).filter(Boolean);
      for (const page of idx) {
        try {
          const r = await fetchText(page);
          if (r.ok) candidates.push(...clean(links(r.text, new URL(r.finalUrl))));
        } catch {}
      }
      candidates = clean(candidates);
    } catch (e: any) {
      notes.push(`Could not read the site: ${e?.message || 'unknown error'}.`);
      return { urls: [], notes };
    }
  }

  if (!candidates.length) return { urls: [], notes };
  if (candidates.length > 800) {
    notes.push(`Site has ${candidates.length} candidate pages; only the first 800 were checked.`);
    candidates = candidates.slice(0, 800);
  }

  const paths = candidates.map((u) => {
    const x = new URL(u);
    return x.pathname + x.search;
  });
  const cls = await classify(paths);
  const urls = (cls.detail || []).map((i) => candidates[i]).filter(Boolean);
  const unique = Array.from(new Set(urls)).slice(0, 300);
  notes.push(`${unique.length} look like individual property pages.`);
  return { urls: unique, notes };
}
