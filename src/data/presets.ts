import type { CurrencyCode, SamplePreset } from '../types/scan';

export const CURRENCY_RATES_FROM_USD: Record<CurrencyCode, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  JPY: 152,
};

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  JPY: '¥',
};

export function convertFromUsd(amountUsd: number, currency: CurrencyCode): number {
  const rate = CURRENCY_RATES_FROM_USD[currency];
  const raw = amountUsd * rate;
  if (currency === 'JPY') {
    return Math.round(raw / 10000) * 10000;
  }
  return Math.round(raw / 100) * 100;
}

export function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    const sym = CURRENCY_SYMBOLS[currency as CurrencyCode] ?? '$';
    return `${sym}${Math.round(amount).toLocaleString('en-US')}`;
  }
}

/**
 * Generates clean, original SVG vehicle silhouette scene placeholders so offline MOCK
 * mode works immediately without external image dependencies or copyrighted assets.
 */
function buildSampleScene(
  bgTop: string,
  bgBottom: string,
  accent: string,
  bodyColor: string,
  silhouettePath: string,
  label: string
): string {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1200">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${bgTop}" />
        <stop offset="62%" stop-color="${bgBottom}" />
        <stop offset="100%" stop-color="#12141a" />
      </linearGradient>
      <radialGradient id="glow" cx="50%" cy="48%" r="48%">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="900" height="1200" fill="url(#bg)" />
    <ellipse cx="450" cy="610" rx="420" ry="260" fill="url(#glow)" />
    <path d="M0 780 L900 780 L900 1200 L0 1200 Z" fill="#181b22" opacity="0.86" />
    <line x1="0" y1="780" x2="900" y2="780" stroke="${accent}" stroke-opacity="0.25" stroke-width="2" />
    <ellipse cx="450" cy="725" rx="310" ry="26" fill="#000000" opacity="0.52" />
    <g transform="translate(85, 455)">
      <path d="${silhouettePath}" fill="${bodyColor}" stroke="#ffffff" stroke-opacity="0.2" stroke-width="3" />
      <circle cx="170" cy="245" r="54" fill="#111318" stroke="#6d7484" stroke-width="10" />
      <circle cx="170" cy="245" r="24" fill="#2a2f3a" />
      <circle cx="565" cy="245" r="54" fill="#111318" stroke="#6d7484" stroke-width="10" />
      <circle cx="565" cy="245" r="24" fill="#2a2f3a" />
      <path d="M98 152 L145 142 L152 162 L96 170 Z" fill="${accent}" opacity="0.95" />
    </g>
    <text x="450" y="960" text-anchor="middle" fill="#ffffff" fill-opacity="0.18" font-family="sans-serif" font-size="38" font-weight="700" letter-spacing="8">${label}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'taci-ragno',
    label: 'Taci Ragno (1987–1993)',
    subtitle: 'Classic wedge coupe • Minimal factory security',
    accentHex: '#e5484d',
    imageUrl: buildSampleScene(
      '#2c303a',
      '#1d2028',
      '#e5484d',
      '#3a404f',
      'M45 215 L78 168 L225 135 L335 76 L515 76 L628 135 L698 158 L715 210 L690 242 L45 242 Z',
      'TACI RAGNO'
    ),
    result: {
      vehicle: {
        make: 'TACI',
        model: 'Ragno',
        trimGuess: 'S2 Coupe (Parody Sample)',
        yearMin: 1987,
        yearMax: 1993,
        confidence: 92,
      },
      valuation: {
        currency: 'USD',
        low: 14500,
        median: 21800,
        high: 31500,
        source: 'mock_preset',
        disclaimer: 'Estimated used-market range (mock preset). Not a live appraisal or offer.',
      },
      security: {
        lockStatus: 'LOCKED',
        lockSource: 'assumed_locked_default',
        alarmPrior: 'UNKNOWN',
        alarmNotes: [
          'Older pre-1996 model years rarely shipped with factory immobilizers or OEM trackers',
          'ESTIMATED_PRIOR only — not live RF, alarm, or lock sensor detection',
        ],
        trackerPrior: 'UNKNOWN',
        trackerNotes: ['No OEM connected telematics on era-typical trim (spec prior only)'],
        source: 'mock_preset',
      },
    },
  },
  {
    id: 'toyota-gr-supra',
    label: 'Toyota GR Supra (2020–2024)',
    subtitle: 'Modern sports coupe • Factory alarm & telematics prior',
    accentHex: '#f5b942',
    imageUrl: buildSampleScene(
      '#2d2720',
      '#1a1c24',
      '#f5b942',
      '#464a58',
      'M42 220 L88 150 L270 112 L385 68 L535 72 L640 132 L706 165 L716 218 L688 242 L42 242 Z',
      'GR SUPRA'
    ),
    result: {
      vehicle: {
        make: 'Toyota',
        model: 'GR Supra',
        trimGuess: '3.0 Premium',
        yearMin: 2020,
        yearMax: 2024,
        confidence: 94,
      },
      valuation: {
        currency: 'USD',
        low: 43500,
        median: 51200,
        high: 59800,
        source: 'mock_preset',
        disclaimer: 'Estimated used-market range (mock preset). Verify with local comps.',
      },
      security: {
        lockStatus: 'LOCKED',
        lockSource: 'assumed_locked_default',
        alarmPrior: 'PROBABLE',
        alarmNotes: [
          'Modern factory engine immobilizer & perimeter alarm standard on trim',
          'ESTIMATED_PRIOR only — not live RF, alarm, or lock sensor detection',
        ],
        trackerPrior: 'PROBABLE',
        trackerNotes: ['Connected telematics / SOS module standard on 2020+ trims (spec prior)'],
        source: 'mock_preset',
      },
    },
  },
  {
    id: 'honda-civic-si',
    label: 'Honda Civic (2016–2021)',
    subtitle: 'Compact sedan • Immobilizer common, alarm trim-dependent',
    accentHex: '#3b82f6',
    imageUrl: buildSampleScene(
      '#1b2638',
      '#131823',
      '#3b82f6',
      '#414c61',
      'M52 220 L78 164 L198 134 L305 78 L490 78 L602 134 L692 152 L704 214 L676 242 L52 242 Z',
      'CIVIC'
    ),
    result: {
      vehicle: {
        make: 'Honda',
        model: 'Civic',
        trimGuess: 'Si / Touring',
        yearMin: 2016,
        yearMax: 2021,
        confidence: 88,
      },
      valuation: {
        currency: 'USD',
        low: 16200,
        median: 20400,
        high: 25600,
        source: 'mock_preset',
        disclaimer: 'Estimated used-market range (mock preset). Mileage & condition vary.',
      },
      security: {
        lockStatus: 'LOCKED',
        lockSource: 'assumed_locked_default',
        alarmPrior: 'POSSIBLE',
        alarmNotes: [
          'Factory transponder immobilizer standard; perimeter alarm varies by trim/region',
          'ESTIMATED_PRIOR only — not live RF, alarm, or lock sensor detection',
        ],
        trackerPrior: 'POSSIBLE',
        trackerNotes: ['Connected vehicle telemetry depends on upper trim & active subscription'],
        source: 'mock_preset',
      },
    },
  },
  {
    id: 'porsche-911-t',
    label: 'Porsche 911 (2017–2023)',
    subtitle: 'Performance coupe • High anti-theft & tracker prior',
    accentHex: '#10b981',
    imageUrl: buildSampleScene(
      '#182b27',
      '#12191d',
      '#10b981',
      '#3c4a48',
      'M40 222 L82 158 L220 130 L322 72 L472 68 L585 128 L698 160 L710 218 L680 242 L40 242 Z',
      '911 CARRERA'
    ),
    result: {
      vehicle: {
        make: 'Porsche',
        model: '911',
        trimGuess: 'Carrera / Carrera S',
        yearMin: 2017,
        yearMax: 2023,
        confidence: 91,
      },
      valuation: {
        currency: 'USD',
        low: 88000,
        median: 108500,
        high: 134000,
        source: 'mock_preset',
        disclaimer: 'Estimated used-market range (mock preset). Option packs shift comps heavily.',
      },
      security: {
        lockStatus: 'LOCKED',
        lockSource: 'assumed_locked_default',
        alarmPrior: 'PROBABLE',
        alarmNotes: [
          'Ultrasonic interior monitoring, tilt sensor, and coded immobilizer typical',
          'ESTIMATED_PRIOR only — not live RF, alarm, or lock sensor detection',
        ],
        trackerPrior: 'PROBABLE',
        trackerNotes: ['Factory vehicle tracking module common in this segment (spec prior)'],
        source: 'mock_preset',
      },
    },
  },
  {
    id: 'ford-f150',
    label: 'Ford F-150 (2018–2023)',
    subtitle: 'Full-size pickup • Trim-dependent alarm & connected module',
    accentHex: '#94a3b8',
    imageUrl: buildSampleScene(
      '#242730',
      '#171920',
      '#94a3b8',
      '#474e5c',
      'M48 220 L58 148 L225 144 L298 68 L508 68 L538 140 L706 144 L710 220 L682 242 L48 242 Z',
      'F-150'
    ),
    result: {
      vehicle: {
        make: 'Ford',
        model: 'F-150',
        trimGuess: 'XLT / Lariat Crew Cab',
        yearMin: 2018,
        yearMax: 2023,
        confidence: 86,
      },
      valuation: {
        currency: 'USD',
        low: 27900,
        median: 36500,
        high: 47200,
        source: 'mock_preset',
        disclaimer: 'Estimated used-market range (mock preset). Drivetrain/cab affects value.',
      },
      security: {
        lockStatus: 'LOCKED',
        lockSource: 'assumed_locked_default',
        alarmPrior: 'POSSIBLE',
        alarmNotes: [
          'Passive anti-theft immobilizer common; perimeter/intrusion alarm on higher trims',
          'ESTIMATED_PRIOR only — not live RF, alarm, or lock sensor detection',
        ],
        trackerPrior: 'PROBABLE',
        trackerNotes: ['Embedded cellular modem commonly fitted on 2019+ North American trims'],
        source: 'mock_preset',
      },
    },
  },
];
