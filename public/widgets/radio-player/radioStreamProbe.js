import { detectRadioStreamFormat, getRadioStreamPlaybackKind, radioStreamFormatRequiresResolution, } from './radioStreamFormatCatalog';
import { RadioStreamResolutionError, playlistFetchUsesAppProxy, browserPlaylistRequestUrl, resolveRadioStreamUrl, } from './resolveRadioStreamUrl';
/** Catalog reachability checks run in the visitor's browser only — not on the app server. */
const DEFAULT_PROBE_TIMEOUT_MS = 5000;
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
        if (response.status === 404 || response.status === 410) {
            return { ok: false, reason: `HTTP ${response.status}` };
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
        return { ok: true };
    }
    finally {
        clearTimeout(timer);
        detachAbort();
    }
}
/**
 * Listener EQ/playability probe. Same CORS mode as the playback element
 * (`anonymous`) so canplay means Web Audio can attach. Does not bind OCE —
 * probe failures must not mark the whole app offline.
 */
export async function probeNativeAudioElement(url, timeoutMs, signal) {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') {
        return { ok: false, reason: 'Stream probes require a browser.' };
    }
    if (signal?.aborted) {
        return { ok: false, reason: 'aborted' };
    }
    return new Promise((resolve) => {
        const audio = new Audio();
        let settled = false;
        const finish = (result) => {
            if (settled) {
                return;
            }
            settled = true;
            clearTimeout(timer);
            signal?.removeEventListener('abort', onAbort);
            audio.removeEventListener('canplay', onReady);
            audio.removeEventListener('loadedmetadata', onReady);
            audio.removeEventListener('error', onError);
            audio.src = '';
            audio.load();
            resolve(result);
        };
        const timer = window.setTimeout(() => finish({ ok: false, reason: 'Timed out waiting for stream' }), timeoutMs);
        const onReady = () => {
            finish({ ok: true });
        };
        const onError = () => {
            finish({ ok: false, reason: 'Stream failed to load' });
        };
        const onAbort = () => {
            finish({ ok: false, reason: 'aborted' });
        };
        signal?.addEventListener('abort', onAbort, { once: true });
        audio.addEventListener('canplay', onReady);
        audio.addEventListener('loadedmetadata', onReady);
        audio.addEventListener('error', onError);
        audio.preload = 'metadata';
        audio.crossOrigin = 'anonymous';
        audio.src = url;
        audio.load();
    });
}
async function probeResolvedStreamUrl(url, timeoutMs, signal) {
    const playbackKind = getRadioStreamPlaybackKind(detectRadioStreamFormat(url));
    if (playbackKind === 'hls') {
        if (typeof document !== 'undefined') {
            const audio = document.createElement('audio');
            const canPlayHls = audio.canPlayType('application/vnd.apple.mpegurl') ||
                audio.canPlayType('application/x-mpegURL');
            if (canPlayHls) {
                return probeNativeAudioElement(url, timeoutMs, signal);
            }
        }
        return probeHlsManifestUrl(url, timeoutMs, signal);
    }
    return probeNativeAudioElement(url, timeoutMs, signal);
}
/**
 * Listener-local catalog check: can this browser start the stream with EQ CORS?
 * Playlist files are resolved as text first, then the stream URL is probed.
 */
export async function probeRadioStreamInBrowser(url, options = {}) {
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
