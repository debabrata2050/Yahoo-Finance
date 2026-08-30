import React, { useState, useEffect, useCallback } from 'react';
import type { ChartMeta, HistoricalRow, Interval, ThemeMode } from './types/finance';
import { fetchHistoricalData, getPresetTimestamps } from './services/yahooApi';
import { Header } from './components/Header';
import { SearchBar } from './components/SearchBar';
import { TickerSummary } from './components/TickerSummary';
import { Controls } from './components/Controls';
import { DataTable } from './components/DataTable';
import { StockChart } from './components/StockChart';
import { DownloadModal } from './components/DownloadModal';
import { Footer } from './components/Footer';
import { AlertCircle, RefreshCw, Sparkles, TrendingUp, Download, ShieldCheck } from 'lucide-react';

function formatDateInput(d: Date): string {
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const App: React.FC = () => {
  // Theme state
  const [theme, setTheme] = useState<ThemeMode>(() => {
    return (localStorage.getItem('yfinance_theme') as ThemeMode) || 'dark';
  });

  // Query state
  const [symbol, setSymbol] = useState<string>('');
  const [interval, setInterval] = useState<Interval>('1d');
  const [preset, setPreset] = useState<string>('1Y');

  // Date ranges in YYYY-MM-DD
  const [startDate, setStartDate] = useState<string>(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 1);
    return formatDateInput(d);
  });
  const [endDate, setEndDate] = useState<string>(() => {
    return formatDateInput(new Date());
  });

  // Data state
  const [chartMeta, setChartMeta] = useState<ChartMeta | null>(null);
  const [rows, setRows] = useState<HistoricalRow[]>([]);
  const [viewMode, setViewMode] = useState<'table' | 'graph'>('table');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modal state
  const [isDownloadOpen, setIsDownloadOpen] = useState<boolean>(false);

  // Apply Theme
  useEffect(() => {
    localStorage.setItem('yfinance_theme', theme);
    if (theme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
    } else {
      document.documentElement.setAttribute('data-theme', theme);
    }
  }, [theme]);

  // Handle system theme changes dynamically
  useEffect(() => {
    if (theme !== 'system') return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      document.documentElement.setAttribute('data-theme', mediaQuery.matches ? 'dark' : 'light');
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme]);

  // Fetch historical data
  const loadData = useCallback(async (targetSymbol: string, p1: number, p2: number, intVal: Interval) => {
    if (!targetSymbol || targetSymbol.trim().length === 0) return;

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const result = await fetchHistoricalData(targetSymbol, p1, p2, intVal);
      setChartMeta(result.meta);
      setRows(result.rows);
    } catch (err: any) {
      console.error('Fetch error:', err);
      setErrorMessage(err?.message || 'Failed to load historical data. Please verify ticker.');
      setRows([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Handle preset change
  const handlePresetChange = (newPreset: string) => {
    setPreset(newPreset);
    if (newPreset !== 'Custom') {
      const { period1, period2 } = getPresetTimestamps(newPreset);
      const p1Date = new Date(period1 * 1000);
      const p2Date = new Date(period2 * 1000);
      setStartDate(formatDateInput(p1Date));
      setEndDate(formatDateInput(p2Date));
      if (symbol) {
        loadData(symbol, period1, period2, interval);
      }
    }
  };

  // Handle interval change
  const handleIntervalChange = (newInterval: Interval) => {
    setInterval(newInterval);
    if (symbol) {
      const p1 = Math.floor(new Date(startDate).getTime() / 1000);
      const p2 = Math.floor(new Date(endDate).getTime() / 1000) + 86400;
      loadData(symbol, p1, p2, newInterval);
    }
  };

  // Handle ticker selection from search or input
  const handleSelectTicker = (newSymbol: string) => {
    const clean = newSymbol.trim().toUpperCase();
    setSymbol(clean);
    const { period1, period2 } = getPresetTimestamps(preset === 'Custom' ? '1Y' : preset);
    const p1 = preset === 'Custom' ? Math.floor(new Date(startDate).getTime() / 1000) : period1;
    const p2 = preset === 'Custom' ? Math.floor(new Date(endDate).getTime() / 1000) + 86400 : period2;
    loadData(clean, p1, p2, interval);
  };

  // Handle manual Apply button
  const handleApply = () => {
    if (!symbol) return;
    const p1 = Math.floor(new Date(startDate).getTime() / 1000);
    const p2 = Math.floor(new Date(endDate).getTime() / 1000) + 86400;
    if (isNaN(p1) || isNaN(p2)) {
      setErrorMessage('Invalid start or end date format.');
      return;
    }
    loadData(symbol, p1, p2, interval);
  };

  const hasData = chartMeta !== null && symbol !== '';

  return (
    <div className="app-container">
      <Header theme={theme} onThemeChange={setTheme} />

      {!hasData || chartMeta === null ? (
        /* Clean & Premium Hero Section (Initial State) */
        <div className="hero-wrapper">
          <div className="hero-glow-aura" />

          <div className="hero-badge-pill">
            <Sparkles size={14} />
            <span>Yahoo Finance Data Downloader</span>
          </div>

          <h2 className="hero-headline">
            Download Global Market Data <br />
            <span className="hero-headline-gradient">In Seconds to CSV</span>
          </h2>

          <p className="hero-description">
            Search any stock, ETF, index, or crypto ticker. Inspect interactive candlestick charts, customize date ranges, and export clean historical OHLCV records.
          </p>

          <SearchBar
            currentSymbol={symbol}
            onSelectTicker={handleSelectTicker}
            isLoading={isLoading}
            isHero={true}
          />

          <div style={{ display: 'flex', gap: '1.5rem', marginTop: '2rem', flexWrap: 'wrap', justifyContent: 'center', opacity: 0.85 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              <TrendingUp size={16} color="var(--primary-purple)" />
              <span>100K+ Global Tickers</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              <Download size={16} color="var(--primary-purple)" />
              <span>Custom Column CSV Export</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              <ShieldCheck size={16} color="var(--primary-purple)" />
              <span>100% Free &amp; Client-Side</span>
            </div>
          </div>
        </div>
      ) : (
        /* Dashboard Mode (After Ticker Selected) */
        <>
          <SearchBar
            currentSymbol={symbol}
            onSelectTicker={handleSelectTicker}
            isLoading={isLoading}
            isHero={false}
          />

          {errorMessage && (
            <div className="error-banner">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <AlertCircle size={20} color="var(--coral-red)" />
                <span>{errorMessage}</span>
              </div>
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                onClick={handleApply}
              >
                <RefreshCw size={14} />
                <span>Retry</span>
              </button>
            </div>
          )}

          <TickerSummary meta={chartMeta} />

          <Controls
            interval={interval}
            onIntervalChange={handleIntervalChange}
            preset={preset}
            onPresetChange={handlePresetChange}
            startDate={startDate}
            endDate={endDate}
            onStartDateChange={(d) => {
              setStartDate(d);
              setPreset('Custom');
            }}
            onEndDateChange={(d) => {
              setEndDate(d);
              setPreset('Custom');
            }}
            onFetchData={handleApply}
            isLoading={isLoading}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            onOpenDownloadModal={() => setIsDownloadOpen(true)}
            rowCount={rows.length}
          />

          <main className="glass-panel content-card">
            {viewMode === 'table' ? (
              <DataTable
                rows={rows}
                currency={chartMeta.currency}
                isLoading={isLoading}
              />
            ) : (
              <StockChart
                rows={rows}
                symbol={symbol}
                currency={chartMeta.currency}
                theme={theme}
              />
            )}
          </main>

          <DownloadModal
            isOpen={isDownloadOpen}
            onClose={() => setIsDownloadOpen(false)}
            symbol={symbol}
            interval={interval}
            startDate={startDate}
            endDate={endDate}
            rows={rows}
          />
        </>
      )}

      <Footer />
    </div>
  );
};
export default App;
