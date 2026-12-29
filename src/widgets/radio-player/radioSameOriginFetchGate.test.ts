import { afterEach, vi } from 'vitest';
import {
  fetchRadioBackgroundSameOrigin,
  fetchRadioPlaybackSameOrigin,
  fetchRadioUserSameOrigin,
  readRadioSameOriginFetchGateForTests,
  resetRadioSameOriginFetchGateForTests,
} from './radioSameOriginFetchGate';
import {
  radioBackgroundSameOriginSlotCap,
  RADIO_SAME_ORIGIN_CONNECTION_LIMIT,
  RADIO_USER_RESERVED_SAME_ORIGIN_SLOTS,
} from './radioSameOriginSlotCatalog';

describe('radioSameOriginFetchGate', () => {
  afterEach(() => {
    resetRadioSameOriginFetchGateForTests();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  test('when catalog probes use every background slot, user playlist resolve still gets a reserved slot', () => {
    expect(radioBackgroundSameOriginSlotCap()).toBe(
      RADIO_SAME_ORIGIN_CONNECTION_LIMIT - RADIO_USER_RESERVED_SAME_ORIGIN_SLOTS
    );
  });

  test('when background fetches hold every allowed slot, user fetch still enters the in-flight pool', async () => {
    const cap = radioBackgroundSameOriginSlotCap();
    const releases: Array<() => void> = [];

    vi.stubGlobal(
      'fetch',
      vi.fn(() => {
        return new Promise<Response>((resolve) => {
          releases.push(() => resolve(new Response('ok', { status: 200 })));
        });
      })
    );

    const backgroundJobs = Array.from({ length: cap }, () =>
      fetchRadioBackgroundSameOrigin('/api/radio/playlist?url=https://example.com/a.pls')
    );

    await vi.waitFor(() => releases.length === cap);

    const userJob = fetchRadioUserSameOrigin('/api/radio/playlist?url=https://example.com/play.pls');
    await vi.waitFor(() => releases.length === cap + 1);

    releases.forEach((release) => release());

    await expect(userJob).resolves.toBeInstanceOf(Response);
    await expect(Promise.all(backgroundJobs)).resolves.toHaveLength(cap);
    expect(readRadioSameOriginFetchGateForTests()).toEqual({
      userInFlight: 0,
      backgroundInFlight: 0,
    });
  });

  test('when background fetches hold every allowed slot, playback playlist resolve still uses a user slot', async () => {
    const cap = radioBackgroundSameOriginSlotCap();
    const releases: Array<() => void> = [];

    vi.stubGlobal(
      'fetch',
      vi.fn(() => {
        return new Promise<Response>((resolve) => {
          releases.push(() => resolve(new Response('ok', { status: 200 })));
        });
      })
    );

    const backgroundJobs = Array.from({ length: cap }, () =>
      fetchRadioBackgroundSameOrigin('/api/radio/playlist?url=https://example.com/a.pls')
    );

    await vi.waitFor(() => releases.length === cap);

    const playbackJob = fetchRadioPlaybackSameOrigin(
      '/api/radio/playlist?url=https://example.com/play.pls'
    );
    await vi.waitFor(() => releases.length === cap + 1);

    releases.forEach((release) => release());

    await expect(playbackJob).resolves.toBeInstanceOf(Response);
    await expect(Promise.all(backgroundJobs)).resolves.toHaveLength(cap);
  });
});