import { convertFromUsd, SAMPLE_PRESETS } from '../data/presets';
import type { AlarmPrior, AppSettings, ScanResult, TrackerPrior, VehicleIdentification } from '../types/scan';
import { lookupSecurityPrior } from './securityPriorService';
import { valuationService } from './valuationService';

export interface ScanRequest {
  imageDataUrl?: string;
  presetId?: string;
  notes?: string;
  settings: AppSettings;
}

interface RawGeminiPayload {
  make?: string;
  model?: string;
  trimGuess?: string;
  yearMin?: number;
  yearMax?: number;
  confidence?: number;
  usedValueLowUsd?: number;
  usedValueMedianUsd?: number;
  usedValueHighUsd?: number;
  alarmPrior?: AlarmPrior;
  trackerPrior?: TrackerPrior;
  securityNotes?: string[];
}

function makeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `scan_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function extractBase64Payload(dataUrl: string): { mimeType: string; data: string } {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match || !match[1] || !match[2]) {
    throw new Error('Captured frame is not a valid base64 image.');
  }
  return { mimeType: match[1], data: match[2] };
}

function parseJsonFromText(text: string): RawGeminiPayload {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced?.[1]?.trim() ?? text.trim();
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('Model response did not contain valid JSON.');
  }
  return JSON.parse(candidate.slice(start, end + 1)) as RawGeminiPayload;
}

function sanitizePrior(value: string | undefined): AlarmPrior | undefined {
  if (value === 'PROBABLE' || value === 'POSSIBLE' || value === 'UNKNOWN') return value;
  return undefined;
}

async function callGeminiVision(
  imageDataUrl: string,
  notes: string | undefined,
  settings: AppSettings
): Promise<RawGeminiPayload> {
  // Option A: Server-side proxy endpoint (keeps API keys off client)
  if (settings.scanProxyUrl.trim()) {
    const proxyRes = await fetch(settings.scanProxyUrl.trim(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        imageDataUrl,
        notes,
        currency: settings.currency,
        enableSearchGrounding: settings.enableSearchGrounding,
      }),
    });
    if (!proxyRes.ok) {
      throw new Error(`Scan proxy returned HTTP ${proxyRes.status}.`);
    }
    return (await proxyRes.json()) as RawGeminiPayload;
  }

  // Option B: Direct Gemini REST API call for local testing
  const apiKey = settings.geminiApiKey.trim();
  if (!apiKey) {
    throw new Error('No Gemini API key or proxy URL configured. Add one in Settings or switch to MOCK mode.');
  }

  if (imageDataUrl.startsWith('data:image/svg+xml')) {
    throw new Error('Upload a real JPEG/PNG/WebP vehicle photo or use the live camera for GEMINI_API mode.');
  }

  const { mimeType, data } = extractBase64Payload(imageDataUrl);
  const model = settings.geminiModel.trim() || 'gemini-2.5-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const prompt = [
    'Identify the primary vehicle visible in this image.',
    'Return ONLY a single JSON object with keys:',
    '{ "make": string, "model": string, "trimGuess": string, "yearMin": number, "yearMax": number, "confidence": number (0-100),',
    '  "usedValueLowUsd": number, "usedValueMedianUsd": number, "usedValueHighUsd": number,',
    '  "alarmPrior": "PROBABLE" | "POSSIBLE" | "UNKNOWN",',
    '  "trackerPrior": "PROBABLE" | "POSSIBLE" | "UNKNOWN",',
    '  "securityNotes": string[] }',
    'Base alarmPrior and trackerPrior strictly on typical factory specs for that model year/trim (never claim live sensor detection).',
    notes ? `User notes: ${notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const body: Record<string, unknown> = {
    contents: [
      {
        parts: [{ text: prompt }, { inlineData: { mimeType, data } }],
      },
    ],
    generationConfig: {
      temperature: 0.2,
      ...(settings.enableSearchGrounding ? {} : { responseMimeType: 'application/json' }),
    },
  };

  if (settings.enableSearchGrounding) {
    body.tools = [{ google_search: {} }];
  }

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Gemini API error (${res.status}): ${errText.slice(0, 140) || 'request failed'}`);
  }

  const json = (await res.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };
  const text = json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('\n') ?? '';
  if (!text) {
    throw new Error('Gemini API returned an empty response.');
  }
  return parseJsonFromText(text);
}

/**
 * Main orchestrator:
 * Vision ID -> Used-value lookup (valuationService) -> Alarm/Tracker prior lookup (securityPriorService)
 */
export async function runVehicleScan(request: ScanRequest): Promise<ScanResult> {
  const { settings, notes, imageDataUrl } = request;

  // 1) MOCK mode: instant offline preset result
  if (settings.mode === 'MOCK') {
    await new Promise((resolve) => setTimeout(resolve, 680));
    const preset =
      SAMPLE_PRESETS.find((p) => p.id === request.presetId) ??
      SAMPLE_PRESETS[Math.floor(Math.random() * SAMPLE_PRESETS.length)] ??
      SAMPLE_PRESETS[0]!;

    const security = lookupSecurityPrior({
      make: preset.result.vehicle.make,
      model: preset.result.vehicle.model,
      trimGuess: preset.result.vehicle.trimGuess,
      yearMin: preset.result.vehicle.yearMin,
      yearMax: preset.result.vehicle.yearMax,
    });

    return {
      id: makeId(),
      timestamp: new Date().toISOString(),
      thumbnailDataUrl: imageDataUrl ?? preset.imageUrl,
      notes: notes?.trim() || undefined,
      vehicle: { ...preset.result.vehicle },
      valuation: {
        currency: settings.currency,
        low: convertFromUsd(preset.result.valuation.low, settings.currency),
        median: convertFromUsd(preset.result.valuation.median, settings.currency),
        high: convertFromUsd(preset.result.valuation.high, settings.currency),
        source: 'mock_preset',
        disclaimer: preset.result.valuation.disclaimer,
      },
      security: {
        ...preset.result.security,
        lockStatus: 'LOCKED',
        lockSource: 'assumed_locked_default',
        alarmPrior: security.alarmPrior,
        trackerPrior: security.trackerPrior,
        alarmNotes: preset.result.security.alarmNotes,
        trackerNotes: preset.result.security.trackerNotes,
      },
    };
  }

  // 2) GEMINI_API mode: Vision ID -> valuationService -> securityPriorService
  if (!imageDataUrl) {
    throw new Error('No frame captured. Start the camera or upload a photo before scanning.');
  }

  const raw = await callGeminiVision(imageDataUrl, notes, settings);
  const yearMin = typeof raw.yearMin === 'number' && raw.yearMin > 1900 ? Math.round(raw.yearMin) : 2018;
  const yearMax = typeof raw.yearMax === 'number' && raw.yearMax >= yearMin ? Math.round(raw.yearMax) : yearMin;

  const vehicle: VehicleIdentification = {
    make: raw.make?.trim() || 'Unknown',
    model: raw.model?.trim() || 'Vehicle',
    trimGuess: raw.trimGuess?.trim() || undefined,
    yearMin,
    yearMax,
    confidence: Math.max(0, Math.min(100, Math.round(raw.confidence ?? 65))),
  };

  const valuation = await valuationService.lookup(vehicle, {
    currency: settings.currency,
    valuationApiUrl: settings.valuationApiUrl.trim() || undefined,
    geminiValuationHint: raw.usedValueMedianUsd
      ? {
          lowUsd: raw.usedValueLowUsd,
          medianUsd: raw.usedValueMedianUsd,
          highUsd: raw.usedValueHighUsd,
          source: settings.enableSearchGrounding ? 'web_search_estimate' : 'web_search_estimate',
        }
      : undefined,
  });

  const security = lookupSecurityPrior({
    make: vehicle.make,
    model: vehicle.model,
    trimGuess: vehicle.trimGuess,
    yearMin: vehicle.yearMin,
    yearMax: vehicle.yearMax,
    useWebPrior: true,
    webHint: {
      alarmPrior: sanitizePrior(raw.alarmPrior),
      trackerPrior: sanitizePrior(raw.trackerPrior),
      notes: Array.isArray(raw.securityNotes) ? raw.securityNotes.filter((n) => typeof n === 'string') : undefined,
    },
  });

  return {
    id: makeId(),
    timestamp: new Date().toISOString(),
    thumbnailDataUrl: imageDataUrl,
    notes: notes?.trim() || undefined,
    vehicle,
    valuation,
    security,
  };
}
