import {
  detectRadioStreamFormat,
  radioStreamFormatRequiresResolution,
} from './radioStreamFormatCatalog';
import {
  RadioStreamResolutionError,
  playlistFetchUsesAppProxy,
  browserPlaylistRequestUrl,
  resolveRadioStreamUrl,
} from './resolveRadioStreamUrl';
import type { ProbeRadioStreamOptions, ProbeRadioStreamResult } from './radioStreamProbe.types';

/** Catalog reachability checks run in the visitor's browser only — not on the app server. */

const DEFAULT_PROBE_TIMEOUT_MS = 8000;

async function fetchPlaylistTextForProbe(url: string, timeoutMs: number): Promise<string> {
  const requestUrl = playlistFetchUsesAppProxy(typeof window !== 'undefined', process.env.VITEST)
    ? browserPlaylistRequestUrl(url)
    : url;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await globalThis.fetch(requestUrl, {
      signal: controller.signal,
      credentials: 'same-origin',
      headers: {
        Accept: 'application/vnd.apple.mpegurl, audio/x-mpegurl, audio/mpegurl, */*',
      },
    });

    if (!response.ok) {
      throw new RadioStreamResolutionError(`Playlist fetch failed (${response.status}).`);
    }

    return response.text();
  } finally {
    clearTimeout(timer);
  }
}

function isDefinitivePlaylistProbeFailure(message: string): boolean {
  return /parse|redirect|did not contain/i.test(message);
}

/**
 * Browser catalog check. Direct/HLS URLs are treated as available without
 * opening `<audio>` or fetching the encoder. Playlist files are resolved as
 * text only. Network/CORS/5xx on that text fetch is inconclusive → available.
 */
export async function probeRadioStreamInBrowser(
  url: string,
  options: ProbeRadioStreamOptions = {}
): Promise<ProbeRadioStreamResult> {
  const formatId = detectRadioStreamFormat(url);
  if (!radioStreamFormatRequiresResolution(formatId)) {
    return { ok: true };
  }

  const timeoutMs = options.timeoutMs ?? DEFAULT_PROBE_TIMEOUT_MS;

  try {
    const resolved = await resolveRadioStreamUrl({
      url,
      fetchText: (playlistUrl) => fetchPlaylistTextForProbe(playlistUrl, timeoutMs),
    });

    if (!resolved.sourceUrl) {
      return { ok: false, reason: 'Could not parse playlist.' };
    }

    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Stream resolution failed';
    if (error instanceof RadioStreamResolutionError && isDefinitivePlaylistProbeFailure(message)) {
      return { ok: false, reason: message };
    }

    return { ok: true };
  }
}
