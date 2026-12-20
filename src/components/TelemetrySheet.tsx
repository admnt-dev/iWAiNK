import React, { useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  KeyRound,
  Lock,
  LockOpen,
  HelpCircle,
  ShieldAlert,
  Radio,
  X,
  Info,
} from 'lucide-react';
import { CURRENCY_RATES_FROM_USD, formatMoney } from '../data/presets';
import type { AlarmPrior, CurrencyCode, LockState, ScanResult, TrackerPrior } from '../types/scan';
import { BrandEmblem } from './BrandEmblem';

interface TelemetrySheetProps {
  result: ScanResult;
  currency: CurrencyCode;
  isSaved: boolean;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onOverrideLock: (lockStatus: LockState) => void;
  onSaveToGarage: () => void;
  onClose: () => void;
}

const CURRENCIES: CurrencyCode[] = ['USD', 'EUR', 'GBP', 'JPY'];

function securityLabel(prior: AlarmPrior): string {
  if (prior === 'PROBABLE') return 'PROBABLE';
  if (prior === 'POSSIBLE') return 'POSSIBLE';
  return 'NONE';
}

function trackerLabel(prior: TrackerPrior | undefined): string {
  if (prior === 'PROBABLE') return 'PROBABLE';
  if (prior === 'POSSIBLE') return 'POSSIBLE';
  return 'NONE';
}

function convertBetweenCurrencies(amount: number, from: string, to: CurrencyCode): number {
  const fromCode = (from in CURRENCY_RATES_FROM_USD ? from : 'USD') as CurrencyCode;
  if (fromCode === to) return amount;
  const usd = amount / CURRENCY_RATES_FROM_USD[fromCode];
  const raw = usd * CURRENCY_RATES_FROM_USD[to];
  return to === 'JPY' ? Math.round(raw / 10000) * 10000 : Math.round(raw / 100) * 100;
}

export const TelemetrySheet: React.FC<TelemetrySheetProps> = ({
  result,
  currency,
  isSaved,
  onCurrencyChange,
  onOverrideLock,
  onSaveToGarage,
  onClose,
}) => {
  const [expanded, setExpanded] = useState(true);

  const low = convertBetweenCurrencies(result.valuation.low, result.valuation.currency, currency);
  const median = convertBetweenCurrencies(result.valuation.median, result.valuation.currency, currency);
  const high = convertBetweenCurrencies(result.valuation.high, result.valuation.currency, currency);

  const yearLabel =
    result.vehicle.yearMin === result.vehicle.yearMax
      ? `${result.vehicle.yearMin}`
      : `${result.vehicle.yearMin}–${result.vehicle.yearMax}`;

  const lockCycle: Record<LockState, LockState> = {
    LOCKED: 'UNLOCKED',
    UNLOCKED: 'UNKNOWN',
    UNKNOWN: 'LOCKED',
  };

  return (
    <div className="animate-slideUpCard pointer-events-auto w-full max-w-[420px] mx-auto px-3">
      <div className="rounded-md overflow-hidden shadow-[0_18px_50px_rgba(0,0,0,0.75)] ring-1 ring-white/25">
        {/* DARK HEADER — echoes the screenshot's make / model / right-side watermarked logo */}
        <div className="hud-header-surface relative px-4 pt-3 pb-2.5 overflow-hidden select-none">
          {/* Watermarked brand logo clipped on the right side */}
          <div className="pointer-events-none absolute -right-4 -top-5 bottom-0 w-36 flex items-center justify-center text-white/[0.13]">
            <BrandEmblem make={result.vehicle.make} className="w-32 h-32" />
          </div>

          <div className="relative z-10 flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="font-hud text-[15px] font-semibold tracking-[0.14em] text-zinc-400 uppercase leading-none">
                {result.vehicle.make}
              </div>
              <div className="font-hud text-[30px] font-extrabold tracking-[0.04em] text-white uppercase leading-[1.02] mt-0.5 truncate drop-shadow">
                {result.vehicle.model}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-zinc-300/90 font-mono">
                <span>{yearLabel}</span>
                {result.vehicle.trimGuess && (
                  <>
                    <span className="text-zinc-500">•</span>
                    <span className="truncate max-w-[165px]">{result.vehicle.trimGuess}</span>
                  </>
                )}
                <span className="text-zinc-500">•</span>
                <span className="text-amber-300">{result.vehicle.confidence}% ID</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Dismiss telemetry card"
              className="relative z-20 p-1.5 rounded bg-white/10 hover:bg-white/20 text-zinc-200 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* FROSTED SILVER PLATE — ACCESS / SECURITY / TRACKER rows matching the screenshot */}
        <div className="hud-plate-surface text-white">
          {/* ACCESS ROW */}
          <div className="px-4 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-hud text-[22px] font-bold tracking-[0.06em] uppercase leading-none hud-text-outline">
                ACCESS
              </span>
              <span className="text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-black/35 text-zinc-100">
                {result.security.lockSource === 'manual_override' ? 'MANUAL' : 'ASSUMED'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onOverrideLock(lockCycle[result.security.lockStatus])}
              title="Tap to override lock state for local testing"
              className="flex items-center gap-2.5 group"
            >
              <span className="font-hud text-[22px] font-bold tracking-[0.06em] uppercase leading-none hud-text-outline">
                {result.security.lockStatus}
              </span>
              <span className="w-8 h-8 rounded-full bg-zinc-900 border border-white/25 flex items-center justify-center shadow-md group-active:scale-95 transition">
                {result.security.lockStatus === 'LOCKED' ? (
                  <KeyRound className="w-4 h-4 text-[#ff5a5f] -rotate-45" />
                ) : result.security.lockStatus === 'UNLOCKED' ? (
                  <LockOpen className="w-4 h-4 text-emerald-400" />
                ) : (
                  <HelpCircle className="w-4 h-4 text-zinc-300" />
                )}
              </span>
            </button>
          </div>

          {/* SECURITY ROW */}
          <div className="hud-row-divider px-4 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-hud text-[22px] font-bold tracking-[0.06em] uppercase leading-none hud-text-outline">
                SECURITY
              </span>
              <span className="text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-black/35 text-zinc-100">
                ESTIMATED_PRIOR
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`font-hud text-[22px] font-bold tracking-[0.06em] uppercase leading-none hud-text-outline ${
                  result.security.alarmPrior === 'PROBABLE'
                    ? 'text-amber-200'
                    : result.security.alarmPrior === 'POSSIBLE'
                      ? 'text-sky-100'
                      : 'text-white'
                }`}
              >
                {securityLabel(result.security.alarmPrior)}
              </span>
            </div>
          </div>

          {/* TRACKER ROW */}
          <div className="hud-row-divider px-4 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-hud text-[22px] font-bold tracking-[0.06em] uppercase leading-none hud-text-outline">
                TRACKER
              </span>
              <span className="text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-black/35 text-zinc-100">
                ESTIMATED_PRIOR
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`font-hud text-[22px] font-bold tracking-[0.06em] uppercase leading-none hud-text-outline ${
                  result.security.trackerPrior === 'PROBABLE'
                    ? 'text-amber-200'
                    : result.security.trackerPrior === 'POSSIBLE'
                      ? 'text-sky-100'
                      : 'text-white'
                }`}
              >
                {trackerLabel(result.security.trackerPrior)}
              </span>
            </div>
          </div>
        </div>

        {/* EXPANDABLE LOWER TELEMETRY DRAWER */}
        <div className="bg-[#12141c]/95 backdrop-blur-xl text-zinc-100 border-t border-white/15">
          <div className="px-4 py-2 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                Used Market Est. • {result.valuation.source.replace(/_/g, ' ')}
              </div>
              <div className="font-hud text-[20px] font-bold text-amber-300 leading-tight">
                {formatMoney(median, currency)}
                <span className="ml-2 text-[11px] font-mono font-normal text-zinc-400">
                  ({formatMoney(low, currency)} – {formatMoney(high, currency)})
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="flex items-center gap-1 px-2 py-1 rounded bg-white/10 hover:bg-white/15 text-[11px] font-mono text-zinc-200 shrink-0"
            >
              {expanded ? 'Less' : 'Details'}
              {expanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </button>
          </div>

          {expanded && (
            <div className="px-4 pb-3 pt-1 space-y-2.5 border-t border-white/10 max-h-[235px] overflow-y-auto clean-scroll">
              {/* Currency toggle */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-zinc-400">Valuation currency</span>
                <div className="flex items-center gap-1">
                  {CURRENCIES.map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => onCurrencyChange(code)}
                      className={`px-2 py-0.5 rounded text-[11px] font-mono transition ${
                        currency === code
                          ? 'bg-amber-400 text-zinc-950 font-semibold'
                          : 'bg-white/10 text-zinc-300 hover:bg-white/20'
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>

              {/* Lock override control */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-zinc-400 flex items-center gap-1">
                  <Lock className="w-3 h-3" /> Lock override
                </span>
                <div className="flex items-center gap-1">
                  {(['LOCKED', 'UNLOCKED', 'UNKNOWN'] as LockState[]).map((state) => (
                    <button
                      key={state}
                      type="button"
                      onClick={() => onOverrideLock(state)}
                      className={`px-2 py-0.5 rounded text-[10px] font-mono transition ${
                        result.security.lockStatus === state
                          ? 'bg-zinc-100 text-zinc-950 font-semibold'
                          : 'bg-white/10 text-zinc-300 hover:bg-white/20'
                      }`}
                    >
                      {state}
                    </button>
                  ))}
                </div>
              </div>

              {/* Security & Tracker prior notes */}
              <div className="rounded bg-white/[0.04] border border-white/10 p-2.5 space-y-1.5">
                <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-amber-300/90">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>ESTIMATED_PRIOR • NOT LIVE SENSOR / RF DETECTION</span>
                </div>
                <ul className="space-y-1 text-[11px] text-zinc-300 leading-snug">
                  {result.security.alarmNotes.map((note, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-zinc-500 mt-0.5">•</span>
                      <span>{note}</span>
                    </li>
                  ))}
                  {result.security.trackerNotes?.map((note, idx) => (
                    <li key={`trk-${idx}`} className="flex items-start gap-1.5 text-zinc-300/90">
                      <Radio className="w-3 h-3 text-zinc-400 mt-0.5 shrink-0" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Valuation disclaimer */}
              <p className="flex items-start gap-1.5 text-[10px] text-zinc-400 leading-snug">
                <Info className="w-3 h-3 shrink-0 mt-0.5 text-zinc-500" />
                <span>{result.valuation.disclaimer}</span>
              </p>

              {/* Save to Garage */}
              <button
                type="button"
                onClick={onSaveToGarage}
                className={`w-full py-2 rounded font-hud text-[16px] tracking-[0.08em] uppercase font-bold flex items-center justify-center gap-2 transition ${
                  isSaved
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                    : 'bg-amber-400 hover:bg-amber-300 text-zinc-950'
                }`}
              >
                {isSaved ? (
                  <>
                    <BookmarkCheck className="w-4 h-4" /> Saved to Garage
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4" /> Save to Garage
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
