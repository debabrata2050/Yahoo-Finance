# 📈 Yahoo Finance Data Downloader

> Modern, blazing-fast, and premium market data explorer & CSV exporter for global stocks, ETFs, indices, and crypto tickers.

[![Live Demo](https://img.shields.io/badge/Demo-Live%20Website-722F99?style=for-the-badge&logo=googlechrome&logoColor=white)](https://debabrata2050.github.io/Yahoo-Finance/)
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
- ⚡ **Zero-CORS Edge Proxy**: Integrated Cloudflare Pages Functions (`functions/api/yahoo/[[path]].ts`) + Vite dev proxy for reliable server-side data streaming without CORS roadblocks.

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
- **Deployment**: GitHub Actions CI/CD (`.github/workflows/deploy.yml`) & Cloudflare Pages Edge Functions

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

---

## 🌐 Deployment

### Deploy to GitHub Pages
The project includes a ready-to-use GitHub Actions workflow at `.github/workflows/deploy.yml`.
1. Go to repository **Settings** → **Pages**.
2. Under **Build and deployment** → **Source**, select **GitHub Actions**.
3. Push to `main` branch to trigger auto-build & deploy.

### Deploy to Cloudflare Pages (Recommended for Zero-CORS)
1. In Cloudflare Dashboard, go to **Workers & Pages** → **Create Application** → **Pages** tab.
2. Connect your GitHub repository `debabrata2050/Yahoo-Finance`.
3. Set build settings:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. Click **Save and Deploy**. Both frontend and the `/api/yahoo` edge function will be live.

---

## 👤 Author

Crafted with 💜 by **Debabrata Halder**
- GitHub: [@debabrata2050](https://github.com/debabrata2050)
- Repository: [debabrata2050/Yahoo-Finance](https://github.com/debabrata2050/Yahoo-Finance)

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
