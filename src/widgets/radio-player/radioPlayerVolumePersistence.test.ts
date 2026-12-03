import {
  clampRadioPlayerVolume,
  DEFAULT_RADIO_PLAYER_VOLUME,
  loadRadioPlayerVolume,
  RADIO_PLAYER_VOLUME_STORAGE_KEY,
  saveRadioPlayerVolume,
} from './radioPlayerVolumePersistence';

describe('radioPlayerVolumePersistence', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('when volume was never saved, the player uses the default level', () => {
    expect(loadRadioPlayerVolume()).toBe(DEFAULT_RADIO_PLAYER_VOLUME);
  });

  test('when a listener sets volume in the dock, that level survives a reload', () => {
    saveRadioPlayerVolume(0.42);

    expect(localStorage.getItem(RADIO_PLAYER_VOLUME_STORAGE_KEY)).toBe('0.42');
    expect(loadRadioPlayerVolume()).toBe(0.42);
  });

  test('when localStorage holds garbage, volume falls back to the default', () => {
    localStorage.setItem(RADIO_PLAYER_VOLUME_STORAGE_KEY, 'loud');

    expect(loadRadioPlayerVolume()).toBe(DEFAULT_RADIO_PLAYER_VOLUME);
  });

  test('clamps out-of-range volume before save', () => {
    expect(clampRadioPlayerVolume(1.4)).toBe(1);
    expect(clampRadioPlayerVolume(-0.2)).toBe(0);
    saveRadioPlayerVolume(2);
    expect(loadRadioPlayerVolume()).toBe(1);
  });
});