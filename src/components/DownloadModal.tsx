import React, { useState, useEffect } from 'react';
import type { ExportColumn, HistoricalRow } from '../types/finance';
import { EXPORT_COLUMNS } from '../types/finance';
import { downloadCsvFile, sanitizeFilename } from '../services/csvExport';
import { X, CheckSquare, Square, Download, FileSpreadsheet } from 'lucide-react';

interface DownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  symbol: string;
  interval: string;
  startDate: string;
  endDate: string;
  rows: HistoricalRow[];
}

export const DownloadModal: React.FC<DownloadModalProps> = ({
  isOpen,
  onClose,
  symbol,
  interval,
  startDate,
  endDate,
  rows,
}) => {
  const [selectedColumns, setSelectedColumns] = useState<ExportColumn[]>([
    'date',
    'open',
    'high',
    'low',
    'close',
    'adjClose',
    'volume',
  ]);

  const cleanSymbol = sanitizeFilename(symbol || 'ticker');
  const defaultFilename = `${cleanSymbol}_${interval}_${startDate || 'start'}_to_${endDate || 'end'}`;
  const [customFilename, setCustomFilename] = useState(defaultFilename);

  // Update default filename when props change
  useEffect(() => {
    setCustomFilename(defaultFilename);
  }, [symbol, interval, startDate, endDate]);

  if (!isOpen) return null;

  const toggleColumn = (colId: ExportColumn) => {
    setSelectedColumns((prev) =>
      prev.includes(colId) ? prev.filter((id) => id !== colId) : [...prev, colId]
    );
  };

  const handleSelectAll = () => {
    setSelectedColumns(EXPORT_COLUMNS.map((c) => c.id));
  };

  const handleDeselectAll = () => {
    setSelectedColumns(['date']);
  };

  const handleDownload = () => {
    if (selectedColumns.length === 0) {
      alert('Please select at least one column to export.');
      return;
    }

    try {
      downloadCsvFile({
        filename: customFilename.trim() || defaultFilename,
        selectedColumns,
        rows,
      });
      onClose();
    } catch (err: any) {
      alert(err?.message || 'Failed to generate CSV file.');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <FileSpreadsheet size={20} color="var(--primary-purple)" />
            <h3 className="modal-title">Download Historical CSV</h3>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <div>
            <label className="stat-label" style={{ display: 'block', marginBottom: '0.4rem' }}>
              File Name
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input
                type="text"
                className="date-input"
                style={{ flex: 1, padding: '0.6rem 0.85rem' }}
                value={customFilename}
                onChange={(e) => setCustomFilename(e.target.value)}
                placeholder="Enter filename..."
              />
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                .csv
              </span>
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <label className="stat-label">Select Columns to Export</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  className="page-btn"
                  style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}
                  onClick={handleSelectAll}
                >
                  Select All
                </button>
                <button
                  type="button"
                  className="page-btn"
                  style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}
                  onClick={handleDeselectAll}
                >
                  Reset
                </button>
              </div>
            </div>

            <div className="columns-grid">
              {EXPORT_COLUMNS.map((col) => {
                const isChecked = selectedColumns.includes(col.id);
                return (
                  <div
                    key={col.id}
                    className={`column-checkbox-item ${isChecked ? 'checked' : ''}`}
                    onClick={() => toggleColumn(col.id)}
                  >
                    {isChecked ? (
                      <CheckSquare size={18} color="var(--primary-purple)" style={{ flexShrink: 0, marginTop: 2 }} />
                    ) : (
                      <Square size={18} color="var(--text-muted)" style={{ flexShrink: 0, marginTop: 2 }} />
                    )}
                    <div>
                      <div className="column-label-text">{col.label}</div>
                      <div className="column-desc-text">{col.description}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="table-stats-info">
            Dataset contains <strong>{rows.length}</strong> records from <strong>{startDate}</strong> to{' '}
            <strong>{endDate}</strong>.
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={handleDownload}
            disabled={selectedColumns.length === 0}
          >
            <Download size={16} />
            <span>Download ({selectedColumns.length} columns)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
