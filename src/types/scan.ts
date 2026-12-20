export type LockState = 'LOCKED' | 'UNLOCKED' | 'UNKNOWN';
export type AlarmPrior = 'PROBABLE' | 'POSSIBLE' | 'UNKNOWN';
export type TrackerPrior = 'PROBABLE' | 'POSSIBLE' | 'UNKNOWN';
export type ScanMode = 'MOCK' | 'GEMINI_API';
export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'JPY';
export type AppTab = 'scanner' | 'garage' | 'settings';

export interface ScanResult {
  id: string;
  timestamp: string;
  thumbnailDataUrl?: string;
  notes?: string;
  vehicle: {
    make: string;
    model: string;
    trimGuess?: string;
    yearMin: number;
    yearMax: number;
    confidence: number; // 0..100
  };
  valuation: {
    currency: string;
    low: number;
    median: number;
    high: number;
    source: 'web_search_estimate' | 'valuation_api' | 'mock_preset';
    disclaimer: string;
  };
  security: {
    lockStatus: LockState;
    lockSource: 'assumed_locked_default' | 'manual_override';
    alarmPrior: AlarmPrior;
    alarmNotes: string[]; // e.g. ["Factory immobilizer common on trim", "Web/spec prior only"]
    trackerPrior?: TrackerPrior;
    trackerNotes?: string[];
    source: 'web_spec_prior' | 'mock_preset';
  };
}

export interface AppSettings {
  mode: ScanMode;
  currency: CurrencyCode;
  enableSearchGrounding: boolean;
  geminiApiKey: string;
  geminiModel: string;
  scanProxyUrl: string;
  valuationApiUrl: string;
  showReticleGrid: boolean;
}

export interface VehicleIdentification {
  make: string;
  model: string;
  trimGuess?: string;
  yearMin: number;
  yearMax: number;
  confidence: number;
}

export interface SamplePreset {
  id: string;
  label: string;
  subtitle: string;
  imageUrl: string;
  accentHex: string;
  result: Omit<ScanResult, 'id' | 'timestamp' | 'thumbnailDataUrl'>;
}
