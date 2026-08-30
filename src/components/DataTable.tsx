import React, { useState, useMemo } from 'react';
import type { HistoricalRow } from '../types/finance';
import { ChevronLeft, ChevronRight, Search, FileText, ArrowUp, ArrowDown } from 'lucide-react';

interface DataTableProps {
  rows: HistoricalRow[];
  currency?: string;
  isLoading?: boolean;
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Formats YYYY-MM-DD into "Aug 30, 2026"
 */
function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return '—';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const year = parts[0];
  const monthIdx = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  const monthName = MONTH_NAMES[monthIdx] || parts[1];
  return `${monthName} ${String(day).padStart(2, '0')}, ${year}`;
}

export const DataTable: React.FC<DataTableProps> = ({
  rows,
  currency = 'USD',
  isLoading = false,
}) => {
  const [filterText, setFilterText] = useState('');
  const [pageSize, setPageSize] = useState<number>(25);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  // Toggle sort order between asc and desc
  const toggleSortOrder = () => {
    setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    setCurrentPage(1);
  };

  // Sort and filter rows
  const processedRows = useMemo(() => {
    const sorted = [...rows].sort((a, b) => {
      return sortOrder === 'asc' ? a.timestamp - b.timestamp : b.timestamp - a.timestamp;
    });

    if (!filterText.trim()) return sorted;
    const term = filterText.toLowerCase();

    return sorted.filter((row) => {
      const formatted = formatDisplayDate(row.date).toLowerCase();
      return row.date.toLowerCase().includes(term) || formatted.includes(term);
    });
  }, [rows, sortOrder, filterText]);

  // Pagination calculation
  const totalRows = processedRows.length;
  const totalPages = pageSize === -1 ? 1 : Math.max(1, Math.ceil(totalRows / pageSize));
  const effectivePage = Math.min(currentPage, totalPages);

  const displayedRows = useMemo(() => {
    if (pageSize === -1) return processedRows;
    const start = (effectivePage - 1) * pageSize;
    return processedRows.slice(start, start + pageSize);
  }, [processedRows, effectivePage, pageSize]);

  const formatPrice = (val: number | null) => {
    if (val === null || val === undefined) return '—';
    return Number(val).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 4,
    });
  };

  const formatVolume = (val: number | null) => {
    if (val === null || val === undefined) return '—';
    return Number(val).toLocaleString();
  };

  if (isLoading) {
    return (
      <div className="loading-state">
        <div className="spinner" />
        <p style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
          Fetching historical data from Yahoo Finance...
        </p>
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="empty-state">
        <FileText size={48} style={{ color: 'var(--text-muted)' }} />
        <h3>No Historical Records</h3>
        <p style={{ color: 'var(--text-secondary)', maxWidth: 420 }}>
          No data available for the selected symbol and date range. Try selecting another date interval or ticker.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="table-header-bar">
        <div className="table-stats-info">
          Showing <strong>{displayedRows.length}</strong> of <strong>{totalRows}</strong> trading sessions
          {currency && <span> ({currency})</span>}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          {/* Sort Order Button */}
          <button
            type="button"
            className="page-btn"
            onClick={toggleSortOrder}
            title={`Current sort: ${sortOrder === 'desc' ? 'Newest to Oldest' : 'Oldest to Newest'}. Click to toggle.`}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
          >
            {sortOrder === 'desc' ? <ArrowDown size={14} color="var(--primary-purple)" /> : <ArrowUp size={14} color="var(--primary-purple)" />}
            <span>Date: {sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}</span>
          </button>

          <div style={{ position: 'relative' }}>
            <Search
              size={14}
              style={{
                position: 'absolute',
                left: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
              }}
            />
            <input
              type="text"
              className="date-input"
              style={{ paddingLeft: '1.75rem', width: 170 }}
              placeholder="Search date or month..."
              value={filterText}
              onChange={(e) => {
                setFilterText(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <select
            className="date-input"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            title="Rows per page"
          >
            <option value={25}>25 rows</option>
            <option value={50}>50 rows</option>
            <option value={100}>100 rows</option>
            <option value={-1}>All ({totalRows})</option>
          </select>
        </div>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th
                onClick={toggleSortOrder}
                style={{ cursor: 'pointer', userSelect: 'none' }}
                title="Click to sort by Date"
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <span>Date</span>
                  {sortOrder === 'desc' ? (
                    <ArrowDown size={14} color="var(--primary-purple)" />
                  ) : (
                    <ArrowUp size={14} color="var(--primary-purple)" />
                  )}
                </div>
              </th>
              <th>Open</th>
              <th>High</th>
              <th>Low</th>
              <th>Close</th>
              <th>Adj Close</th>
              <th>Volume</th>
            </tr>
          </thead>
          <tbody>
            {displayedRows.map((row) => (
              <tr key={row.timestamp}>
                <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                  {formatDisplayDate(row.date)}
                </td>
                <td>{formatPrice(row.open)}</td>
                <td>{formatPrice(row.high)}</td>
                <td>{formatPrice(row.low)}</td>
                <td style={{ fontWeight: 600 }}>{formatPrice(row.close)}</td>
                <td style={{ color: 'var(--primary-purple)' }}>{formatPrice(row.adjClose)}</td>
                <td>{formatVolume(row.volume)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pageSize !== -1 && totalPages > 1 && (
        <div className="pagination-bar">
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Page {effectivePage} of {totalPages}
          </span>
          <div className="pagination-controls">
            <button
              type="button"
              className="page-btn"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={effectivePage <= 1}
            >
              <ChevronLeft size={16} style={{ display: 'inline', verticalAlign: 'middle' }} />
              <span>Previous</span>
            </button>
            <button
              type="button"
              className="page-btn"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={effectivePage >= totalPages}
            >
              <span>Next</span>
              <ChevronRight size={16} style={{ display: 'inline', verticalAlign: 'middle' }} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
