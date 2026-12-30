import {
  buildRadioStationProbeCatalog,
  LOCAL_DEV_RADIO_STATIONS,
} from './radioStationCatalog';
import type {
  RadioStationAvailabilityState,
  RadioStationCatalog,
  RadioStationProbeFailure,
  RadioStationProbeResult,
} from './radioPlayer.types';
import {
  delay,
  mapWithConcurrency,
  RADIO_PROBE_CONCURRENCY,
  RADIO_PROBE_MAX_RETRIES,
  RADIO_PROBE_RETRY_DELAY_MS,
} from './probeConcurrency';
import { getRadioRequestScheduler } from './getRadioRequestScheduler';
import type { RadioRequestScheduler } from './radioRequestScheduler.types';
import { probeRadioStreamInBrowser } from './radioStreamProbe';
import type { ProbeRadioStreamOptions, ProbeRadioStreamResult } from './radioStreamProbe.types';

/** Station catalog reachability is probed in the browser only — never from `src/app/api`. */

export { LOCAL_DEV_RADIO_STATIONS };

export interface ProbeRadioStationsOptions {
  timeoutMs?: number;
  includeLocalDevFallbacks?: boolean;
  concurrency?: number;
  maxRetries?: number;
}

const DEFAULT_PROBE_TIMEOUT_MS = 2000;

type ProbeStreamFn = (
  url: string,
  options?: ProbeRadioStreamOptions
) => Promise<ProbeRadioStreamResult>;

interface ProbeStationAttemptSuccess {
  ok: true;
}

interface ProbeStationAttemptFailure {
  ok: false;
  reason: string;
}

type ProbeStationAttemptResult = ProbeStationAttemptSuccess | ProbeStationAttemptFailure;

export interface ProbeRadioStationCatalogOptions {
  timeoutMs?: number;
  concurrency?: number;
  maxRetries?: number;
  probeStream: ProbeStreamFn;
}

export interface RunStationAvailabilityChecksOptions {
  timeoutMs?: number;
  concurrency?: number;
  maxRetries?: number;
  probeStream?: ProbeStreamFn;
  scheduler?: RadioRequestScheduler;
  /** Do not open a second connection to the station that is already playing. */
  skipStationName?: () => string | null;
  onUpdate: (update: RadioStationAvailabilityState) => void;
}

export interface StationAvailabilityProbeRun {
  stop: () => void;
  /** Pause catalog probes and drop in-flight checks so user playback can start immediately. */
  suspendForUserPlayback: () => void;
  resumeAfterUserPlayback: () => void;
  /** Stop a queued or in-flight probe for this station (UI may stay pending until proved). */
  withdrawQueuedStationProbe: (stationName: string) => void;
  affirmStationAvailable: (stationName: string, url: string) => void;
}

/** Map a server or browser probe result into availability rows for one catalog slice. */
export function mapRadioStationProbeResultToAvailability(
  catalog: RadioStationCatalog,
  result: RadioStationProbeResult
): Record<string, RadioStationAvailabilityState> {
  const nextMap: Record<string, RadioStationAvailabilityState> = {};

  Object.entries(result.available).forEach(([name, url]) => {
    if (catalog[name]) {
      nextMap[name] = { name, url, status: 'available' };
    }
  });

  result.failures.forEach(({ name, url, reason }) => {
    if (catalog[name]) {
      nextMap[name] = { name, url, status: 'unreachable', reason };
    }
  });

  Object.keys(catalog).forEach((name) => {
    if (!nextMap[name]) {
      nextMap[name] = {
        name,
        url: catalog[name]!,
        status: 'unreachable',
        reason: 'No probe result',
      };
    }
  });

  return nextMap;
}

export function createInitialStationAvailabilityMap(
  catalog: RadioStationCatalog
): Record<string, RadioStationAvailabilityState> {
  const availability: Record<string, RadioStationAvailabilityState> = {};

  Object.entries(catalog).forEach(([name, url]) => {
    availability[name] = { name, url, status: 'pending' };
  });

  return availability;
}

/** Playing audio is proof the station is available — never overwrite it as unreachable. */
export function mergeStationAvailabilityUpdate(
  current: Record<string, RadioStationAvailabilityState>,
  update: RadioStationAvailabilityState,
  playingStationName: string | null
): Record<string, RadioStationAvailabilityState> {
  if (update.status === 'unreachable' && playingStationName === update.name) {
    const existing = current[update.name];
    if (existing && existing.status !== 'unreachable') {
      return current;
    }

    return {
      ...current,
      [update.name]: { name: update.name, url: update.url, status: 'available' },
    };
  }

  if (update.status === 'unreachable' && current[update.name]?.status === 'available') {
    return current;
  }

  return {
    ...current,
    [update.name]: update,
  };
}

export interface SyncStationAvailabilityWithCatalogResult {
  nextMap: Record<string, RadioStationAvailabilityState>;
  catalogToProbe: RadioStationCatalog;
}

/** Keep availability in sync with the station catalog; only new or URL-changed rows need probing. */
export function syncStationAvailabilityWithCatalog(
  current: Record<string, RadioStationAvailabilityState>,
  mergedCatalog: RadioStationCatalog
): SyncStationAvailabilityWithCatalogResult {
  const nextMap: Record<string, RadioStationAvailabilityState> = { ...current };
  const catalogToProbe: RadioStationCatalog = {};

  Object.entries(mergedCatalog).forEach(([name, url]) => {
    const existing = nextMap[name];
    if (!existing || existing.url !== url) {
      nextMap[name] = { name, url, status: 'pending' };
      catalogToProbe[name] = url;
      return;
    }

    if (existing.status === 'pending') {
      catalogToProbe[name] = url;
    }
  });

  Object.keys(nextMap).forEach((name) => {
    if (!mergedCatalog[name]) {
      delete nextMap[name];
    }
  });

  return { nextMap, catalogToProbe };
}

async function probeSingleStationWithRetry(
  url: string,
  timeoutMs: number,
  maxRetries: number,
  probeStream: ProbeStreamFn,
  signal?: AbortSignal
): Promise<ProbeStationAttemptResult> {
  let lastReason = 'Stream failed to load';

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    if (signal?.aborted) {
      return { ok: false, reason: 'aborted' };
    }

    const result = await probeStream(url, { timeoutMs, signal });

    if (result.ok) {
      return { ok: true };
    }

    lastReason = result.reason ?? 'Stream failed to load';

    if (attempt === maxRetries) {
      return { ok: false, reason: lastReason };
    }

    await delay(RADIO_PROBE_RETRY_DELAY_MS * (attempt + 1));
  }

  return { ok: false, reason: lastReason };
}

function linkProbeAbortSignal(parent: AbortSignal | undefined, child: AbortController): AbortSignal {
  if (!parent) {
    return child.signal;
  }

  if (parent.aborted) {
    child.abort();
  } else {
    parent.addEventListener('abort', () => child.abort(), { once: true });
  }

  return child.signal;
}

async function probeStationCatalogEntries(
  entries: [string, string][],
  options: {
    timeoutMs: number;
    concurrency: number;
    maxRetries: number;
    probeStream: ProbeStreamFn;
    cancelled: () => boolean;
    skipStationName?: () => string | null;
    signal?: AbortSignal;
    withdrawnStationNames: Set<string>;
    stationAbortControllers: Map<string, AbortController>;
    isUserPlaybackSuspended: () => boolean;
    scheduler: RadioRequestScheduler;
    onUpdate: (update: RadioStationAvailabilityState) => void;
    markPending?: boolean;
  }
): Promise<Map<string, string>> {
  const failures = new Map<string, string>();

  if (options.markPending) {
    entries.forEach(([name, url]) => {
      if (!options.cancelled() && !options.withdrawnStationNames.has(name)) {
        options.onUpdate({ name, url, status: 'pending' });
      }
    });
  }

  await mapWithConcurrency(entries, options.concurrency, async ([name, url]) => {
    while (options.isUserPlaybackSuspended() && !options.cancelled()) {
      await delay(32);
    }

    if (options.cancelled() || options.withdrawnStationNames.has(name)) {
      return;
    }

    if (options.skipStationName?.() === name) {
      options.onUpdate({
        name,
        url,
        status: 'available',
      });
      return;
    }

    const stationAbort = new AbortController();
    options.stationAbortControllers.set(name, stationAbort);
    const stationSignal = linkProbeAbortSignal(options.signal, stationAbort);

    try {
      await options.scheduler.schedule({
        id: `radio:probe:${name}`,
        priority: 'background',
        signal: stationSignal,
        run: async (signal) => {
          const result = await probeSingleStationWithRetry(
            url,
            options.timeoutMs,
            options.maxRetries,
            options.probeStream,
            signal
          );

          if (options.cancelled() || options.withdrawnStationNames.has(name)) {
            return;
          }

          if (signal.aborted || (!result.ok && result.reason === 'aborted')) {
            throw new DOMException('The operation was aborted.', 'AbortError');
          }

          if (!result.ok) {
            failures.set(name, url);
            options.onUpdate({
              name,
              url,
              status: 'unreachable',
              reason: result.reason,
            });
            return;
          }

          options.onUpdate({
            name,
            url,
            status: 'available',
          });
        },
      });
    } catch {
      /* preempt / cancel — row may stay pending */
    } finally {
      options.stationAbortControllers.delete(name);
    }
  });

  return failures;
}

export async function probeRadioStationCatalog(
  catalog: RadioStationCatalog,
  options: ProbeRadioStationCatalogOptions
): Promise<RadioStationProbeResult> {
  const entries = Object.entries(catalog);
  if (entries.length === 0) {
    return { available: {}, failures: [] };
  }

  const timeoutMs = options.timeoutMs ?? DEFAULT_PROBE_TIMEOUT_MS;
  const concurrency = options.concurrency ?? RADIO_PROBE_CONCURRENCY;
  const maxRetries = options.maxRetries ?? RADIO_PROBE_MAX_RETRIES;

  const probeResults = await mapWithConcurrency(entries, concurrency, async ([name, url]) => {
    const result = await probeSingleStationWithRetry(
      url,
      timeoutMs,
      maxRetries,
      options.probeStream
    );
    return { name, url, result };
  });

  const available: RadioStationCatalog = {};
  const failures: RadioStationProbeFailure[] = [];

  probeResults.forEach(({ name, url, result }) => {
    if (result.ok) {
      available[name] = url;
      return;
    }

    failures.push({ name, url, reason: result.reason });
  });

  return { available, failures };
}

async function probeRadioStationsInBrowser(
  catalog: RadioStationCatalog,
  options: ProbeRadioStationsOptions = {}
): Promise<RadioStationProbeResult> {
  return probeRadioStationCatalog(catalog, {
    timeoutMs: options.timeoutMs,
    concurrency: options.concurrency,
    maxRetries: options.maxRetries,
    probeStream: probeRadioStreamInBrowser,
  });
}

/** Probe a catalog in the browser only (used for user-added custom sources). */
export async function probeRadioCatalogInBrowser(
  catalog: RadioStationCatalog,
  options: ProbeRadioStationsOptions = {}
): Promise<RadioStationProbeResult> {
  return probeRadioStationsInBrowser(catalog, options);
}

/**
 * Probe stations in the background with a concurrency cap.
 * Publishes `pending` immediately, then per-station `available` / `unreachable` updates.
 */
function createStationAvailabilityProbeRun(
  catalog: RadioStationCatalog,
  options: RunStationAvailabilityChecksOptions,
  markPending: boolean
): StationAvailabilityProbeRun {
  let cancelled = false;
  const controller = new AbortController();
  const entries = Object.entries(catalog);
  const withdrawnStationNames = new Set<string>();
  const stationAbortControllers = new Map<string, AbortController>();
  let userPlaybackSuspended = false;
  const isCancelled = () => cancelled || controller.signal.aborted;

  const timeoutMs = options.timeoutMs ?? DEFAULT_PROBE_TIMEOUT_MS;
  const concurrency = options.concurrency ?? RADIO_PROBE_CONCURRENCY;
  const maxRetries = options.maxRetries ?? RADIO_PROBE_MAX_RETRIES;
  const probeStream = options.probeStream ?? probeRadioStreamInBrowser;
  const scheduler = options.scheduler ?? getRadioRequestScheduler();

  void probeStationCatalogEntries(entries, {
    timeoutMs,
    concurrency,
    maxRetries,
    probeStream,
    cancelled: isCancelled,
    skipStationName: options.skipStationName,
    signal: controller.signal,
    withdrawnStationNames,
    stationAbortControllers,
    isUserPlaybackSuspended: () => userPlaybackSuspended,
    scheduler,
    onUpdate: options.onUpdate,
    markPending,
  });

  const abortAllInFlightProbes = (): void => {
    stationAbortControllers.forEach((stationController) => {
      stationController.abort();
    });
    stationAbortControllers.clear();
  };

  const suspendForUserPlayback = (): void => {
    userPlaybackSuspended = true;
    scheduler.preemptBackground();
    abortAllInFlightProbes();
  };

  const resumeAfterUserPlayback = (): void => {
    userPlaybackSuspended = false;
  };

  const withdrawQueuedStationProbe = (stationName: string): void => {
    withdrawnStationNames.add(stationName);
    stationAbortControllers.get(stationName)?.abort();
  };

  const affirmStationAvailable = (stationName: string, url: string): void => {
    withdrawQueuedStationProbe(stationName);
    if (!isCancelled()) {
      options.onUpdate({ name: stationName, url, status: 'available' });
    }
  };

  return {
    stop: () => {
      cancelled = true;
      controller.abort();
    },
    suspendForUserPlayback,
    resumeAfterUserPlayback,
    withdrawQueuedStationProbe,
    affirmStationAvailable,
  };
}

export function runStationAvailabilityChecks(
  catalog: RadioStationCatalog,
  options: RunStationAvailabilityChecksOptions
): StationAvailabilityProbeRun {
  return createStationAvailabilityProbeRun(catalog, options, true);
}

/** Re-probe a subset of stations (e.g. unreachable rows from the picker). */
export function rerunStationAvailabilityChecks(
  catalog: RadioStationCatalog,
  options: RunStationAvailabilityChecksOptions
): StationAvailabilityProbeRun {
  return createStationAvailabilityProbeRun(catalog, options, true);
}

/** Probe stations in the browser (availability checks are not run on the app server). */
export async function probeRadioStations(
  catalog: RadioStationCatalog,
  options: ProbeRadioStationsOptions = {}
): Promise<RadioStationProbeResult> {
  const timeoutMs = options.timeoutMs ?? DEFAULT_PROBE_TIMEOUT_MS;
  const includeLocalDevFallbacks = options.includeLocalDevFallbacks ?? true;
  const hostname = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
  const stationsToProbe = buildRadioStationProbeCatalog(
    catalog,
    hostname,
    includeLocalDevFallbacks
  );

  return probeRadioStationsInBrowser(stationsToProbe, { ...options, timeoutMs });
}

export function logRadioPlayerUnavailable(failures: RadioStationProbeFailure[]): void {
  console.error(
    '%c IDLING RADIO — PLAYER NOT SHOWN ',
    'background:#8b0000;color:#fff;font-weight:700;padding:6px 10px;border-radius:4px;'
  );
  console.error(
    '[Idling Radio] No stations responded during the availability check. ' +
      'Use the Unreachable filter in the station list to review failed sources.',
    failures
  );
}

