export default function PriceDisclaimer({ className = '' }: { className?: string }) {
  return (
    <p className={`text-xs text-[var(--brand-muted)] leading-relaxed ${className}`}>
      Prices are shown in Mexican pesos (MXN) first and US dollars (USD) second. The price in the currency the listing
      was entered in is exact; the other is an estimate converted at the exchange rate published by exchangerate-api.com,
      updated hourly. The final price may change as the exchange rate changes.
    </p>
  );
}
