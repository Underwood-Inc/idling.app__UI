export const RADIO_PLAYER_VOLUME_STORAGE_KEY = 'idling-radio-player-volume';
export const DEFAULT_RADIO_PLAYER_VOLUME = 0.85;
export function clampRadioPlayerVolume(level) {
    if (!Number.isFinite(level)) {
        return DEFAULT_RADIO_PLAYER_VOLUME;
    }
    return Math.min(1, Math.max(0, level));
}
export function loadRadioPlayerVolume() {
    if (typeof window === 'undefined') {
        return DEFAULT_RADIO_PLAYER_VOLUME;
    }
    try {
        const raw = localStorage.getItem(RADIO_PLAYER_VOLUME_STORAGE_KEY);
        if (raw === null) {
            return DEFAULT_RADIO_PLAYER_VOLUME;
        }
        const parsed = Number.parseFloat(raw);
        if (!Number.isFinite(parsed)) {
            return DEFAULT_RADIO_PLAYER_VOLUME;
        }
        return clampRadioPlayerVolume(parsed);
    }
    catch {
        return DEFAULT_RADIO_PLAYER_VOLUME;
    }
}
export function saveRadioPlayerVolume(level) {
    if (typeof window === 'undefined') {
        return;
    }
    try {
        localStorage.setItem(RADIO_PLAYER_VOLUME_STORAGE_KEY, String(clampRadioPlayerVolume(level)));
    }
    catch {
        // Ignore write failures.
    }
}
