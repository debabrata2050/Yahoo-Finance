import type { ExportColumn, HistoricalRow } from '../types/finance';
import { EXPORT_COLUMNS } from '../types/finance';

interface ExportCsvOptions {
  filename: string;
  selectedColumns: ExportColumn[];
  rows: HistoricalRow[];
}

export function generateCsvString(rows: HistoricalRow[], selectedColumns: ExportColumn[]): string {
  if (rows.length === 0 || selectedColumns.length === 0) {
    return '';
  }

  // Header row
  const columnMap = new Map(EXPORT_COLUMNS.map((c) => [c.id, c.label]));
  const headers = selectedColumns.map((colId) => columnMap.get(colId) || colId);
  const lines: string[] = [headers.join(',')];

  // Data rows
  for (const row of rows) {
    const values = selectedColumns.map((colId) => {
      const val = row[colId];
      if (val === null || val === undefined) {
        return '';
      }
      if (typeof val === 'number') {
        return val.toString();
      }
      const strVal = String(val);
      if (strVal.includes(',') || strVal.includes('"') || strVal.includes('\n')) {
        return `"${strVal.replace(/"/g, '""')}"`;
      }
      return strVal;
    });
    lines.push(values.join(','));
  }

  return lines.join('\r\n');
}

/**
 * Sanitize filename to remove characters illegal in Windows / macOS / Linux
 */
export function sanitizeFilename(name: string): string {
  return name
    .replace(/[\\/:*?"<>|^]/g, '_') // Replace illegal OS filename characters
    .replace(/\s+/g, '_')           // Replace spaces with underscores
    .replace(/_+/g, '_')            // Deduplicate underscores
    .trim();
}

export function downloadCsvFile({ filename, selectedColumns, rows }: ExportCsvOptions): void {
  const csvContent = generateCsvString(rows, selectedColumns);
  if (!csvContent) {
    throw new Error('No data available to export.');
  }

  // Sanitize filename & ensure .csv extension
  const cleanName = sanitizeFilename(filename) || 'market_data';
  const finalName = cleanName.toLowerCase().endsWith('.csv') ? cleanName : `${cleanName}.csv`;

  // UTF-8 BOM for Excel / CSV readers compatibility
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.setAttribute('download', finalName);
  link.download = finalName;
  link.style.display = 'none';

  document.body.appendChild(link);
  link.click();

  // Defer revokeObjectURL to allow browser download manager to register filename
  setTimeout(() => {
    if (document.body.contains(link)) {
      document.body.removeChild(link);
    }
    window.URL.revokeObjectURL(url);
  }, 2000);
}
