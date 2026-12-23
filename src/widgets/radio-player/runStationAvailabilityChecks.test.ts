import { afterEach, vi } from 'vitest';
import { createRadioRequestScheduler } from './createRadioRequestScheduler';
import { resetRadioRequestSchedulerForTests } from './getRadioRequestScheduler';
import {
  mergeStationAvailabilityUpdate,
  rerunStationAvailabilityChecks,
  runStationAvailabilityChecks,
} from './probeRadioStations';

describe('runStationAvailabilityChecks', () => {
  afterEach(() => {
    resetRadioRequestSchedulerForTests();
  });

  test('when probes finish one by one, each station publishes pending then a final status', async () => {
    const updates: string[] = [];
    const probeStream = vi.fn(async (url: string) => ({
      ok: url.includes('good'),
      reason: 'Timed out waiting for stream',
    }));

    const cancel = runStationAvailabilityChecks(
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

    cancel();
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

    const cancel = runStationAvailabilityChecks(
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

    cancel();
  });

  test('when a station is already playing, that row is not probed', async () => {
    const probed: string[] = [];
    const updates: string[] = [];
    const probeStream = vi.fn(async (url: string) => {
      probed.push(url);
      return { ok: true };
    });

    const cancel = runStationAvailabilityChecks(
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

    cancel();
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

  test('when play preempts an in-flight catalog probe, the probe finishes after play', async () => {
    const scheduler = createRadioRequestScheduler({
      backgroundConcurrency: 1,
      sessionConcurrency: 1,
      userConcurrency: 1,
    });
    let probeAttempts = 0;
    const updates: string[] = [];

    const probeStream = vi.fn(async (_url: string, options?: { signal?: AbortSignal }) => {
      probeAttempts += 1;
      const signal = options?.signal;
      if (probeAttempts === 1) {
        await new Promise<void>((_resolve, reject) => {
          const onAbort = () =>
            reject(new DOMException('The operation was aborted.', 'AbortError'));
          if (signal?.aborted) {
            onAbort();
            return;
          }
          signal?.addEventListener('abort', onAbort, { once: true });
        }).catch(() => undefined);
        return { ok: false, reason: 'aborted' };
      }
      return { ok: true };
    });

    runStationAvailabilityChecks(
      { KEXP: 'https://kexp-mp3-128.streamguys1.com/kexp128.mp3' },
      {
        scheduler,
        maxRetries: 0,
        probeStream,
        onUpdate: (update) => {
          updates.push(`${update.name}:${update.status}`);
        },
      }
    );

    await vi.waitFor(() => {
      expect(probeAttempts).toBe(1);
    });

    await scheduler.schedule({
      id: 'radio:play',
      priority: 'user',
      run: async () => 'playing',
    });

    await vi.waitFor(() => {
      expect(updates).toEqual(['KEXP:pending', 'KEXP:available']);
    });
    expect(probeAttempts).toBe(2);
    scheduler.dispose();
  });
});

describe('rerunStationAvailabilityChecks', () => {
  afterEach(() => {
    resetRadioRequestSchedulerForTests();
  });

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
