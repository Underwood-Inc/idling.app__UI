import { detectRadioStreamFormat, getRadioStreamPlaybackKind, radioStreamFormatRequiresResolution, } from './radioStreamFormatCatalog';
import { RadioStreamResolutionError, playlistFetchUsesAppProxy, browserPlaylistRequestUrl, resolveRadioStreamUrl, } from './resolveRadioStreamUrl';
/** Catalog reachability checks run in the visitor's browser only — not on the app server. */
const DEFAULT_PROBE_TIMEOUT_MS = 2000;
function abortOnSignal(controller, signal) {
    if (!signal) {
        return () => { };
    }
    if (signal.aborted) {
        controller.abort();
        return () => { };
    }
    const onAbort = () => {
        controller.abort();
    };
    signal.addEventListener('abort', onAbort, { once: true });
    return () => {
        signal.removeEventListener('abort', onAbort);
    };
}
async function fetchPlaylistTextForProbe(url, timeoutMs, signal) {
    const requestUrl = playlistFetchUsesAppProxy(typeof window !== 'undefined', process.env.VITEST)
        ? browserPlaylistRequestUrl(url)
        : url;
    const controller = new AbortController();
    const detachAbort = abortOnSignal(controller, signal);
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
    }
    finally {
        clearTimeout(timer);
        detachAbort();
    }
}
function isDefinitivePlaylistProbeFailure(message) {
    return /parse|redirect|did not contain/i.test(message);
}
function cancelProbeResponseBody(response) {
    void response.body?.cancel?.();
}
function catalogProbeFailureFromHttpStatus(status) {
    if (status === 404 || status === 410) {
        return { ok: false, reason: `HTTP ${status}` };
    }
    return null;
}
async function probeHlsManifestUrl(url, timeoutMs, signal) {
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
    }
    catch {
        if (signal?.aborted) {
            return { ok: false, reason: 'aborted' };
        }
        return { ok: true };
    }
    finally {
        clearTimeout(timer);
        detachAbort();
    }
}
/**
 * Catalog reachability for Icecast/direct URLs. Fetch + drop the body immediately
 * so probes never occupy HTMLAudioElement slots or hold encoder sessions open.
 */
export async function probeDirectStreamUrl(url, timeoutMs, signal) {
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
    }
    catch {
        if (signal?.aborted) {
            return { ok: false, reason: 'aborted' };
        }
        return { ok: true };
    }
    finally {
        clearTimeout(timer);
        detachAbort();
    }
}
async function probeResolvedStreamUrl(url, timeoutMs, signal) {
    const playbackKind = getRadioStreamPlaybackKind(detectRadioStreamFormat(url));
    if (playbackKind === 'hls') {
        return probeHlsManifestUrl(url, timeoutMs, signal);
    }
    return probeDirectStreamUrl(url, timeoutMs, signal);
}
/**
 * Catalog check on radio mount. Direct streams and HLS use fetch (no Audio,
 * no OCE). Playback still uses CORS Audio for EQ.
 */
export async function probeRadioStreamInBrowser(url, options = {}) {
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
    }
    catch (error) {
        const message = error instanceof Error ? error.message : 'Stream resolution failed';
        if (error instanceof RadioStreamResolutionError && isDefinitivePlaylistProbeFailure(message)) {
            return { ok: false, reason: message };
        }
        return { ok: true };
    }
}
