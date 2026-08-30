import React from 'react';
import type { Interval } from '../types/finance';
import { Table, LineChart, Download, RefreshCw } from 'lucide-react';

interface ControlsProps {
  interval: Interval;
  onIntervalChange: (interval: Interval) => void;
  preset: string;
  onPresetChange: (preset: string) => void;
  startDate: string;
  endDate: string;
  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;
  onFetchData: () => void;
  isLoading: boolean;
  viewMode: 'table' | 'graph';
  onViewModeChange: (mode: 'table' | 'graph') => void;
  onOpenDownloadModal: () => void;
  rowCount: number;
}

const PRESETS = ['1M', '3M', '6M', '1Y', '2Y', '5Y', 'YTD', 'MAX', 'Custom'];
const INTERVALS: { id: Interval; label: string }[] = [
  { id: '1d', label: 'Daily' },
  { id: '1wk', label: 'Weekly' },
  { id: '1mo', label: 'Monthly' },
];

export const Controls: React.FC<ControlsProps> = ({
  interval,
  onIntervalChange,
  preset,
  onPresetChange,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onFetchData,
  isLoading,
  viewMode,
  onViewModeChange,
  onOpenDownloadModal,
  rowCount,
}) => {
  return (
    <div className="controls-bar glass-panel">
      {/* Interval Selector */}
      <div className="control-row">
        <span className="control-label">Interval:</span>
        <div className="segment-group" role="group" aria-label="Interval selector">
          {INTERVALS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`segment-btn ${interval === item.id ? 'active' : ''}`}
              onClick={() => onIntervalChange(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Date Range Presets */}
      <div className="control-row">
        <span className="control-label">Range:</span>
        <div className="segment-group scrollable" role="group" aria-label="Range selector">
          {PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              className={`segment-btn ${preset === p ? 'active' : ''}`}
              onClick={() => onPresetChange(p)}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Date Range Pickers & Apply Button (Compact unified row) */}
      <div className="control-row date-action-row">
        <div className="date-picker-wrap">
          <input
            type="date"
            className="date-input"
            value={startDate}
            onChange={(e) => onStartDateChange(e.target.value)}
            title="Start Date"
          />
          <span className="date-separator">to</span>
          <input
            type="date"
            className="date-input"
            value={endDate}
            onChange={(e) => onEndDateChange(e.target.value)}
            title="End Date"
          />
        </div>

        <button
          type="button"
          className="btn-secondary apply-btn"
          onClick={onFetchData}
          disabled={isLoading}
          title="Fetch latest data"
        >
          <RefreshCw size={13} className={isLoading ? 'spinner' : ''} style={isLoading ? { width: 13, height: 13 } : {}} />
          <span>Apply</span>
        </button>
      </div>

      {/* View Mode & Download Buttons */}
      <div className="control-row action-row">
        <div className="view-tabs" role="group" aria-label="View mode">
          <button
            type="button"
            className={`view-tab-btn ${viewMode === 'table' ? 'active' : ''}`}
            onClick={() => onViewModeChange('table')}
          >
            <Table size={14} />
            <span>Table</span>
          </button>
          <button
            type="button"
            className={`view-tab-btn ${viewMode === 'graph' ? 'active' : ''}`}
            onClick={() => onViewModeChange('graph')}
          >
            <LineChart size={14} />
            <span>Graph</span>
          </button>
        </div>

        <button
          type="button"
          className="btn-accent download-action-btn"
          onClick={onOpenDownloadModal}
          disabled={rowCount === 0 || isLoading}
          title="Download filtered dataset as CSV"
        >
          <Download size={14} />
          <span>Download CSV</span>
        </button>
      </div>
    </div>
  );
};
