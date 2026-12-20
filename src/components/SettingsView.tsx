import React from 'react';
import { Eye, EyeOff, Globe, KeyRound, ShieldCheck, Sparkles, WifiOff } from 'lucide-react';
import type { AppSettings, CurrencyCode, ScanMode } from '../types/scan';

interface SettingsViewProps {
  settings: AppSettings;
  onChange: (next: AppSettings) => void;
}

const CURRENCIES: CurrencyCode[] = ['USD', 'EUR', 'GBP', 'JPY'];

export const SettingsView: React.FC<SettingsViewProps> = ({ settings, onChange }) => {
  const [showKey, setShowKey] = React.useState(false);

  const update = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    onChange({ ...settings, [key]: value });
  };

  const modes: Array<{ id: ScanMode; title: string; desc: string; icon: React.ReactNode }> = [
    {
      id: 'MOCK',
      title: 'MOCK (Offline Presets)',
      desc: 'Instant sample scans including TACI RAGNO. No API key required.',
      icon: <WifiOff className="w-4 h-4" />,
    },
    {
      id: 'GEMINI_API',
      title: 'GEMINI_API (Live Vision)',
      desc: 'Sends captured frame + notes to proxy or Gemini REST API for structured JSON.',
      icon: <Sparkles className="w-4 h-4" />,
    },
  ];

  return (
    <div className="h-full w-full flex flex-col bg-[#0c0d13] text-zinc-100 pb-[72px]">
      <div className="safe-pt px-4 pt-3 pb-3 border-b border-white/10 bg-[#12141d]">
        <h1 className="font-hud text-[26px] font-extrabold tracking-[0.06em] uppercase leading-none">
          Settings
        </h1>
        <p className="text-[11px] font-mono text-zinc-400 mt-1">
          Scan pipeline, valuation hooks & HUD display
        </p>
      </div>

      <div className="flex-1 overflow-y-auto clean-scroll p-4 space-y-5 max-w-xl w-full mx-auto">
        {/* Scan Mode */}
        <section className="space-y-2">
          <h2 className="text-[11px] font-mono uppercase tracking-[0.16em] text-zinc-400">
            Scan Mode
          </h2>
          <div className="grid gap-2">
            {modes.map((m) => {
              const active = settings.mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => update('mode', m.id)}
                  className={`text-left p-3 rounded-lg border transition flex items-start gap-3 ${
                    active
                      ? 'bg-amber-400/15 border-amber-400 text-white'
                      : 'bg-[#151722] border-white/10 text-zinc-300 hover:border-white/25'
                  }`}
                >
                  <div
                    className={`p-2 rounded-md ${
                      active ? 'bg-amber-400 text-zinc-950' : 'bg-white/10 text-zinc-300'
                    }`}
                  >
                    {m.icon}
                  </div>
                  <div>
                    <div className="font-semibold text-sm">{m.title}</div>
                    <div className="text-xs text-zinc-400 mt-0.5">{m.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Currency & HUD options */}
        <section className="space-y-3 rounded-lg border border-white/10 bg-[#151722] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm text-zinc-200">Display currency</span>
            <div className="flex items-center gap-1">
              {CURRENCIES.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => update('currency', code)}
                  className={`px-2.5 py-1 rounded text-[11px] font-mono transition ${
                    settings.currency === code
                      ? 'bg-amber-400 text-zinc-950 font-semibold'
                      : 'bg-white/10 text-zinc-300 hover:bg-white/20'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
            <span className="text-sm text-zinc-200">Viewfinder optical grid</span>
            <button
              type="button"
              onClick={() => update('showReticleGrid', !settings.showReticleGrid)}
              className={`px-3 py-1 rounded-full text-[11px] font-mono transition ${
                settings.showReticleGrid
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                  : 'bg-white/10 text-zinc-400 border border-white/10'
              }`}
            >
              {settings.showReticleGrid ? 'ON' : 'OFF'}
            </button>
          </div>
        </section>

        {/* GEMINI_API Config */}
        <section className="space-y-3 rounded-lg border border-white/10 bg-[#151722] p-3.5">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-300">
            <KeyRound className="w-3.5 h-3.5" />
            <span>Gemini API & External Hooks</span>
          </div>

          <label className="block space-y-1">
            <span className="text-xs text-zinc-400">
              Backend proxy URL (recommended — keeps API keys server-side)
            </span>
            <input
              type="url"
              value={settings.scanProxyUrl}
              onChange={(e) => update('scanProxyUrl', e.target.value)}
              placeholder="https://your-api.example.com/api/scan"
              className="w-full px-3 py-2 rounded bg-black/45 border border-white/15 text-xs font-mono text-white placeholder:text-zinc-600 outline-none focus:border-amber-400/70"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs text-zinc-400">
              Gemini API Key (direct local testing only)
            </span>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={settings.geminiApiKey}
                onChange={(e) => update('geminiApiKey', e.target.value)}
                placeholder="AIza..."
                className="w-full pl-3 pr-9 py-2 rounded bg-black/45 border border-white/15 text-xs font-mono text-white placeholder:text-zinc-600 outline-none focus:border-amber-400/70"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label="Toggle API key visibility"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </label>

          <label className="block space-y-1">
            <span className="text-xs text-zinc-400">Model ID</span>
            <input
              type="text"
              value={settings.geminiModel}
              onChange={(e) => update('geminiModel', e.target.value)}
              placeholder="gemini-2.5-flash"
              className="w-full px-3 py-2 rounded bg-black/45 border border-white/15 text-xs font-mono text-white placeholder:text-zinc-600 outline-none focus:border-amber-400/70"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs text-zinc-400 flex items-center gap-1">
              <Globe className="w-3 h-3" /> Optional Valuation Comps API URL
            </span>
            <input
              type="url"
              value={settings.valuationApiUrl}
              onChange={(e) => update('valuationApiUrl', e.target.value)}
              placeholder="https://your-api.example.com/api/valuation"
              className="w-full px-3 py-2 rounded bg-black/45 border border-white/15 text-xs font-mono text-white placeholder:text-zinc-600 outline-none focus:border-amber-400/70"
            />
          </label>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
            <div>
              <div className="text-sm text-zinc-200">Google Search grounding</div>
              <div className="text-[11px] text-zinc-400">
                Attach Search tool for used-market comps & factory spec priors
              </div>
            </div>
            <button
              type="button"
              onClick={() => update('enableSearchGrounding', !settings.enableSearchGrounding)}
              className={`px-3 py-1 rounded-full text-[11px] font-mono shrink-0 transition ${
                settings.enableSearchGrounding
                  ? 'bg-amber-400 text-zinc-950 font-semibold'
                  : 'bg-white/10 text-zinc-400 border border-white/10'
              }`}
            >
              {settings.enableSearchGrounding ? 'ON' : 'OFF'}
            </button>
          </div>
        </section>

        {/* Disclaimer footer */}
        <footer className="rounded-lg border border-white/10 bg-white/[0.03] p-3.5 text-[11px] text-zinc-400 leading-relaxed space-y-1.5">
          <div className="flex items-center gap-1.5 text-zinc-200 font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Parody & Telemetry Disclaimer</span>
          </div>
          <p>
            iWAiNK is an independent fan/parody UI built for educational and entertainment purposes. It contains no
            Rockstar Games logos, trademarks, or copyrighted assets.
          </p>
          <p>
            All used-vehicle valuations are non-binding estimates. Lock states default to <code className="text-zinc-200">LOCKED</code>{' '}
            (<code className="text-zinc-200">assumed_locked_default</code>) and alarm/tracker statuses are factory spec
            priors (<code className="text-zinc-200">ESTIMATED_PRIOR</code>), never live RF, lock, or sensor telemetry.
          </p>
        </footer>
      </div>
    </div>
  );
};
