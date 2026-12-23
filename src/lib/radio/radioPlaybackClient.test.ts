import { afterEach, describe, expect, test, vi } from 'vitest';
import { resetRadioRequestSchedulerForTests } from '@widgets/radio-player/getRadioRequestScheduler';
import { commitRadioPlaybackPatch } from './radioPlaybackClient';

describe('commitRadioPlaybackPatch', () => {
  afterEach(() => {
    resetRadioRequestSchedulerForTests();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  test('when radio-playback PATCH returns 500, listening is not interrupted', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('internal error', { status: 500 }))
    );

    await expect(
      commitRadioPlaybackPatch({ stationName: 'Dandelion Radio' })
    ).resolves.toBeNull();
  });

  test('when radio-playback PATCH throws, listening is not interrupted', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch');
      })
    );

    await expect(
      commitRadioPlaybackPatch({ stationName: 'Dandelion Radio' })
    ).resolves.toBeNull();
  });
});
