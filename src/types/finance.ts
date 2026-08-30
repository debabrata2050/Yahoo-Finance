export type Interval = '1d' | '1wk' | '1mo';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface QuoteSuggestion {
  symbol: string;
  longname?: string;
  shortname?: string;
  quoteType?: string;
  exchange?: string;
  exchDisp?: string;
  typeDisp?: string;
  sector?: string;
  industry?: string;
}

export interface SearchApiResponse {
  quotes: QuoteSuggestion[];
  count: number;
}

export interface ChartMeta {
  currency?: string;
  symbol: string;
  exchangeName?: string;
  fullExchangeName?: string;
  instrumentType?: string;
  regularMarketPrice?: number;
  regularMarketChangePercent?: number;
  fiftyTwoWeekHigh?: number;
  fiftyTwoWeekLow?: number;
  regularMarketDayHigh?: number;
  regularMarketDayLow?: number;
  regularMarketVolume?: number;
  longName?: string;
  shortName?: string;
  chartPreviousClose?: number;
  priceHint?: number;
  timezone?: string;
  exchangeTimezoneName?: string;
  dataGranularity?: string;
}

export interface HistoricalRow {
  date: string;          // Formatted YYYY-MM-DD
  timestamp: number;     // Epoch seconds
  open: number | null;
  high: number | null;
  low: number | null;
  close: number | null;
  adjClose: number | null;
  volume: number | null;
}

export interface HistoricalDataResult {
  meta: ChartMeta;
  rows: HistoricalRow[];
}

export type ExportColumn = 'date' | 'open' | 'high' | 'low' | 'close' | 'adjClose' | 'volume';

export interface ColumnDefinition {
  id: ExportColumn;
  label: string;
  description: string;
}

export const EXPORT_COLUMNS: ColumnDefinition[] = [
  { id: 'date', label: 'Date', description: 'Trading date in YYYY-MM-DD format' },
  { id: 'open', label: 'Open', description: 'Opening price of the period' },
  { id: 'high', label: 'High', description: 'Highest price during the period' },
  { id: 'low', label: 'Low', description: 'Lowest price during the period' },
  { id: 'close', label: 'Close', description: 'Closing price of the period' },
  { id: 'adjClose', label: 'Adj Close', description: 'Adjusted closing price amended for splits and dividends' },
  { id: 'volume', label: 'Volume', description: 'Number of shares traded' },
];
