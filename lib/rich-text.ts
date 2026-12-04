// Client-safe helpers for the formatted (rich text) property description.
// Server-only sanitising lives in lib/rich-text-server.ts.

/** Font sizes offered in the editor. "Normal" is the absence of a size. */
export const FONT_SIZES = [
  { label: 'Small', value: '14px' },
  { label: 'Large', value: '20px' },
  { label: 'Extra large', value: '26px' },
] as const;

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Plain text (blank line = new paragraph, single newline = line break) to editor HTML. */
export function plainToHtml(text: string | null | undefined): string {
  const t = (text || '').replace(/\r\n/g, '\n').trim();
  if (!t) return '';
  return t
    .split(/\n{2,}/)
    .map((para) => `<p>${escapeHtml(para).replace(/\n/g, '<br>')}</p>`)
    .join('');
}
