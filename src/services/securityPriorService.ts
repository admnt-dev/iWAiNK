import type { AlarmPrior, ScanResult, TrackerPrior } from '../types/scan';

export interface SecurityPriorQuery {
  make: string;
  model: string;
  trimGuess?: string;
  yearMin: number;
  yearMax: number;
  webHint?: {
    alarmPrior?: AlarmPrior;
    trackerPrior?: TrackerPrior;
    notes?: string[];
  };
  useWebPrior?: boolean;
}

const priorCache = new Map<string, ScanResult['security']>();

const PREMIUM_MAKES =
  /porsche|bmw|mercedes|benz|audi|lexus|jaguar|land rover|volvo|tesla|rivian|lucid|maserati|ferrari|lamborghini|mclaren|aston|bentley|rolls|genesis|acura|infiniti/i;

function cacheKey(query: SecurityPriorQuery): string {
  return [
    query.make.trim().toLowerCase(),
    query.model.trim().toLowerCase(),
    query.yearMin,
    query.yearMax,
    query.useWebPrior ? 'web' : 'local',
  ].join('|');
}

/**
 * Looks up and caches factory alarm, immobilizer, and connected tracker priors
 * for (make, model, yearMin, yearMax).
 *
 * Always defaults `lockStatus` to `'LOCKED'` (`lockSource: 'assumed_locked_default'`)
 * because this fan/parody HUD cannot inspect physical locks, RF signals, or live sensors.
 */
export function lookupSecurityPrior(query: SecurityPriorQuery): ScanResult['security'] {
  const key = cacheKey(query);
  if (!query.webHint) {
    const cached = priorCache.get(key);
    if (cached) {
      return { ...cached, alarmNotes: [...cached.alarmNotes] };
    }
  }

  const avgYear = (query.yearMin + query.yearMax) / 2;
  const isPremium = PREMIUM_MAKES.test(query.make);

  let alarmPrior: AlarmPrior = 'UNKNOWN';
  let trackerPrior: TrackerPrior = 'UNKNOWN';
  const alarmNotes: string[] = [];
  const trackerNotes: string[] = [];

  if (query.webHint?.alarmPrior) {
    alarmPrior = query.webHint.alarmPrior;
    trackerPrior = query.webHint.trackerPrior ?? (avgYear >= 2019 ? 'PROBABLE' : avgYear >= 2013 ? 'POSSIBLE' : 'UNKNOWN');
    if (query.webHint.notes?.length) {
      alarmNotes.push(...query.webHint.notes);
    }
  } else if (avgYear < 1996) {
    // Classic/older models rarely shipped with factory immobilizers or OEM trackers
    alarmPrior = 'UNKNOWN';
    trackerPrior = 'UNKNOWN';
    alarmNotes.push('Pre-1996 model years rarely included factory immobilizers or perimeter alarms');
    trackerNotes.push('No OEM telematics/tracker expected on older era-typical trims');
  } else if (avgYear < 2008) {
    alarmPrior = isPremium ? 'PROBABLE' : 'POSSIBLE';
    trackerPrior = 'UNKNOWN';
    alarmNotes.push(
      isPremium
        ? 'Transponder immobilizer & factory alarm common on luxury trims of this era'
        : 'Factory immobilizer became common, but perimeter alarm varied by trim'
    );
    trackerNotes.push('OEM connected trackers were rare prior to 2008');
  } else if (avgYear < 2018) {
    alarmPrior = isPremium ? 'PROBABLE' : 'POSSIBLE';
    trackerPrior = isPremium ? 'PROBABLE' : 'POSSIBLE';
    alarmNotes.push(
      isPremium
        ? 'Factory perimeter alarm, tilt sensor, and coded immobilizer typical on trim'
        : 'Engine immobilizer standard; audible alarm often trim- or package-dependent'
    );
    trackerNotes.push('Connected telematics varies by trim tier and active OEM subscription');
  } else {
    alarmPrior = 'PROBABLE';
    trackerPrior = 'PROBABLE';
    alarmNotes.push('Modern factory immobilizer & perimeter alarm commonly fitted on 2018+ models');
    trackerNotes.push('Embedded cellular telematics / SOS module standard on most recent trims');
  }

  alarmNotes.push('ESTIMATED_PRIOR only — not live RF, alarm, or lock sensor detection');

  const result: ScanResult['security'] = {
    lockStatus: 'LOCKED',
    lockSource: 'assumed_locked_default',
    alarmPrior,
    alarmNotes,
    trackerPrior,
    trackerNotes,
    source: query.useWebPrior || query.webHint ? 'web_spec_prior' : 'mock_preset',
  };

  priorCache.set(key, result);
  return result;
}
