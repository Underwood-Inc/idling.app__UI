import {
  detectRadioStreamFormat,
  getRadioStreamPlaybackKind,
  radioStreamFormatRequiresResolution,
} from './radioStreamFormatCatalog';
import {
  RadioStreamResolutionError,
  playlistFetchUsesAppProxy,
  browserPlaylistRequestUrl,
  resolveRadioStreamUrl,
} from './resolveRadioStreamUrl';
import { fetchRadioBackgroundSameOrigin } from './radioSameOriginFetchGate';
import { radioSameOriginPlaylistProxyPath } from './radioSameOriginSlotCatalog';
import type { RadioSameOriginFetchInit } from './radioSameOriginFetchGate';
import type { ProbeRadioStreamOptions, ProbeRadioStreamResult } from './radioStreamProbe.types';

/** Catalog reachability checks run in the visitor's browser only — not on the app server. */

const DEFAULT_PROBE_TIMEOUT_MS = 2000;

function abortOnSignal(controller: AbortController, signal?: AbortSignal): () => void {
  if (!signal) {
    return () => {};
  }
  if (signal.aborted) {
    controller.abort();
    return () => {};
  }
  const onAbort = () => {
    controller.abort();
  };
  signal.addEventListener('abort', onAbort, { once: true });
  return () => {
    signal.removeEventListener('abort', onAbort);
  };
}

async function fetchPlaylistTextForProbe(
  url: string,
  timeoutMs: number,
  signal?: AbortSignal
): Promise<string> {
  const requestUrl = playlistFetchUsesAppProxy(typeof window !== 'undefined', process.env.VITEST)
    ? browserPlaylistRequestUrl(url)
    : url;
  const controller = new AbortController();
  const detachAbort = abortOnSignal(controller, signal);
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const init: RadioSameOriginFetchInit = {
      signal: controller.signal,
      credentials: 'same-origin',
      headers: {
        Accept: 'application/vnd.apple.mpegurl, audio/x-mpegurl, audio/mpegurl, */*',
        'X-Background-Request': 'true',
      },
    };
    const response = radioSameOriginPlaylistProxyPath(requestUrl)
      ? await fetchRadioBackgroundSameOrigin(requestUrl, init)
      : await globalThis.fetch(requestUrl, init);

    if (!response.ok) {
      throw new RadioStreamResolutionError(`Playlist fetch failed (${response.status}).`);
    }

    return response.text();
  } finally {
    clearTimeout(timer);
    detachAbort();
  }
}

function isDefinitivePlaylistProbeFailure(message: string): boolean {
  return /parse|redirect|did not contain/i.test(message);
}

async function probeHlsManifestUrl(
  url: string,
  timeoutMs: number,
  signal?: AbortSignal
): Promise<ProbeRadioStreamResult> {
  const controller = new AbortController();
  const detachAbort = abortOnSignal(controller, signal);
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await globalThis.fetch(url, {
      method: 'GET',
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        Accept: 'application/vnd.apple.mpegurl, application/x-mpegURL, */*',
      },
    });

    const dead = catalogProbeFailureFromHttpStatus(response.status);
    if (dead) {
      return dead;
    }

    if (!response.ok) {
      return { ok: true };
    }

    const manifest = await response.text();
    if (manifest.includes('#EXTM3U')) {
      return { ok: true };
    }

    return { ok: false, reason: 'Response is not a valid HLS manifest.' };
  } catch {
    if (signal?.aborted) {
      return { ok: false, reason: 'aborted' };
    }

    return { ok: true };
  } finally {
    clearTimeout(timer);
    detachAbort();
  }
}

function cancelProbeResponseBody(response: Response): void {
  void response.body?.cancel?.();
}

function catalogProbeFailureFromHttpStatus(status: number): ProbeRadioStreamResult | null {
  if (status === 404 || status === 410) {
    return { ok: false, reason: `HTTP ${status}` };
  }

  return null;
}

/**
 * Catalog reachability for Icecast/direct URLs. Fetch + drop the body immediately
 * so probes never occupy HTMLAudioElement slots or hold encoder sessions open.
 * 404/410 = unreachable. CORS, network, timeout, and other HTTP = available
 * (none of those prove the encoder is dead, and Audio CORS errors were
 * disabling stations in the picker).
 */
export async function probeDirectStreamUrl(
  url: string,
  timeoutMs: number,
  signal?: AbortSignal
): Promise<ProbeRadioStreamResult> {
  if (signal?.aborted) {
    return { ok: false, reason: 'aborted' };
  }

  const controller = new AbortController();
  const detachAbort = abortOnSignal(controller, signal);
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await globalThis.fetch(url, {
      method: 'GET',
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        Accept: 'audio/*, application/octet-stream, */*',
      },
    });

    cancelProbeResponseBody(response);

    const dead = catalogProbeFailureFromHttpStatus(response.status);
    if (dead) {
      return dead;
    }

    return { ok: true };
  } catch {
    if (signal?.aborted) {
      return { ok: false, reason: 'aborted' };
    }

    return { ok: true };
  } finally {
    clearTimeout(timer);
    detachAbort();
  }
}

async function probeResolvedStreamUrl(
  url: string,
  timeoutMs: number,
  signal?: AbortSignal
): Promise<ProbeRadioStreamResult> {
  const playbackKind = getRadioStreamPlaybackKind(detectRadioStreamFormat(url));

  if (playbackKind === 'hls') {
    return probeHlsManifestUrl(url, timeoutMs, signal);
  }

  return probeDirectStreamUrl(url, timeoutMs, signal);
}

/**
 * Catalog check on radio mount. Direct streams and HLS use fetch (no Audio,
 * no OCE). 404/410 and empty playlists are unreachable. CORS, network, and
 * timer elapsed stay available — timeout is not proof the encoder is dead.
 * Playback still uses CORS Audio for EQ.
 */
export async function probeRadioStreamInBrowser(
  url: string,
  options: ProbeRadioStreamOptions = {}
): Promise<ProbeRadioStreamResult> {
  if (options.signal?.aborted) {
    return { ok: false, reason: 'aborted' };
  }

  const timeoutMs = options.timeoutMs ?? DEFAULT_PROBE_TIMEOUT_MS;
  const formatId = detectRadioStreamFormat(url);

  if (!radioStreamFormatRequiresResolution(formatId)) {
    return probeResolvedStreamUrl(url, timeoutMs, options.signal);
  }

  try {
    const resolved = await resolveRadioStreamUrl({
      url,
      fetchText: (playlistUrl) => fetchPlaylistTextForProbe(playlistUrl, timeoutMs, options.signal),
    });

    if (!resolved.sourceUrl) {
      return { ok: false, reason: 'Could not parse playlist.' };
    }

    return probeResolvedStreamUrl(resolved.sourceUrl, timeoutMs, options.signal);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Stream resolution failed';
    if (error instanceof RadioStreamResolutionError && isDefinitivePlaylistProbeFailure(message)) {
      return { ok: false, reason: message };
    }

    return { ok: true };
  }
}
