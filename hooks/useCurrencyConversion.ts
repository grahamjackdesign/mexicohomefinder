// hooks/useCurrencyConversion.ts
'use client';

import { useState, useEffect } from 'react';

interface ExchangeRates {
  USD_TO_MXN: number;
  MXN_TO_USD: number;
  lastUpdated: Date;
}

// One shared fetch for the whole page (previously every card fetched its own copy).
let cached: { rate: number; date: string; at: number } | null = null;
let inflight: Promise<{ rate: number; date: string; at: number } | null> | null = null;
function loadRate() {
  if (cached && Date.now() - cached.at < 60 * 60 * 1000) return Promise.resolve(cached);
  if (!inflight) {
    inflight = fetch('https://api.exchangerate-api.com/v4/latest/USD')
      .then((r) => r.json())
      .then((d) => (cached = { rate: d.rates.MXN, date: d.date, at: Date.now() }))
      .catch((e) => { console.error('Failed to fetch exchange rates:', e); return null; })
      .finally(() => { inflight = null; });
  }
  return inflight;
}

export function useCurrencyConversion() {
  const [rates, setRates] = useState<ExchangeRates>({
    USD_TO_MXN: 20, // Default fallback rate
    MXN_TO_USD: 0.05,
    lastUpdated: new Date(),
  });
  const [loading, setLoading] = useState(true);
  // True only once a real live rate has arrived (never true on the fallback rate)
  const [ready, setReady] = useState(!!cached);

  useEffect(() => {
    let alive = true;
    const run = () =>
      loadRate().then((c) => {
        if (!alive) return;
        if (c) setReady(true);
        if (c) setRates({ USD_TO_MXN: c.rate, MXN_TO_USD: 1 / c.rate, lastUpdated: new Date(c.date) });
        setLoading(false);
      });
    run();
    const interval = setInterval(run, 60 * 60 * 1000);
    return () => { alive = false; clearInterval(interval); };
  }, []);

  const convertPrice = (
    price: number,
    fromCurrency: string,
    toCurrency: string
  ): number => {
    if (fromCurrency === toCurrency) return price;
    
    if (fromCurrency === 'USD' && toCurrency === 'MXN') {
      return price * rates.USD_TO_MXN;
    }
    
    if (fromCurrency === 'MXN' && toCurrency === 'USD') {
      return price * rates.MXN_TO_USD;
    }
    
    return price;
  };

  return {
    rates,
    loading,
    ready,
    convertPrice,
  };
}
