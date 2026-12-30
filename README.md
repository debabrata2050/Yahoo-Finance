# 📈 Yahoo Finance Data Downloader

> Modern, blazing-fast, and premium market data explorer & CSV exporter for global stocks, ETFs, indices, and crypto tickers.

[![GitHub Repo](https://img.shields.io/badge/GitHub-Repository-221830?style=for-the-badge&logo=github&logoColor=white)](https://github.com/debabrata2050/Yahoo-Finance)
[![React 19](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)

---

## ✨ Features

- 🔍 **Instant Smart Search**: Auto-complete debounced search across 100,000+ global tickers (stocks, ETFs, futures, crypto, currencies, indices) with symbol, company name, type, and exchange tags.
- 📊 **Interactive Financial Charting**: High-performance Candlestick & Area price charts with volume histograms powered by `@tradingview/lightweight-charts`.
- 📋 **Historical Data Table**: Complete OHLCV tabular view with `Date`, `Open`, `High`, `Low`, `Close`, `Adj Close`, and `Volume`.
- 🔄 **Ascending / Descending Date Sorting**: Clickable date column sorting (Newest first ⇄ Oldest first) and in-table search filter.
- 📅 **Flexible Intervals & Ranges**:
  - **Intervals**: Daily (`1d`), Weekly (`1wk`), Monthly (`1mo`).
  - **Presets**: `1M`, `3M`, `6M`, `1Y`, `2Y`, `5Y`, `YTD`, `MAX`, plus custom date pickers.
- 💱 **Prominent Currency Badges**: Clearly displays official trading currency (e.g. `Currency: GBp`, `USD`, `INR`, `EUR`, `JPY`).
- 📥 **Customizable CSV Export**:
  - Modal with selectable columns (pick only the fields you need: Date, Open, High, Low, Close, Adj Close, Volume).
  - Sanitized named CSV generation with UTF-8 BOM encoding for Excel/Python pandas.
- 🎨 **Curated Color Palette & Glassmorphism**:
  - `#722F99` (Primary Brand Purple)
  - `#C5C1C1` (Neutral Silver)
  - `#FEE7C8` (Warm Cream Accent)
  - `#FF9292` (Soft Coral Red)
- 🌓 **Multi-Theme Support**: Dark Mode, Light Mode, and Auto System Mode with instant persistence.
- 📱 **100% Fluid Responsive Layout**: Seamless experience across mobile phones (iPhone SE, Android), tablets, laptops, and 4K ultrawide monitors.
- ⚡ **Yahoo Finance proxy** — Nitro handles search and chart requests under `/api/yahoo/` in local development and on Cloudflare Workers.

---

## 🚀 Live Demo

- **GitHub Pages**: [https://debabrata2050.github.io/Yahoo-Finance/](https://debabrata2050.github.io/Yahoo-Finance/)
- **Repository**: [https://github.com/debabrata2050/Yahoo-Finance](https://github.com/debabrata2050/Yahoo-Finance)

---

## 🛠️ Tech Stack

- **Core**: React 19, TypeScript
- **Bundler**: Vite 8
- **Charts**: `@tradingview/lightweight-charts` v5
- **Icons**: `lucide-react`
- **Styling**: Modern Vanilla CSS Design Tokens (Dark / Light / System Glassmorphism)
- **Deployment** — Cloudflare Workers with Nitro and a separate static GitHub Pages build.

---

## 💻 Local Development Setup

### 1. Clone the repository
```bash
git clone https://github.com/debabrata2050/Yahoo-Finance.git
cd Yahoo-Finance
```

### 2. Install dependencies
```bash
npm install
```

### 3. Run local development server
```bash
npm run dev
```
Open [http://127.0.0.1:5173/](http://127.0.0.1:5173/) in your browser.

### 4. Build for production
```bash
npm run build
```

### 5. Preview and deploy to Cloudflare Workers

Use Node.js 24. After building, run `npm run preview` to test the Worker locally.
Open the URL printed by Wrangler and try `/api/yahoo/v1/finance/search?q=AAPL`.
Stop the preview with Ctrl+C.

```bash
npx wrangler login
npm run deploy
```

The deploy script rebuilds the app and publishes the `yahoo-finance` Worker.
[Nitro](https://nitro.build/deploy/providers/cloudflare) generates the Worker
entry point and asset paths in `.output/server/wrangler.json` from the root
`wrangler.json`. Wrangler picks up that generated configuration automatically.

For Cloudflare Workers Builds, use `npm run build` as the build command
and `npx wrangler deploy` as the deploy command.
GitHub Pages uses `npm run build -- --mode github` to generate a static `dist/` without the Worker.

## 👤 Author

Crafted with 💜 by **Debabrata Halder**
- GitHub: [@debabrata2050](https://github.com/debabrata2050)
- Repository: [debabrata2050/Yahoo-Finance](https://github.com/debabrata2050/Yahoo-Finance)

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
