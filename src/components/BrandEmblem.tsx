import React from 'react';

interface BrandEmblemProps {
  make: string;
  className?: string;
}

/**
 * Original geometric brand emblems for the watermarked logo slot on the right side
 * of the HUD card header (matching the screenshot's aesthetic without using copyrighted
 * Rockstar/GTA assets or official trademarked badge bitmaps).
 */
export const BrandEmblem: React.FC<BrandEmblemProps> = ({ make, className = '' }) => {
  const key = make.trim().toLowerCase();

  // Parody "TACI" shield emblem echoing a stylized geometric insect/wing motif
  if (key.includes('taci')) {
    return (
      <svg viewBox="0 0 100 100" fill="none" className={className} aria-label={`${make} emblem`}>
        <path
          d="M50 8 L88 22 C88 58 72 82 50 94 C28 82 12 58 12 22 Z"
          stroke="currentColor"
          strokeWidth="4"
          strokeOpacity="0.9"
        />
        <path
          d="M50 18 L50 82 M50 32 L26 24 M50 32 L74 24 M50 48 L20 42 M50 48 L80 42 M50 64 L30 66 M50 64 L70 66"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <ellipse cx="50" cy="48" rx="9" ry="18" stroke="currentColor" strokeWidth="3.2" />
      </svg>
    );
  }

  if (key.includes('toyota')) {
    return (
      <svg viewBox="0 0 100 100" fill="none" className={className} aria-label="Toyota style emblem">
        <ellipse cx="50" cy="50" rx="42" ry="28" stroke="currentColor" strokeWidth="5" />
        <ellipse cx="50" cy="50" rx="14" ry="27" stroke="currentColor" strokeWidth="4.5" />
        <ellipse cx="50" cy="36" rx="28" ry="11" stroke="currentColor" strokeWidth="4.5" />
      </svg>
    );
  }

  if (key.includes('honda')) {
    return (
      <svg viewBox="0 0 100 100" fill="none" className={className} aria-label="Honda style emblem">
        <rect x="14" y="16" width="72" height="68" rx="18" stroke="currentColor" strokeWidth="5" />
        <path
          d="M32 28 L37 72 M68 28 L63 72 M34 52 L66 52"
          stroke="currentColor"
          strokeWidth="7"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (key.includes('porsche')) {
    return (
      <svg viewBox="0 0 100 100" fill="none" className={className} aria-label="Porsche style crest">
        <path
          d="M50 8 L86 18 C86 58 72 80 50 94 C28 80 14 58 14 18 Z"
          stroke="currentColor"
          strokeWidth="4.5"
        />
        <line x1="16" y1="48" x2="84" y2="48" stroke="currentColor" strokeWidth="3.5" />
        <line x1="50" y1="10" x2="50" y2="90" stroke="currentColor" strokeWidth="3.5" />
        <path d="M26 28 L42 28 M26 36 L42 36 M58 62 L74 62 M58 70 L74 70" stroke="currentColor" strokeWidth="3.5" />
      </svg>
    );
  }

  if (key.includes('ford')) {
    return (
      <svg viewBox="0 0 100 100" fill="none" className={className} aria-label="Ford style emblem">
        <ellipse cx="50" cy="50" rx="44" ry="24" stroke="currentColor" strokeWidth="5" />
        <ellipse cx="50" cy="50" rx="36" ry="17" stroke="currentColor" strokeWidth="2.5" strokeOpacity="0.65" />
        <text
          x="50"
          y="58"
          textAnchor="middle"
          fill="currentColor"
          fontSize="24"
          fontWeight="800"
          fontStyle="italic"
          fontFamily="Georgia, serif"
        >
          F
        </text>
      </svg>
    );
  }

  if (key.includes('bmw')) {
    return (
      <svg viewBox="0 0 100 100" fill="none" className={className} aria-label="BMW style roundel">
        <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="5" />
        <circle cx="50" cy="50" r="24" stroke="currentColor" strokeWidth="3.5" />
        <path d="M50 26 L50 50 L26 50 A24 24 0 0 1 50 26 Z" fill="currentColor" fillOpacity="0.45" />
        <path d="M50 74 L50 50 L74 50 A24 24 0 0 1 50 74 Z" fill="currentColor" fillOpacity="0.45" />
      </svg>
    );
  }

  if (key.includes('mercedes') || key.includes('benz')) {
    return (
      <svg viewBox="0 0 100 100" fill="none" className={className} aria-label="Mercedes style star">
        <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="5" />
        <path d="M50 12 L50 50 M50 50 L17 70 M50 50 L83 70" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      </svg>
    );
  }

  if (key.includes('audi')) {
    return (
      <svg viewBox="0 0 100 100" fill="none" className={className} aria-label="Audi style rings">
        <circle cx="24" cy="50" r="14" stroke="currentColor" strokeWidth="4" />
        <circle cx="42" cy="50" r="14" stroke="currentColor" strokeWidth="4" />
        <circle cx="60" cy="50" r="14" stroke="currentColor" strokeWidth="4" />
        <circle cx="78" cy="50" r="14" stroke="currentColor" strokeWidth="4" />
      </svg>
    );
  }

  // Generic crisp geometric monogram shield for any other detected make
  const initials = make
    .trim()
    .split(/\s+/)
    .map((p) => p[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase() || '??';

  return (
    <svg viewBox="0 0 100 100" fill="none" className={className} aria-label={`${make} emblem`}>
      <path
        d="M50 8 L88 26 L88 64 L50 92 L12 64 L12 26 Z"
        stroke="currentColor"
        strokeWidth="4.5"
      />
      <path
        d="M50 18 L79 31 L79 60 L50 81 L21 60 L21 31 Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeOpacity="0.55"
      />
      <text
        x="50"
        y="59"
        textAnchor="middle"
        fill="currentColor"
        fontSize="28"
        fontWeight="800"
        fontFamily="Barlow Condensed, sans-serif"
        letterSpacing="2"
      >
        {initials}
      </text>
    </svg>
  );
};
