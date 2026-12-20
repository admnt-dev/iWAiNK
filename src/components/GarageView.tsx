import React, { useMemo, useState } from 'react';
import { Car, KeyRound, LockOpen, Search, Trash2, X } from 'lucide-react';
import { CURRENCY_RATES_FROM_USD, formatMoney } from '../data/presets';
import type { CurrencyCode, LockState, ScanResult } from '../types/scan';
import { BrandEmblem } from './BrandEmblem';
import { TelemetrySheet } from './TelemetrySheet';

interface GarageViewProps {
  items: ScanResult[];
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onUpdateItem: (item: ScanResult) => void;
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
}

type FilterKey = 'ALL' | 'LOCKED' | 'UNLOCKED' | 'PROBABLE' | 'UNKNOWN';

function convertAmount(amount: number, from: string, to: CurrencyCode): number {
  const fromCode = (from in CURRENCY_RATES_FROM_USD ? from : 'USD') as CurrencyCode;
  if (fromCode === to) return amount;
  const usd = amount / CURRENCY_RATES_FROM_USD[fromCode];
  const raw = usd * CURRENCY_RATES_FROM_USD[to];
  return to === 'JPY' ? Math.round(raw / 10000) * 10000 : Math.round(raw / 100) * 100;
}

export const GarageView: React.FC<GarageViewProps> = ({
  items,
  currency,
  onCurrencyChange,
  onUpdateItem,
  onDeleteItem,
  onClearAll,
}) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterKey>('ALL');
  const [activeId, setActiveId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (filter === 'LOCKED' && item.security.lockStatus !== 'LOCKED') return false;
      if (filter === 'UNLOCKED' && item.security.lockStatus !== 'UNLOCKED') return false;
      if (filter === 'PROBABLE' && item.security.alarmPrior !== 'PROBABLE') return false;
      if (filter === 'UNKNOWN' && item.security.alarmPrior !== 'UNKNOWN') return false;
      if (!q) return true;
      const haystack = `${item.vehicle.make} ${item.vehicle.model} ${item.vehicle.trimGuess ?? ''} ${item.notes ?? ''}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [items, query, filter]);

  const activeItem = activeId ? items.find((i) => i.id === activeId) ?? null : null;

  const handleOverrideLock = (lockStatus: LockState) => {
    if (!activeItem) return;
    onUpdateItem({
      ...activeItem,
      security: {
        ...activeItem.security,
        lockStatus,
        lockSource: 'manual_override',
      },
    });
  };

  return (
    <div className="relative h-full w-full flex flex-col bg-[#0c0d13] text-zinc-100 pb-[72px]">
      {/* Header */}
      <div className="safe-pt px-4 pt-3 pb-3 border-b border-white/10 bg-[#12141d]">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="font-hud text-[26px] font-extrabold tracking-[0.06em] uppercase leading-none">
              Garage
            </h1>
            <p className="text-[11px] font-mono text-zinc-400 mt-1">
              {items.length} saved scan{items.length === 1 ? '' : 's'} • Stored locally
            </p>
          </div>
          {items.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="px-2.5 py-1.5 rounded bg-red-500/15 hover:bg-red-500/25 border border-red-400/30 text-[11px] font-mono text-red-200 transition"
            >
              Clear All
            </button>
          )}
        </div>

        {/* Search input */}
        <div className="mt-3 relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search make, model, trim, or notes…"
            className="w-full pl-9 pr-8 py-2 rounded-md bg-black/40 border border-white/15 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-amber-400/70"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter pills */}
        <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {(['ALL', 'LOCKED', 'UNLOCKED', 'PROBABLE', 'UNKNOWN'] as FilterKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider border transition ${
                filter === key
                  ? 'bg-amber-400 text-zinc-950 border-amber-300 font-semibold'
                  : 'bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10'
              }`}
            >
              {key === 'PROBABLE' ? 'Alarm: Probable' : key === 'UNKNOWN' ? 'Alarm: None/Unk' : key}
            </button>
          ))}
        </div>
      </div>

      {/* Saved vehicle list */}
      <div className="flex-1 overflow-y-auto clean-scroll p-3 space-y-2.5">
        {filtered.length === 0 ? (
          <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center px-6">
            <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-3">
              <Car className="w-6 h-6 text-zinc-500" />
            </div>
            <p className="font-hud text-xl tracking-wide uppercase text-zinc-300">
              {items.length === 0 ? 'Garage is empty' : 'No matching scans'}
            </p>
            <p className="text-xs text-zinc-500 mt-1 max-w-xs">
              {items.length === 0
                ? 'Head to the Scanner tab, tap the WAiNK IT circle, and save vehicles here.'
                : 'Try clearing your search query or switching filter pills.'}
            </p>
          </div>
        ) : (
          filtered.map((item) => {
            const median = convertAmount(item.valuation.median, item.valuation.currency, currency);
            return (
              <div
                key={item.id}
                onClick={() => setActiveId(item.id)}
                className="cursor-pointer rounded-md overflow-hidden border border-white/15 bg-[#151722] hover:border-amber-400/50 transition"
              >
                <div className="hud-header-surface relative px-3.5 py-2.5 overflow-hidden flex items-center justify-between gap-3">
                  <div className="pointer-events-none absolute -right-2 -top-3 bottom-0 w-24 flex items-center justify-center text-white/[0.1]">
                    <BrandEmblem make={item.vehicle.make} className="w-20 h-20" />
                  </div>
                  <div className="relative z-10 min-w-0">
                    <div className="font-hud text-[12px] tracking-[0.14em] uppercase text-zinc-400 leading-none">
                      {item.vehicle.make}
                    </div>
                    <div className="font-hud text-[22px] font-extrabold tracking-[0.04em] uppercase text-white leading-tight truncate">
                      {item.vehicle.model}
                    </div>
                    <div className="text-[11px] font-mono text-zinc-400 mt-0.5">
                      {item.vehicle.yearMin}–{item.vehicle.yearMax} • Est.{' '}
                      <span className="text-amber-300 font-semibold">{formatMoney(median, currency)}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteItem(item.id);
                    }}
                    aria-label="Delete saved scan"
                    className="relative z-20 p-2 rounded bg-black/35 hover:bg-red-500/30 text-zinc-300 hover:text-red-200 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="px-3.5 py-2 flex items-center justify-between gap-2 text-[10px] font-mono bg-[#12141c]">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/10 text-zinc-100">
                      {item.security.lockStatus === 'LOCKED' ? (
                        <KeyRound className="w-3 h-3 text-[#ff5a5f]" />
                      ) : (
                        <LockOpen className="w-3 h-3 text-emerald-400" />
                      )}
                      {item.security.lockStatus}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-white/5 text-zinc-300">
                      SEC: {item.security.alarmPrior === 'UNKNOWN' ? 'NONE' : item.security.alarmPrior}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-white/5 text-zinc-300">
                      TRK: {(item.security.trackerPrior ?? 'UNKNOWN') === 'UNKNOWN' ? 'NONE' : item.security.trackerPrior}
                    </span>
                  </div>
                  <span className="text-zinc-500">
                    {new Date(item.timestamp).toLocaleDateString()}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Inspection modal reusing TelemetrySheet */}
      {activeItem && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end justify-center pb-[76px]">
          <TelemetrySheet
            result={activeItem}
            currency={currency}
            isSaved
            onCurrencyChange={onCurrencyChange}
            onOverrideLock={handleOverrideLock}
            onSaveToGarage={() => setActiveId(null)}
            onClose={() => setActiveId(null)}
          />
        </div>
      )}
    </div>
  );
};
