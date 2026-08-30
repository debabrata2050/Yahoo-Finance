import type { HistoricalDataResult, HistoricalRow, Interval, QuoteSuggestion } from '../types/finance';

const DEFAULT_PROXIES = [
  'https://corsproxy.io/?',
  'https://api.allorigins.win/raw?url=',
];

/**
 * Fetch URL with automatic environment detection:
 * - In Development (Vite): uses local `/api/yahoo` proxy (no CORS block)
 * - In Production (GitHub Pages): uses configured CORS proxy failover
 */
async function fetchWithProxy(targetUrl: string): Promise<Response> {
  const isDev = import.meta.env.DEV;

  // Local development: use Vite dev proxy
  if (isDev && targetUrl.startsWith('https://query1.finance.yahoo.com')) {
    try {
      const devUrl = targetUrl.replace('https://query1.finance.yahoo.com', '/api/yahoo');
      const devRes = await fetch(devUrl, {
        headers: { Accept: 'application/json' },
      });
      if (devRes.ok) return devRes;
    } catch (err) {
      console.warn('Dev proxy error, falling back to public proxies:', err);
    }
  }

  // Production / GitHub Pages fallback
  let lastError: Error | null = null;

  for (const proxy of DEFAULT_PROXIES) {
    try {
      let finalUrl: string;
      if (proxy.endsWith('=')) {
        finalUrl = `${proxy}${encodeURIComponent(targetUrl)}`;
      } else if (proxy.endsWith('?')) {
        finalUrl = `${proxy}${encodeURIComponent(targetUrl)}`;
      } else {
        finalUrl = proxy.includes('%s')
          ? proxy.replace('%s', encodeURIComponent(targetUrl))
          : `${proxy.replace(/\/$/, '')}/${encodeURIComponent(targetUrl)}`;
      }

      const response = await fetch(finalUrl, {
        headers: {
          Accept: 'application/json',
        },
      });

      if (response.ok) {
        return response;
      }
    } catch (err: any) {
      lastError = err;
    }
  }

  throw new Error(lastError?.message || 'Failed to fetch Yahoo Finance API. Check network connection.');
}

/**
 * Search ticker suggestions
 */
export async function searchQuotes(query: string): Promise<QuoteSuggestion[]> {
  if (!query || query.trim().length === 0) {
    return [];
  }

  const endpoint = `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(
    query.trim()
  )}&lang=en-US&region=US&quotesCount=8&newsCount=0&listsCount=0&enableFuzzyQuery=false&enableNavLinks=false&enableEnhancedTrivialQuery=true`;

  const response = await fetchWithProxy(endpoint);
  const data = await response.json();

  if (!data || !Array.isArray(data.quotes)) {
    return [];
  }

  return data.quotes.map((q: any) => ({
    symbol: q.symbol,
    longname: q.longname || q.shortname || q.symbol,
    shortname: q.shortname || q.longname || q.symbol,
    quoteType: q.quoteType || q.typeDisp || 'EQUITY',
    exchange: q.exchange || q.exchDisp || '',
    exchDisp: q.exchDisp || q.exchange || '',
    typeDisp: q.typeDisp || q.quoteType || '',
    sector: q.sector || q.sectorDisp || '',
    industry: q.industry || q.industryDisp || '',
  }));
}

/**
 * Fetch historical OHLCV chart data
 */
export async function fetchHistoricalData(
  symbol: string,
  period1: number,
  period2: number,
  interval: Interval = '1d'
): Promise<HistoricalDataResult> {
  const cleanSymbol = symbol.trim().toUpperCase();
  const endpoint = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
    cleanSymbol
  )}?events=capitalGain%7Cdiv%7Csplit&formatted=true&includeAdjustedClose=true&interval=${interval}&period1=${period1}&period2=${period2}&symbol=${encodeURIComponent(
    cleanSymbol
  )}&userYfid=true&lang=en-US&region=US`;

  const response = await fetchWithProxy(endpoint);
  const data = await response.json();

  if (data?.chart?.error) {
    throw new Error(data.chart.error.description || 'Yahoo Finance API returned an error.');
  }

  const result = data?.chart?.result?.[0];
  if (!result) {
    throw new Error(`No historical data found for symbol "${cleanSymbol}".`);
  }

  const meta = result.meta || {};
  const timestamps: number[] = result.timestamp || [];
  const quote = result.indicators?.quote?.[0] || {};
  const adjclose = result.indicators?.adjclose?.[0]?.adjclose || [];

  const opens = quote.open || [];
  const highs = quote.high || [];
  const lows = quote.low || [];
  const closes = quote.close || [];
  const volumes = quote.volume || [];

  const rows: HistoricalRow[] = [];

  for (let i = 0; i < timestamps.length; i++) {
    const ts = timestamps[i];
    if (!ts) continue;

    const open = opens[i] ?? null;
    const high = highs[i] ?? null;
    const low = lows[i] ?? null;
    const close = closes[i] ?? null;
    const adj = adjclose[i] ?? close;
    const vol = volumes[i] ?? null;

    if (open === null && high === null && low === null && close === null) {
      continue;
    }

    const dateObj = new Date(ts * 1000);
    const year = dateObj.getUTCFullYear();
    const month = String(dateObj.getUTCMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getUTCDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;

    rows.push({
      date: dateStr,
      timestamp: ts,
      open: open !== null ? Number(open.toFixed(4)) : null,
      high: high !== null ? Number(high.toFixed(4)) : null,
      low: low !== null ? Number(low.toFixed(4)) : null,
      close: close !== null ? Number(close.toFixed(4)) : null,
      adjClose: adj !== null ? Number(adj.toFixed(4)) : null,
      volume: vol !== null ? Math.round(vol) : null,
    });
  }

  return {
    meta: {
      currency: meta.currency || 'USD',
      symbol: meta.symbol || cleanSymbol,
      exchangeName: meta.exchangeName || meta.fullExchangeName || '',
      fullExchangeName: meta.fullExchangeName || meta.exchangeName || '',
      instrumentType: meta.instrumentType || '',
      regularMarketPrice: meta.regularMarketPrice,
      regularMarketChangePercent: meta.regularMarketChangePercent,
      fiftyTwoWeekHigh: meta.fiftyTwoWeekHigh,
      fiftyTwoWeekLow: meta.fiftyTwoWeekLow,
      regularMarketDayHigh: meta.regularMarketDayHigh,
      regularMarketDayLow: meta.regularMarketDayLow,
      regularMarketVolume: meta.regularMarketVolume,
      longName: meta.longName || meta.shortName || cleanSymbol,
      shortName: meta.shortName || cleanSymbol,
      chartPreviousClose: meta.chartPreviousClose,
      priceHint: meta.priceHint ?? 2,
      timezone: meta.timezone || '',
      exchangeTimezoneName: meta.exchangeTimezoneName || '',
      dataGranularity: meta.dataGranularity || interval,
    },
    rows,
  };
}

/**
 * Calculate standard period timestamps from preset
 */
export function getPresetTimestamps(preset: string): { period1: number; period2: number } {
  const now = new Date();
  const period2 = Math.floor(now.getTime() / 1000);
  const p1Date = new Date(now);

  switch (preset) {
    case '1M':
      p1Date.setMonth(now.getMonth() - 1);
      break;
    case '3M':
      p1Date.setMonth(now.getMonth() - 3);
      break;
    case '6M':
      p1Date.setMonth(now.getMonth() - 6);
      break;
    case '1Y':
    default:
      p1Date.setFullYear(now.getFullYear() - 1);
      break;
    case '2Y':
      p1Date.setFullYear(now.getFullYear() - 2);
      break;
    case '5Y':
      p1Date.setFullYear(now.getFullYear() - 5);
      break;
    case 'YTD':
      p1Date.setFullYear(now.getFullYear(), 0, 1);
      p1Date.setHours(0, 0, 0, 0);
      break;
    case 'MAX':
      return { period1: 0, period2 };
  }

  const period1 = Math.floor(p1Date.getTime() / 1000);
  return { period1, period2 };
}
