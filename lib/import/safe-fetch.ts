import dns from 'node:dns/promises';
import net from 'node:net';

// Server-side fetch for agency sites. Public hosts only (blocks localhost / private networks), size + time limited.

const UA = 'Mozilla/5.0 (compatible; MexicoHomeFinderBot/1.0; +https://mexicohomefinder.com)';

function privateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return (
      a === 10 || a === 127 || a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    );
  }
  const v = ip.toLowerCase();
  return v === '::1' || v === '::' || v.startsWith('fc') || v.startsWith('fd') || v.startsWith('fe80') || v.startsWith('::ffff:');
}

export async function assertPublicUrl(u: URL): Promise<void> {
  if (!['http:', 'https:'].includes(u.protocol)) throw new Error('Unsupported protocol');
  const host = u.hostname;
  if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) throw new Error('Blocked host');
  const ips = net.isIP(host) ? [host] : (await dns.lookup(host, { all: true })).map((r) => r.address);
  if (!ips.length || ips.some(privateIp)) throw new Error('Blocked host');
}

export type Fetched = { ok: boolean; status: number; contentType: string; finalUrl: string; buffer: Buffer };

export async function safeFetch(
  url: string,
  opts: { timeoutMs?: number; maxBytes?: number; accept?: string } = {}
): Promise<Fetched> {
  const { timeoutMs = 15000, maxBytes = 3_000_000, accept = 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8' } = opts;
  let current = new URL(url);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    for (let hop = 0; hop < 5; hop++) {
      await assertPublicUrl(current);
      const res = await fetch(current.toString(), {
        redirect: 'manual',
        signal: ctrl.signal,
        headers: { 'user-agent': UA, accept, 'accept-language': 'es-MX,es;q=0.9,en;q=0.8' },
      });
      if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
        current = new URL(res.headers.get('location')!, current);
        continue;
      }
      const reader = res.body?.getReader();
      const chunks: Buffer[] = [];
      let size = 0;
      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          size += value.length;
          if (size > maxBytes) {
            await reader.cancel();
            break;
          }
          chunks.push(Buffer.from(value));
        }
      }
      return {
        ok: res.ok,
        status: res.status,
        contentType: res.headers.get('content-type') || '',
        finalUrl: current.toString(),
        buffer: Buffer.concat(chunks),
      };
    }
    throw new Error('Too many redirects');
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchText(url: string, opts?: { timeoutMs?: number; maxBytes?: number }) {
  const r = await safeFetch(url, opts);
  return { ...r, text: r.buffer.toString('utf8') };
}
