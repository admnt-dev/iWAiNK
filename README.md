# iWAiNK

Mobile-first fan/parody vehicle scanner web app built with **React + TypeScript + Vite + Tailwind CSS**. Inspired by stylized in-game HUD overlays — contains **no** Rockstar Games logos, trademarks, or copyrighted GTA assets.

## Features
- **Works on any car** in `GEMINI_API` mode (live camera or uploaded photo), plus 5 instant offline presets in `MOCK` mode (`TACI RAGNO`, GR Supra, Civic, 911, F-150)
- **Live Camera Viewfinder** (`getUserMedia`) with desktop/offline **Upload Photo** fallback
- **Tactical HUD Overlay** with corner brackets, reticle, scanline sweep, and circular **`WAiNK IT`** trigger
- **Slide-Up Telemetry Card**
  - Dark header with Make, Model, Trim/Year/Confidence %, and watermarked geometric **brand emblem** (custom vector for popular makes, geometric monogram shield fallback for any other make)
  - Frosted rows for **ACCESS** (`LOCKED` default + manual override), **SECURITY** (`ESTIMATED_PRIOR`), and **TRACKER** (`ESTIMATED_PRIOR`)
  - Expandable used-market estimate (`low / median / high` + `USD/EUR/GBP/JPY` toggle)
- **Two Scan Modes** (in Settings):
  - `MOCK` — instant offline presets, no API key needed
  - `GEMINI_API` — sends captured frame + optional notes to a backend proxy or Gemini REST API for structured JSON (optional Search grounding & valuation API hook)
- **Garage** tab persisted in `localStorage` with search & filters

## Run Locally (Web / Desktop)
```bash
git clone https://github.com/admnt-dev/iWAiNK.git
cd iWAiNK
cp .env.example .env
npm install
npm run dev
```
Open the URL shown in your terminal (usually `http://localhost:5173`).

## Host on the Web (Free)
Because it's a static Vite app, anyone can deploy it in a minute on **Vercel** or **Netlify**:
1. Import `admnt-dev/iWAiNK`
2. Build command: `npm run build`
3. Output directory: `dist`

*(Optional: set `VITE_SCAN_PROXY_URL` or `VITE_GEMINI_API_KEY` as environment variables if you want `GEMINI_API` mode preconfigured.)*

## Use on Android
- **Easiest (Recommended):** Open the deployed **HTTPS** link in Chrome on Android (mobile browsers require **HTTPS** for live camera access). Tap **⋮ → Add to Home screen** to launch it full-screen like an app.
- **Same Wi-Fi (Dev):** Run `npm run dev` on your laptop and open the `Network:` IP shown in your terminal (note: Android Chrome may block live camera on plain `http://`, so use **Upload Photo** or deploy to HTTPS for live camera).
- **Standalone APK (Optional):** Wrap the built `dist/` folder with [Capacitor](https://capacitorjs.com/) (`npm i @capacitor/core @capacitor/cli @capacitor/android && npx cap add android && npx cap open android`).

## Disclaimer
iWAiNK is a parody UI for entertainment and learning. All used-vehicle valuations are non-binding **estimates**. Lock states default to `LOCKED` (`assumed_locked_default`) and alarm/tracker statuses are factory spec priors (`ESTIMATED_PRIOR`), **not** live RF, lock, or sensor telemetry.
