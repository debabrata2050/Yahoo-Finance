import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Search, X, Loader2 } from 'lucide-react';
import type { QuoteSuggestion } from '../types/finance';
import { searchQuotes } from '../services/yahooApi';

interface SearchBarProps {
  currentSymbol: string;
  onSelectTicker: (symbol: string, longName?: string) => void;
  isLoading?: boolean;
  isHero?: boolean;
}

const POPULAR_TICKERS = [
  { symbol: 'BARC.L', label: 'Barclays (LSE)' },
  { symbol: 'AAPL', label: 'Apple (NASDAQ)' },
  { symbol: 'NVDA', label: 'NVIDIA (NASDAQ)' },
  { symbol: 'TSLA', label: 'Tesla (NASDAQ)' },
  { symbol: 'MSFT', label: 'Microsoft (NASDAQ)' },
  { symbol: 'RELIANCE.NS', label: 'Reliance (NSE)' },
  { symbol: '^GSPC', label: 'S&P 500' },
];

export const SearchBar: React.FC<SearchBarProps> = ({
  currentSymbol,
  onSelectTicker,
  isLoading = false,
  isHero = false,
}) => {
  const [query, setQuery] = useState(currentSymbol);
  const [suggestions, setSuggestions] = useState<QuoteSuggestion[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const debounceTimerRef = useRef<number | null>(null);

  // Sync external symbol update to query
  useEffect(() => {
    setQuery(currentSymbol);
  }, [currentSymbol]);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const executeSearch = useCallback(async (searchTerm: string) => {
    if (!searchTerm || searchTerm.trim().length === 0) {
      setSuggestions([]);
      setIsOpen(false);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    try {
      const results = await searchQuotes(searchTerm);
      setSuggestions(results);
      setIsOpen(results.length > 0);
      setSelectedIndex(-1);
    } catch (err) {
      console.warn('Search suggestion failed:', err);
      setSuggestions([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = window.setTimeout(() => {
      executeSearch(val);
    }, 250);
  };

  const handleSelect = (suggestion: QuoteSuggestion) => {
    setQuery(suggestion.symbol);
    setIsOpen(false);
    setSuggestions([]);
    onSelectTicker(suggestion.symbol, suggestion.longname || suggestion.shortname);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || suggestions.length === 0) {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (query.trim()) {
          onSelectTicker(query.trim().toUpperCase());
          setIsOpen(false);
        }
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
        handleSelect(suggestions[selectedIndex]);
      } else if (query.trim()) {
        onSelectTicker(query.trim().toUpperCase());
        setIsOpen(false);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const handleClear = () => {
    setQuery('');
    setSuggestions([]);
    setIsOpen(false);
  };

  return (
    <div className={isHero ? 'hero-search-box' : 'hero-search-section'} ref={containerRef}>
      <div className="search-bar-container">
        <div
          className="search-input-wrapper"
          style={isHero ? { padding: '1rem 1.4rem', borderRadius: '1.4rem', boxShadow: 'var(--shadow-lg)' } : {}}
        >
          <Search className="search-icon" size={isHero ? 26 : 22} />
          <input
            type="text"
            className="search-input"
            style={isHero ? { fontSize: '1.2rem' } : {}}
            placeholder={
              isHero
                ? 'Search symbol or company name (e.g. BARC.L, AAPL, NVDA, RELIANCE.NS)...'
                : 'Search symbol or company name (e.g. BARC.L, AAPL, TSLA)...'
            }
            value={query}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              if (suggestions.length > 0) setIsOpen(true);
            }}
            autoComplete="off"
            spellCheck="false"
            autoFocus={isHero}
          />

          {isSearching || isLoading ? (
            <Loader2 className="spinner" size={22} style={{ width: 22, height: 22, borderWidth: 2 }} />
          ) : query ? (
            <button
              type="button"
              className="search-clear-btn"
              onClick={handleClear}
              title="Clear search"
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          ) : null}
        </div>

        {isOpen && suggestions.length > 0 && (
          <div className="search-dropdown">
            {suggestions.map((item, index) => {
              const isSelected = index === selectedIndex;
              const displayName = item.longname || item.shortname || item.symbol;
              const exchangeText = item.exchDisp || item.exchange || 'Market';
              const typeText = item.typeDisp || item.quoteType || 'EQUITY';

              return (
                <div
                  key={`${item.symbol}-${index}`}
                  className={`suggestion-item ${isSelected ? 'active' : ''}`}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(index)}
                >
                  <div className="suggestion-primary">
                    <div className="suggestion-symbol-name">
                      <span className="suggestion-symbol">{item.symbol}</span>
                      <span className="suggestion-name">{displayName}</span>
                    </div>
                  </div>

                  <div className="suggestion-secondary">
                    <span className="badge-type">{typeText}</span>
                    <span className="badge-exchange">{exchangeText}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {isHero && (
        <div className="hero-trending-row" style={{ marginTop: '1.25rem' }}>
          <span className="trending-label">Popular Tickers:</span>
          {POPULAR_TICKERS.map((t) => (
            <button
              key={t.symbol}
              type="button"
              className="trending-pill"
              onClick={() => onSelectTicker(t.symbol, t.label)}
            >
              {t.symbol}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
