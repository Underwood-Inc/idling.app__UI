import { vi } from 'vitest';
import {
  mergeStationAvailabilityUpdate,
  rerunStationAvailabilityChecks,
  runStationAvailabilityChecks,
} from './probeRadioStations';

describe('runStationAvailabilityChecks', () => {
  test('when probes finish one by one, each station publishes pending then a final status', async () => {
    const updates: string[] = [];
    const probeStream = vi.fn(async (url: string) => ({
      ok: url.includes('good'),
      reason: 'Timed out waiting for stream',
    }));

    const probeRun = runStationAvailabilityChecks(
      {
        'Good Station': 'https://example.com/good.mp3',
        'Bad Station': 'https://example.com/bad.mp3',
      },
      {
        concurrency: 1,
        maxRetries: 0,
        probeStream,
        onUpdate: (update) => {
          updates.push(`${update.name}:${update.status}`);
        },
      }
    );

    await vi.waitFor(() => {
      expect(updates).toContain('Good Station:available');
      expect(updates).toContain('Bad Station:unreachable');
    });

    probeRun.stop();
  });

  test('when only one pass runs, unreachable stations are not automatically re-checked', async () => {
    const probeAttempts = new Map<string, number>();
    const updates: string[] = [];
    const probeStream = vi.fn(async (url: string) => {
      const attempts = (probeAttempts.get(url) ?? 0) + 1;
      probeAttempts.set(url, attempts);

      return {
        ok: false,
        reason: 'Timed out waiting for stream',
      };
    });

    const probeRun = runStationAvailabilityChecks(
      {
        'Flaky Station': 'https://example.com/flaky.mp3',
      },
      {
        concurrency: 1,
        maxRetries: 0,
        probeStream,
        onUpdate: (update) => {
          updates.push(`${update.name}:${update.status}`);
        },
      }
    );

    await vi.waitFor(() => {
      expect(updates).toContain('Flaky Station:unreachable');
    });

    await new Promise((resolve) => {
      setTimeout(resolve, 2000);
    });

    expect(probeAttempts.get('https://example.com/flaky.mp3')).toBe(1);
    expect(updates.filter((entry) => entry === 'Flaky Station:pending')).toHaveLength(1);

    probeRun.stop();
  });

  test('when a station is already playing, that row is not probed', async () => {
    const probed: string[] = [];
    const updates: string[] = [];
    const probeStream = vi.fn(async (url: string) => {
      probed.push(url);
      return { ok: true };
    });

    const probeRun = runStationAvailabilityChecks(
      {
        'Nightride FM': 'https://example.com/nightride.mp3',
        KEXP: 'https://kexp-mp3-128.streamguys1.com/kexp128.mp3',
      },
      {
        concurrency: 1,
        maxRetries: 0,
        probeStream,
        skipStationName: () => 'Nightride FM',
        onUpdate: (update) => {
          updates.push(`${update.name}:${update.status}`);
        },
      }
    );

    await vi.waitFor(() => {
      expect(updates).toContain('Nightride FM:available');
      expect(updates).toContain('KEXP:available');
    });

    expect(probed).toEqual(['https://kexp-mp3-128.streamguys1.com/kexp128.mp3']);

    probeRun.stop();
  });
});

describe('StationAvailabilityProbeRun user playback', () => {
  test('when the listener picks a station, catalog probes pause until playback is proved', async () => {
    const updates: string[] = [];
    let releaseFirstProbe: (() => void) | undefined;
    const probeStream = vi.fn(
      (url: string) =>
        new Promise<{ ok: boolean }>((resolve) => {
          if (url.includes('first')) {
            releaseFirstProbe = () => resolve({ ok: true });
            return;
          }
          resolve({ ok: true });
        })
    );

    const run = runStationAvailabilityChecks(
      {
        'First Station': 'https://example.com/first.mp3',
        'Queued Station': 'https://example.com/queued.mp3',
      },
      {
        concurrency: 1,
        maxRetries: 0,
        probeStream,
        onUpdate: (update) => {
          updates.push(`${update.name}:${update.status}`);
        },
      }
    );

    await vi.waitFor(() => {
      expect(probeStream).toHaveBeenCalledWith('https://example.com/first.mp3', expect.anything());
    });

    run.suspendForUserPlayback();
    run.withdrawQueuedStationProbe('Queued Station');
    run.affirmStationAvailable('Queued Station', 'https://example.com/queued.mp3');

    releaseFirstProbe?.();

    await vi.waitFor(() => {
      expect(updates).toContain('Queued Station:available');
    });

    expect(probeStream).not.toHaveBeenCalledWith(
      'https://example.com/queued.mp3',
      expect.anything()
    );

    run.resumeAfterUserPlayback();
    run.stop();
  });
  test('when the listener selects a queued station, that probe is withdrawn and marked available after playback proves', async () => {
    const updates: string[] = [];
    let resolveSlowProbe: (() => void) | undefined;
    const probeStream = vi.fn(
      () =>
        new Promise<{ ok: boolean; reason?: string }>((resolve) => {
          resolveSlowProbe = () => resolve({ ok: true });
        })
    );

    const run = runStationAvailabilityChecks(
      {
        'Queued Station': 'https://example.com/queued.mp3',
        'Other Station': 'https://example.com/other.mp3',
      },
      {
        concurrency: 1,
        maxRetries: 0,
        probeStream,
        onUpdate: (update) => {
          updates.push(`${update.name}:${update.status}`);
        },
      }
    );

    run.withdrawQueuedStationProbe('Other Station');
    run.affirmStationAvailable('Other Station', 'https://example.com/other.mp3');

  await vi.waitFor(() => {
      expect(updates).toContain('Other Station:available');
    });

    expect(probeStream).not.toHaveBeenCalledWith(
      'https://example.com/other.mp3',
      expect.anything()
    );

    resolveSlowProbe?.();

    await vi.waitFor(() => {
      expect(updates).toContain('Queued Station:available');
    });

    expect(probeStream).toHaveBeenCalledTimes(1);

    run.stop();
  });
});

describe('mergeStationAvailabilityUpdate', () => {
  test('when a probe times out for the station that is already playing, it stays available', () => {
    const current = {
      'Nightride FM': {
        name: 'Nightride FM',
        url: 'https://example.com/nightride.mp3',
        status: 'available' as const,
      },
    };

    const next = mergeStationAvailabilityUpdate(
      current,
      {
        name: 'Nightride FM',
        url: 'https://example.com/nightride.mp3',
        status: 'unreachable',
        reason: 'Timed out waiting for stream',
      },
      'Nightride FM'
    );

    expect(next['Nightride FM']?.status).toBe('available');
  });

  test('when a probe fails for a station that is not playing, it is marked unreachable', () => {
    const next = mergeStationAvailabilityUpdate(
      {},
      {
        name: 'KEXP',
        url: 'https://kexp-mp3-128.streamguys1.com/kexp128.mp3',
        status: 'unreachable',
        reason: 'HTTP 502',
      },
      'Nightride FM'
    );

    expect(next.KEXP?.status).toBe('unreachable');
  });

  test('when playback already proved a station available, a late probe failure does not downgrade it', () => {
    const next = mergeStationAvailabilityUpdate(
      {
        KEXP: {
          name: 'KEXP',
          url: 'https://kexp-mp3-128.streamguys1.com/kexp128.mp3',
          status: 'available',
        },
      },
      {
        name: 'KEXP',
        url: 'https://kexp-mp3-128.streamguys1.com/kexp128.mp3',
        status: 'unreachable',
        reason: 'Timed out waiting for stream',
      },
      null
    );

    expect(next.KEXP?.status).toBe('available');
  });
});

describe('rerunStationAvailabilityChecks', () => {
  test('when the user retries unreachable stations, only that subset is re-probed', async () => {
    const updates: string[] = [];
    const probeStream = vi.fn(async () => ({ ok: true }));

    rerunStationAvailabilityChecks(
      {
        'Flaky Station': 'https://example.com/flaky.mp3',
      },
      {
        concurrency: 1,
        maxRetries: 0,
        probeStream,
        onUpdate: (update) => {
          updates.push(`${update.name}:${update.status}`);
        },
      }
    );

    await vi.waitFor(() => {
      expect(updates).toEqual(['Flaky Station:pending', 'Flaky Station:available']);
    });

    expect(probeStream).toHaveBeenCalledTimes(1);
  });
});
