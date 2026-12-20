# WAiNK Scanner — Parody Vehicle HUD

Mobile-first React + TypeScript + Vite + Tailwind CSS parody scanner app inspired by stylized vehicle telemetry HUDs. Uses **zero** Rockstar Games logos, trademarks, or copyrighted GTA assets.

## Features
- **Full-bleed live camera viewfinder** (`navigator.mediaDevices.getUserMedia`) with desktop/fallback **Upload / Sample Photo** selector and tactical HUD reticle/scanline sweep.
- **Circular "WAiNK IT" shutter trigger** that opens a slide-up HUD telemetry card:
  - Dark header with **Make**, **Model**, trim/year/confidence, and right-aligned watermarked geometric **brand emblem**.
  - Frosted silver rows for **ACCESS** (`LOCKED` default + manual override), **SECURITY** (`ESTIMATED_PRIOR`), and **TRACKER** (`ESTIMATED_PRIOR`).
  - Expandable used-market valuation (`low` / `median` / `high` + `USD/EUR/GBP/JPY` toggle) and **Save to Garage**.
- **Two scan modes** in Settings:
  - `MOCK`: instant offline presets (including `TACI RAGNO`, GR Supra, Civic, 911, F-150).
  - `GEMINI_API`: sends captured frame + optional notes to a backend proxy or direct Gemini REST API expecting structured JSON, with optional Search grounding and custom valuation API hooks.
- **Garage** tab persisted in `localStorage` with search and status filters.

## Setup & Run

```bash
cd waink-scanner
cp .env.example .env
npm install
npm run dev
```

Build for production:

```bash
npm run typecheck
npm run build
npm run preview
```

## Disclaimer
All used-vehicle valuations are non-binding **estimates**. Lock states default to `LOCKED` (`assumed_locked_default`) and alarm/tracker statuses are factory spec priors (`ESTIMATED_PRIOR`), **not** live RF, lock, or sensor telemetry.
