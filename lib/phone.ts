// Builds a wa.me number (digits only, country code included) from a free-typed phone.
// Returns null if we can't be confident, so the caller hides the WhatsApp button.
export function toWhatsAppNumber(raw?: string | null): string | null {
  if (!raw) return null;
  const hadPlus = raw.trim().startsWith('+') || raw.trim().startsWith('00');
  let d = raw.replace(/\D/g, '');
  if (raw.trim().startsWith('00')) d = d.slice(2);
  if (hadPlus || d.length > 10) {
    // Mexico: +52 1 XXXXXXXXXX (old mobile format) -> 52 XXXXXXXXXX
    if (/^521\d{10}$/.test(d)) d = '52' + d.slice(3);
    return d.length >= 11 && d.length <= 15 ? d : null;
  }
  // Bare 10-digit number: assume Mexico
  if (d.length === 10) return '52' + d;
  return null;
}
