import { assertPublicUrl } from './safe-fetch';

// Fully rendered HTML from a real browser (Browserless /content), for sites that load their listings with JavaScript.
// Needs BROWSERLESS_API_KEY. Optional BROWSERLESS_URL to use another region (default: production-sfo).
export const renderAvailable = () => !!process.env.BROWSERLESS_API_KEY;

export async function renderHtml(url: string): Promise<string> {
  const token = process.env.BROWSERLESS_API_KEY;
  if (!token) throw new Error('BROWSERLESS_API_KEY is not set');
  await assertPublicUrl(new URL(url)); // public sites only
  const base = (process.env.BROWSERLESS_URL || 'https://production-sfo.browserless.io').replace(/\/$/, '');
  const res = await fetch(`${base}/content`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      url,
      gotoOptions: { waitUntil: 'networkidle2', timeout: 30000 },
      waitForTimeout: 1500,
      rejectResourceTypes: ['image', 'font', 'media'], // we only need the page markup; photos are fetched separately
      bestAttempt: true,
    }),
    signal: AbortSignal.timeout(50000),
    cache: 'no-store',
  });
  if (res.status === 401 || res.status === 403) throw new Error('Browserless rejected the API key. Check BROWSERLESS_API_KEY (and region).');
  if (!res.ok) throw new Error(`Browserless error ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const html = await res.text();
  if (html.length > 3_000_000) return html.slice(0, 3_000_000);
  return html;
}
