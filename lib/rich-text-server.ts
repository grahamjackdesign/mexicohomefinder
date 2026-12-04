import sanitizeHtml from 'sanitize-html';
import { FONT_SIZES } from '@/lib/rich-text';

// Only what the editor can produce: paragraphs, line breaks, bold, italic, underline and a
// font size from the fixed list. Everything else (scripts, links, images, other styles) is dropped.
const SIZE_RE = new RegExp(`^(${FONT_SIZES.map((s) => s.value).join('|')})$`);

export function sanitizeRichHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: ['p', 'br', 'strong', 'em', 'u', 'span'],
    allowedAttributes: { span: ['style'] },
    allowedStyles: { span: { 'font-size': [SIZE_RE] } },
  }).trim();
}

/** True when the HTML contains no visible text. */
export function richTextIsEmpty(html: string): boolean {
  return sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }).replace(/&nbsp;|\s/g, '') === '';
}

type RichFields = {
  description_en?: string | null;
  description_rich?: string | null;
  description_rich_plain?: string | null;
};

/**
 * The formatted description to show on the public page, or null to fall back to plain text.
 * It is only used while it still matches description_en: if anything else edits description_en
 * later, the rich copy is stale and is ignored rather than shown out of date.
 */
export function currentRichHtml(p: RichFields): string | null {
  if (!p.description_rich || p.description_rich_plain == null) return null;
  if ((p.description_en ?? '') !== p.description_rich_plain) return null;
  const clean = sanitizeRichHtml(p.description_rich);
  return clean && !richTextIsEmpty(clean) ? clean : null;
}
