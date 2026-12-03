// @vitest-environment node
import { beforeEach, describe, expect, test, vi } from 'vitest';
import {
  DEFAULT_RADIO_CONTROL_BAR_PREFERENCES,
  loadRadioControlBarPreferences,
  saveRadioControlBarPreferences,
} from './radioControlBarPreferences';

describe('radioControlBarPreferences', () => {
  const storage = new Map<string, string>();

  beforeEach(() => {
    storage.clear();
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => {
          storage.set(key, value);
        },
        removeItem: (key: string) => {
          storage.delete(key);
        },
      },
    });
  });

  test('when no saved prefs exist, BPM on the control bar stays hidden by default', () => {
    expect(loadRadioControlBarPreferences('user-1')).toEqual(
      DEFAULT_RADIO_CONTROL_BAR_PREFERENCES
    );
  });

  test('when one account enables BPM, another account on the same device keeps the default', () => {
    saveRadioControlBarPreferences('user-a', { showBpm: true, shareNowPlayingOnDiscord: true });
    expect(loadRadioControlBarPreferences('user-a').showBpm).toBe(true);
    expect(loadRadioControlBarPreferences('user-b').showBpm).toBe(false);
  });

  test('when no saved prefs exist, Discord now playing sharing is enabled by default', () => {
    expect(loadRadioControlBarPreferences('user-1').shareNowPlayingOnDiscord).toBe(true);
  });
});