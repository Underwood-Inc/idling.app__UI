/** Per-account radio dock visibility (local device storage keyed by user id). */

export interface RadioControlBarPreferences {
  showBpm: boolean;
  /** When true, sync now playing to Discord Activity presence (Embedded App SDK). */
  shareNowPlayingOnDiscord: boolean;
}

export const DEFAULT_RADIO_CONTROL_BAR_PREFERENCES: RadioControlBarPreferences = {
  showBpm: false,
  shareNowPlayingOnDiscord: true,
};

const STORAGE_PREFIX = 'idling-radio-control-bar-prefs';

function storageKeyForUser(userId: string | null): string {
  return `${STORAGE_PREFIX}:${userId ?? 'anonymous'}`;
}

export function loadRadioControlBarPreferences(
  userId: string | null
): RadioControlBarPreferences {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_RADIO_CONTROL_BAR_PREFERENCES };
  }

  try {
    const raw = window.localStorage.getItem(storageKeyForUser(userId));
    if (!raw) {
      return { ...DEFAULT_RADIO_CONTROL_BAR_PREFERENCES };
    }
    const parsed = JSON.parse(raw) as Partial<RadioControlBarPreferences>;
    return {
      showBpm:
        typeof parsed.showBpm === 'boolean'
          ? parsed.showBpm
          : DEFAULT_RADIO_CONTROL_BAR_PREFERENCES.showBpm,
      shareNowPlayingOnDiscord:
        typeof parsed.shareNowPlayingOnDiscord === 'boolean'
          ? parsed.shareNowPlayingOnDiscord
          : DEFAULT_RADIO_CONTROL_BAR_PREFERENCES.shareNowPlayingOnDiscord,
    };
  } catch {
    return { ...DEFAULT_RADIO_CONTROL_BAR_PREFERENCES };
  }
}

export function saveRadioControlBarPreferences(
  userId: string | null,
  prefs: RadioControlBarPreferences
): void {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(storageKeyForUser(userId), JSON.stringify(prefs));
}