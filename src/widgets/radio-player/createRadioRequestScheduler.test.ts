import { createRadioRequestScheduler } from './createRadioRequestScheduler';

function waitUntil(predicate: () => boolean): Promise<void> {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const tick = () => {
      if (predicate()) {
        resolve();
        return;
      }
      if (Date.now() - started > 2000) {
        reject(new Error('waitUntil timed out'));
        return;
      }
      queueMicrotask(tick);
    };
    tick();
  });
}

function abortError(): DOMException {
  return new DOMException('The operation was aborted.', 'AbortError');
}

function waitForAbort(signal: AbortSignal): Promise<never> {
  return new Promise((_resolve, reject) => {
    const onAbort = () => reject(abortError());
    if (signal.aborted) {
      onAbort();
      return;
    }
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

describe('createRadioRequestScheduler', () => {
  test('when many background jobs are scheduled, at most the concurrency cap run at once', async () => {
    const scheduler = createRadioRequestScheduler({ backgroundConcurrency: 2, userConcurrency: 1 });
    let inFlight = 0;
    let maxInFlight = 0;
    const release: Array<() => void> = [];

    const jobs = [1, 2, 3, 4].map((index) =>
      scheduler.schedule({
        id: `bg-${index}`,
        priority: 'background',
        run: async () => {
          inFlight += 1;
          maxInFlight = Math.max(maxInFlight, inFlight);
          await new Promise<void>((resolve) => {
            release.push(resolve);
          });
          inFlight -= 1;
          return index;
        },
      })
    );

    await waitUntil(() => release.length === 2);
    expect(maxInFlight).toBe(2);

    release.splice(0).forEach((resolve) => resolve());
    await waitUntil(() => release.length === 2);
    release.splice(0).forEach((resolve) => resolve());

    await expect(Promise.all(jobs)).resolves.toEqual([1, 2, 3, 4]);
    scheduler.dispose();
  });

  test('when a user job is scheduled, in-flight background work is aborted and finished after the user job', async () => {
    const scheduler = createRadioRequestScheduler({ backgroundConcurrency: 1, userConcurrency: 1 });
    let backgroundAttempts = 0;
    let userRan = false;

    const background = scheduler.schedule({
      id: 'probe-kexp',
      priority: 'background',
      run: async (signal) => {
        backgroundAttempts += 1;
        if (backgroundAttempts === 1) {
          await waitForAbort(signal);
        }
        return 'probed';
      },
    });

    await waitUntil(() => backgroundAttempts === 1);

    const user = scheduler.schedule({
      id: 'radio:play',
      priority: 'user',
      run: async () => {
        userRan = true;
        expect(backgroundAttempts).toBe(1);
        return 'playing';
      },
    });

    await expect(user).resolves.toBe('playing');
    expect(userRan).toBe(true);
    await expect(background).resolves.toBe('probed');
    expect(backgroundAttempts).toBe(2);

    scheduler.dispose();
  });

  test('while user playback hold is active, preempted session work is not requeued until hold ends', async () => {
    const scheduler = createRadioRequestScheduler({
      backgroundConcurrency: 1,
      sessionConcurrency: 1,
      userConcurrency: 1,
    });
    let hydrationAttempts = 0;

    const hydration = scheduler.schedule({
      id: 'radio:account-hydration',
      priority: 'session',
      run: async (signal) => {
        hydrationAttempts += 1;
        await waitForAbort(signal);
        return 'hydrated';
      },
    });

    await waitUntil(() => hydrationAttempts === 1);

    scheduler.beginUserPlayback();

    await expect(hydration).rejects.toMatchObject({ name: 'AbortError' });
    expect(hydrationAttempts).toBe(1);

    const secondHydration = scheduler.schedule({
      id: 'radio:account-hydration',
      priority: 'session',
      run: async () => {
        hydrationAttempts += 1;
        return 'hydrated-again';
      },
    });

    await new Promise<void>((resolve) => {
      setTimeout(resolve, 25);
    });
    expect(hydrationAttempts).toBe(1);

    scheduler.endUserPlayback();
    await expect(secondHydration).resolves.toBe('hydrated-again');
    expect(hydrationAttempts).toBe(2);

    scheduler.dispose();
  });

  test('when play is scheduled, account hydration is aborted and finished after play', async () => {
    const scheduler = createRadioRequestScheduler({
      backgroundConcurrency: 1,
      sessionConcurrency: 1,
      userConcurrency: 1,
    });
    let hydrationAttempts = 0;

    const hydration = scheduler.schedule({
      id: 'radio:account-hydration',
      priority: 'session',
      run: async (signal) => {
        hydrationAttempts += 1;
        if (hydrationAttempts === 1) {
          await waitForAbort(signal);
        }
        return 'hydrated';
      },
    });

    await waitUntil(() => hydrationAttempts === 1);

    const play = scheduler.schedule({
      id: 'radio:play',
      priority: 'user',
      run: async () => {
        expect(hydrationAttempts).toBe(1);
        return 'playing';
      },
    });

    await expect(play).resolves.toBe('playing');
    await expect(hydration).resolves.toBe('hydrated');
    expect(hydrationAttempts).toBe(2);

    scheduler.dispose();
  });

  test('when the same play id is scheduled again, the earlier resolve is aborted and not replayed', async () => {
    const scheduler = createRadioRequestScheduler({ userConcurrency: 2, backgroundConcurrency: 1 });
    let firstAttempts = 0;
    let secondAttempts = 0;

    const first = scheduler.schedule({
      id: 'radio:play',
      priority: 'user',
      run: async (signal) => {
        firstAttempts += 1;
        await waitForAbort(signal);
        return 'station-a';
      },
    });

    await waitUntil(() => firstAttempts === 1);

    const second = scheduler.schedule({
      id: 'radio:play',
      priority: 'user',
      run: async () => {
        secondAttempts += 1;
        return 'station-b';
      },
    });

    await expect(first).rejects.toMatchObject({ name: 'AbortError' });
    await expect(second).resolves.toBe('station-b');
    expect(firstAttempts).toBe(1);
    expect(secondAttempts).toBe(1);

    scheduler.dispose();
  });

  test('when the caller aborts a job, it is not requeued', async () => {
    const scheduler = createRadioRequestScheduler({ backgroundConcurrency: 1, userConcurrency: 1 });
    const controller = new AbortController();
    let attempts = 0;

    const job = scheduler.schedule({
      id: 'probe-fip',
      priority: 'background',
      signal: controller.signal,
      run: async (signal) => {
        attempts += 1;
        await waitForAbort(signal);
        return 'done';
      },
    });

    await waitUntil(() => attempts === 1);
    controller.abort();

    await expect(job).rejects.toMatchObject({ name: 'AbortError' });
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(attempts).toBe(1);

    scheduler.dispose();
  });

  test('when dispose runs, waiting jobs fail without starting', async () => {
    const scheduler = createRadioRequestScheduler({ backgroundConcurrency: 1, userConcurrency: 1 });
    let firstStarted = false;
    let releaseFirst: () => void = () => {};

    const first = scheduler.schedule({
      id: 'bg-hold',
      priority: 'background',
      run: async () => {
        firstStarted = true;
        await new Promise<void>((resolve) => {
          releaseFirst = resolve;
        });
        return 'held';
      },
    });

    const second = scheduler.schedule({
      id: 'bg-wait',
      priority: 'background',
      run: async () => 'should-not-run',
    });

    await waitUntil(() => firstStarted);
    scheduler.dispose();
    releaseFirst();

    await expect(first).rejects.toMatchObject({ name: 'AbortError' });
    await expect(second).rejects.toMatchObject({ name: 'AbortError' });
  });
});
