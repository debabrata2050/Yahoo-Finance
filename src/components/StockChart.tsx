import React, { useEffect, useRef, useState } from 'react';
import {
  createChart,
  ColorType,
  CandlestickSeries,
  AreaSeries,
  HistogramSeries,
} from 'lightweight-charts';
import type {
  IChartApi,
  CandlestickData,
  LineData,
  HistogramData,
  Time,
} from 'lightweight-charts';
import type { HistoricalRow } from '../types/finance';
import { CandlestickChart, LineChart } from 'lucide-react';

interface StockChartProps {
  rows: HistoricalRow[];
  symbol: string;
  currency?: string;
  theme: string;
}

export const StockChart: React.FC<StockChartProps> = ({
  rows,
  symbol,
  currency = 'USD',
  theme,
}) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartInstanceRef = useRef<IChartApi | null>(null);
  const [chartType, setChartType] = useState<'candlestick' | 'line'>('candlestick');

  const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  useEffect(() => {
    if (!chartContainerRef.current || rows.length === 0) return;

    // Clean up previous chart
    if (chartInstanceRef.current) {
      chartInstanceRef.current.remove();
      chartInstanceRef.current = null;
    }

    const container = chartContainerRef.current;
    const isDarkMode = isDark;

    const chart = createChart(container, {
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: isDarkMode ? '#A69BB5' : '#63576E',
        fontFamily: "'JetBrains Mono', 'Plus Jakarta Sans', sans-serif",
      },
      grid: {
        vertLines: { color: isDarkMode ? 'rgba(255, 255, 255, 0.05)' : 'rgba(114, 47, 153, 0.06)' },
        horzLines: { color: isDarkMode ? 'rgba(255, 255, 255, 0.05)' : 'rgba(114, 47, 153, 0.06)' },
      },
      crosshair: {
        vertLine: {
          color: '#722F99',
          width: 1,
          style: 3,
        },
        horzLine: {
          color: '#722F99',
          width: 1,
          style: 3,
        },
      },
      rightPriceScale: {
        borderColor: isDarkMode ? '#2C203E' : '#D6CCE0',
      },
      timeScale: {
        borderColor: isDarkMode ? '#2C203E' : '#D6CCE0',
        timeVisible: true,
        secondsVisible: false,
      },
      handleScroll: true,
      handleScale: true,
    });

    chartInstanceRef.current = chart;

    // Sort rows ascending for Lightweight Charts time scale
    const sorted = [...rows].sort((a, b) => a.timestamp - b.timestamp);

    // Filter valid OHLC records
    const validCandles: CandlestickData<Time>[] = [];
    const validLine: LineData<Time>[] = [];
    const validVolumes: HistogramData<Time>[] = [];

    for (const r of sorted) {
      if (r.open !== null && r.high !== null && r.low !== null && r.close !== null) {
        const timeVal = r.date as Time;
        const isUp = r.close >= r.open;

        validCandles.push({
          time: timeVal,
          open: r.open,
          high: r.high,
          low: r.low,
          close: r.close,
        });

        validLine.push({
          time: timeVal,
          value: r.close,
        });

        if (r.volume !== null) {
          validVolumes.push({
            time: timeVal,
            value: r.volume,
            color: isUp ? 'rgba(56, 211, 159, 0.35)' : 'rgba(255, 146, 146, 0.35)',
          });
        }
      }
    }

    if (chartType === 'candlestick') {
      const candleSeries = chart.addSeries(CandlestickSeries, {
        upColor: '#38D39F',
        downColor: '#FF9292',
        borderVisible: false,
        wickUpColor: '#38D39F',
        wickDownColor: '#FF9292',
      });
      candleSeries.setData(validCandles);
    } else {
      const areaSeries = chart.addSeries(AreaSeries, {
        topColor: isDarkMode ? 'rgba(114, 47, 153, 0.5)' : 'rgba(114, 47, 153, 0.3)',
        bottomColor: 'rgba(114, 47, 153, 0.0)',
        lineColor: '#722F99',
        lineWidth: 2,
      });
      areaSeries.setData(validLine);
    }

    // Volume histogram on price scale margin
    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: {
        type: 'volume',
      },
      priceScaleId: '',
    });
    volumeSeries.priceScale().applyOptions({
      scaleMargins: {
        top: 0.8,
        bottom: 0,
      },
    });
    volumeSeries.setData(validVolumes);

    chart.timeScale().fitContent();

    // Resize observer
    const resizeObserver = new ResizeObserver((entries) => {
      if (entries.length === 0 || !entries[0].contentRect) return;
      const { width, height } = entries[0].contentRect;
      chart.applyOptions({ width, height: Math.max(height, 460) });
    });

    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      chart.remove();
      chartInstanceRef.current = null;
    };
  }, [rows, chartType, isDark]);

  return (
    <div>
      <div className="chart-header">
        <div className="table-stats-info">
          <strong>{symbol}</strong> Historical Chart ({currency})
        </div>

        <div className="segment-group" role="group" aria-label="Chart type selector">
          <button
            type="button"
            className={`segment-btn ${chartType === 'candlestick' ? 'active' : ''}`}
            onClick={() => setChartType('candlestick')}
          >
            <CandlestickChart size={15} style={{ display: 'inline', marginRight: 4 }} />
            <span>Candles</span>
          </button>
          <button
            type="button"
            className={`segment-btn ${chartType === 'line' ? 'active' : ''}`}
            onClick={() => setChartType('line')}
          >
            <LineChart size={15} style={{ display: 'inline', marginRight: 4 }} />
            <span>Area Line</span>
          </button>
        </div>
      </div>

      <div
        ref={chartContainerRef}
        style={{
          width: '100%',
          height: '500px',
          borderRadius: '0.75rem',
          overflow: 'hidden',
        }}
      />
    </div>
  );
};
