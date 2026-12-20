import { convertFromUsd } from '../data/presets';
import type { CurrencyCode, ScanResult, VehicleIdentification } from '../types/scan';

export interface ValuationLookupOptions {
  currency: CurrencyCode;
  valuationApiUrl?: string;
  geminiValuationHint?: {
    lowUsd?: number;
    medianUsd?: number;
    highUsd?: number;
    source?: 'web_search_estimate' | 'valuation_api';
  };
}

export interface ValuationAdapter {
  lookup(vehicle: VehicleIdentification, options: ValuationLookupOptions): Promise<ScanResult['valuation']>;
}

const REFERENCE_BASE_USD: Array<{ pattern: RegExp; low: number; median: number; high: number }> = [
  { pattern: /taci.*ragno/i, low: 14500, median: 21800, high: 31500 },
  { pattern: /supra/i, low: 43500, median: 51200, high: 59800 },
  { pattern: /porsche.*911/i, low: 88000, median: 108500, high: 134000 },
  { pattern: /civic/i, low: 16200, median: 20400, high: 25600 },
  { pattern: /f-?150/i, low: 27900, median: 36500, high: 47200 },
  { pattern: /mustang/i, low: 21000, median: 31000, high: 44000 },
  { pattern: /corvette/i, low: 48000, median: 62000, high: 79000 },
  { pattern: /miata|mx-?5/i, low: 18500, median: 25000, high: 33500 },
  { pattern: /tesla.*3/i, low: 19500, median: 25500, high: 33000 },
  { pattern: /tesla.*y/i, low: 24500, median: 31500, high: 40500 },
  { pattern: /bmw.*m3|m4/i, low: 42000, median: 58000, high: 78000 },
];

function estimateFallbackUsd(vehicle: VehicleIdentification): { low: number; median: number; high: number } {
  const fullName = `${vehicle.make} ${vehicle.model}`;
  const match = REFERENCE_BASE_USD.find((entry) => entry.pattern.test(fullName));
  if (match) {
    return { low: match.low, median: match.median, high: match.high };
  }

  // Rough era-based used-market heuristic when no external valuation API is configured
  const avgYear = (vehicle.yearMin + vehicle.yearMax) / 2;
  if (avgYear >= 2022) return { low: 26000, median: 34000, high: 46000 };
  if (avgYear >= 2017) return { low: 17000, median: 24000, high: 34000 };
  if (avgYear >= 2010) return { low: 9500, median: 14500, high: 22000 };
  if (avgYear >= 1998) return { low: 5500, median: 10500, high: 19000 };
  return { low: 7000, median: 14000, high: 28000 };
}

/**
 * Valuation service adapter:
 * 1. If a custom `valuationApiUrl` is configured, calls POST { make, model, trimGuess, yearMin, yearMax, currency }.
 * 2. Else if Gemini Search grounding returned comps (`geminiValuationHint`), converts and uses them.
 * 3. Otherwise falls back cleanly to a local reference estimate labeled as `mock_preset`.
 */
export const valuationService: ValuationAdapter = {
  async lookup(vehicle, options) {
    if (options.valuationApiUrl) {
      try {
        const res = await fetch(options.valuationApiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            make: vehicle.make,
            model: vehicle.model,
            trimGuess: vehicle.trimGuess,
            yearMin: vehicle.yearMin,
            yearMax: vehicle.yearMax,
            currency: options.currency,
          }),
        });

        if (res.ok) {
          const data = (await res.json()) as {
            low?: number;
            median?: number;
            high?: number;
            currency?: string;
            disclaimer?: string;
          };
          if (typeof data.low === 'number' && typeof data.median === 'number' && typeof data.high === 'number') {
            return {
              currency: data.currency ?? options.currency,
              low: Math.round(data.low),
              median: Math.round(data.median),
              high: Math.round(data.high),
              source: 'valuation_api',
              disclaimer:
                data.disclaimer ?? 'Estimated used-market range from valuation API. Not a binding appraisal.',
            };
          }
        }
      } catch {
        // Fall through cleanly to Search hint or mock estimate
      }
    }

    const hint = options.geminiValuationHint;
    if (hint && typeof hint.medianUsd === 'number' && hint.medianUsd > 0) {
      const lowUsd = hint.lowUsd && hint.lowUsd > 0 ? hint.lowUsd : Math.round(hint.medianUsd * 0.82);
      const highUsd = hint.highUsd && hint.highUsd > 0 ? hint.highUsd : Math.round(hint.medianUsd * 1.22);
      return {
        currency: options.currency,
        low: convertFromUsd(lowUsd, options.currency),
        median: convertFromUsd(hint.medianUsd, options.currency),
        high: convertFromUsd(highUsd, options.currency),
        source: hint.source ?? 'web_search_estimate',
        disclaimer:
          'Estimated used-market comps via AI / Search grounding. Verify trim, mileage, and condition locally.',
      };
    }

    const fallback = estimateFallbackUsd(vehicle);
    return {
      currency: options.currency,
      low: convertFromUsd(fallback.low, options.currency),
      median: convertFromUsd(fallback.median, options.currency),
      high: convertFromUsd(fallback.high, options.currency),
      source: 'mock_preset',
      disclaimer: 'Estimated used-market range (reference fallback). Configure a comps API or Search grounding for live data.',
    };
  },
};
