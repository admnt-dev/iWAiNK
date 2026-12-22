# sukyan

sukayan is a Mobile-first parody vehicle scanner web app built with **React + TypeScript + Vite + Tailwind CSS**. Inspired by stylized in-game HUD overlays — contains **no** Rockstar Games logos, trademarks, or copyrighted GTA assets.

## Live App

**[Open sukyan](https://www.google.com/search?q=https://admnt-dev.github.io/iWAiNK/)** *(works on Web & Android)* - BROKEN AT THE MOMENT. JUST RUN LOCALLY

## How to Scan Real Vehicles (Cars, Bikes, Trucks)

sukayan starts in **`MOCK` mode** (5 offline sample presets) so anyone can preview the HUD right away. To scan **any real vehicle**:

1. Get a free API key from [Google AI Studio](https://aistudio.google.com/apikey)
2. Open the **Settings** tab in sukyan
3. Switch **Scan Mode** from `MOCK` to **`GEMINI_API`**
4. Paste your key into **Gemini API Key** *(stored only in your browser's `localStorage` — never uploaded to GitHub)*
5. Set **Model ID** to **`gemini-3.5-flash-lite`** *(recommended — fast, abt 1–3s for a scan)*

* `gemini-4-hydrogen` works too, just slower (20–40s) due to extra reasoning

6. Go back to **Scanner** and tap **`WAiNK IT`**

> **Tip:** Keep **Google Search grounding** `OFF` for the fastest scans; turn it `ON` if you want web-grounded pricing checks (slightly slower).

## Features

* **Works on any car** in `GEMINI_API` mode (live camera or uploaded photo), plus 5 instant offline presets in `MOCK` mode (`TACI RAGNO`, GR Supra, Civic, 911, F-150)
* **Live Camera Viewfinder** (`getUserMedia`) with desktop/offline **Upload Photo** fallback
* **Tactical HUD Overlay** with corner brackets, reticle, scanline sweep, and circular **`WAiNK IT`** trigger
* **Slide-Up Telemetry Card**
* Dark header with Make, Model, Trim/Year/Confidence %, and watermarked geometric **brand emblem** (custom vector for popular makes, geometric monogram shield fallback for any other make)
* Frosted rows for **ACCESS** (`LOCKED` default + manual override), **SECURITY** (`ESTIMATED_PRIOR`), and **TRACKER** (`ESTIMATED_PRIOR`)
* Expandable used-market estimate (`low / median / high` + `USD/EUR/GBP/JPY` toggle)


* **Two Scan Modes** (in Settings):
* `MOCK` — instant offline presets, no API key needed
* `GEMINI_API` — sends captured frame + optional notes to a backend proxy or Gemini REST API for structured JSON (optional Search grounding & valuation API hook)


* **Garage** tab persisted in `localStorage` with search & filters

## Run Locally (Web / Desktop)

```bash
git clone https://github.com/admnt-dev/sukayan.git
cd sukyan
cp .env.example .env
npm install
npm run dev

```

## Use on Android

* **Easiest (Recommended):** Open the deployed **HTTPS** link in Chrome on Android (mobile browsers require **HTTPS** for live camera access). Tap **⋮ → Add to Home screen** to launch it full-screen like an app.
* **Same Wi-Fi (Dev):** Run `npm run dev` on your laptop and open the `Network:` IP shown in your terminal (note: Android Chrome may block live camera on plain `http://`, so use **Upload Photo** or deploy to HTTPS for live camera).
* **Standalone APK (Optional):** Wrap the built `dist/` folder with [Capacitor](https://capacitorjs.com/) (`npm i @capacitor/core @capacitor/cli @capacitor/android && npx cap add android && npx cap open android`).

## Disclaimer

sukayan is a parody UI for entertainment and learning. All used-vehicle valuations are non-binding **estimates**. Lock states default to `LOCKED` (`assumed_locked_default`) and alarm/tracker statuses are factory spec priors (`ESTIMATED_PRIOR`), **not** live RF, lock, or sensor telemetry.
