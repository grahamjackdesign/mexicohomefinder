'use client';

import { useCurrencyConversion } from '@/hooks/useCurrencyConversion';

// Mexican rules: pesos first, dollars second, in two different sizes.
// The currency the listing was entered in is shown exactly; the other is converted at the live rate
// and stays hidden until that rate has loaded (so a wrong fallback figure is never shown).
export default function Price({
  price,
  currency,
  listingType,
  mxnClass = 'text-2xl font-normal text-[var(--brand-ink)]',
  usdClass = 'text-sm text-[var(--brand-muted)]',
}: {
  price: number;
  currency?: string;
  listingType?: string;
  mxnClass?: string;
  usdClass?: string;
}) {
  const { convertPrice, ready } = useCurrencyConversion();
  const from = currency === 'MXN' ? 'MXN' : 'USD';
  const suffix = listingType === 'rent' ? '/month' : '';
  const fmt = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
  const mxn = from === 'MXN' ? price : ready ? convertPrice(price, from, 'MXN') : null;
  const usd = from === 'USD' ? price : ready ? convertPrice(price, from, 'USD') : null;
  return (
    <div>
      {mxn !== null && <div className={mxnClass}>{fmt(mxn)} MXN{suffix}</div>}
      {usd !== null && <div className={usdClass}>{fmt(usd)} USD{suffix}</div>}
    </div>
  );
}
