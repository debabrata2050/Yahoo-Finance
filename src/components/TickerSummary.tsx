import React from 'react';
import type { ChartMeta } from '../types/finance';
import { ArrowUpRight, ArrowDownRight, Clock } from 'lucide-react';

interface TickerSummaryProps {
  meta: ChartMeta;
}

export const TickerSummary: React.FC<TickerSummaryProps> = ({ meta }) => {
  const isPositive = (meta.regularMarketChangePercent ?? 0) >= 0;
  const price = meta.regularMarketPrice !== undefined
    ? Number(meta.regularMarketPrice).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })
    : '—';

  const changePercent = meta.regularMarketChangePercent !== undefined
    ? `${isPositive ? '+' : ''}${meta.regularMarketChangePercent.toFixed(2)}%`
    : null;

  const currencyCode = meta.currency || 'USD';
  const exchangeName = meta.exchangeName || meta.fullExchangeName || 'Market';

  return (
    <div className="ticker-summary-card glass-panel">
      <div className="summary-main-col">
        <div className="ticker-header-row">
          <span className="ticker-symbol-badge">{meta.symbol}</span>
          <span className="badge-currency" title={`Trading Currency: ${currencyCode}`}>
            Currency: {currencyCode}
          </span>
          <span className="badge-type">{meta.instrumentType || 'EQUITY'}</span>
        </div>
        <h2 className="ticker-company-name">{meta.longName || meta.shortName || meta.symbol}</h2>
        <div className="ticker-meta-sub">
          <span>{exchangeName}</span>
          {meta.exchangeTimezoneName && <span> · {meta.exchangeTimezoneName}</span>}
        </div>
      </div>

      <div className="summary-stat-box">
        <span className="stat-label">Market Price</span>
        <span className="stat-value">{price} {currencyCode}</span>
        {changePercent && (
          <span className={`stat-sub ${isPositive ? 'up' : 'down'}`}>
            {isPositive ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}
            {changePercent}
          </span>
        )}
      </div>

      <div className="summary-stat-box">
        <span className="stat-label">52-Week Range</span>
        <span className="stat-value" style={{ fontSize: '1rem' }}>
          {meta.fiftyTwoWeekLow !== undefined ? Number(meta.fiftyTwoWeekLow).toFixed(2) : '—'} -{' '}
          {meta.fiftyTwoWeekHigh !== undefined ? Number(meta.fiftyTwoWeekHigh).toFixed(2) : '—'}
        </span>
        <span className="stat-sub" style={{ color: 'var(--text-muted)' }}>
          Day: {meta.regularMarketDayLow ? Number(meta.regularMarketDayLow).toFixed(2) : '—'} -{' '}
          {meta.regularMarketDayHigh ? Number(meta.regularMarketDayHigh).toFixed(2) : '—'}
        </span>
      </div>

      <div className="summary-stat-box">
        <span className="stat-label">Volume &amp; Timezone</span>
        <span className="stat-value" style={{ fontSize: '1.05rem' }}>
          {meta.regularMarketVolume !== undefined
            ? Number(meta.regularMarketVolume).toLocaleString()
            : '—'}
        </span>
        <span className="stat-sub" style={{ color: 'var(--text-muted)' }}>
          <Clock size={13} style={{ display: 'inline', marginRight: 4 }} />
          {meta.timezone || 'UTC'}
        </span>
      </div>
    </div>
  );
};
