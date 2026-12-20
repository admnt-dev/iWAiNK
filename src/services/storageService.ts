import type { AppSettings, CurrencyCode, ScanResult } from '../types/scan';

const GARAGE_KEY = 'waink.garage.v1';
const SETTINGS_KEY = 'waink.settings.v1';

export const DEFAULT_SETTINGS: AppSettings = {
  mode: 'MOCK',
  currency: 'USD',
  enableSearchGrounding: import.meta.env.VITE_ENABLE_SEARCH_GROUNDING === 'true',
  geminiApiKey: import.meta.env.VITE_GEMINI_API_KEY ?? '',
  geminiModel: import.meta.env.VITE_GEMINI_MODEL ?? 'gemini-2.5-flash',
  scanProxyUrl: import.meta.env.VITE_SCAN_PROXY_URL ?? '',
  valuationApiUrl: import.meta.env.VITE_VALUATION_API_URL ?? '',
  showReticleGrid: true,
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      currency: (parsed.currency ?? DEFAULT_SETTINGS.currency) as CurrencyCode,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore quota errors in private browsing modes
  }
}

export function loadGarage(): ScanResult[] {
  try {
    const raw = localStorage.getItem(GARAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as ScanResult[]) : [];
  } catch {
    return [];
  }
}

export function saveGarage(items: ScanResult[]): void {
  try {
    localStorage.setItem(GARAGE_KEY, JSON.stringify(items));
  } catch {
    // Fallback without heavy thumbnails if storage quota is tight
    try {
      const stripped = items.map(({ thumbnailDataUrl: _thumb, ...rest }) => rest);
      localStorage.setItem(GARAGE_KEY, JSON.stringify(stripped));
    } catch {
      // Ignore unrecoverable storage errors
    }
  }
}
