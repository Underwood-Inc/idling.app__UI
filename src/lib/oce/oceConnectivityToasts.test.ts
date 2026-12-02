// @vitest-environment node
import { describe, expect, test, vi, beforeEach, afterEach } from 'vitest';
import { ConnectivityEngine } from './connectivity/ConnectivityEngine';
import {
  OCE_OUTAGE_TOAST_DEBOUNCE_MS,
  OceConnectivityToastBinder,
} from './OceConnectivityToastBinder';
import { getToastSnapshot, resetToastStoreForTests } from '@lib/toast/toastStore';

const HEALTH = '/api/version';

function transportError(): TypeError {
  return new TypeError('Failed to fetch');
}

function hasToast(dedupeKey: string): boolean {
  return getToastSnapshot().some((t) => t.dedupeKey === dedupeKey);
}

/**
 * Health confirm is promise-based. Flush it without `vi.waitFor`, which
 * advances fake timers and would eat into the outage-toast debounce.
 */
async function confirmOutage(engine: ConnectivityEngine): Promise<void> {
  engine.reporter.reportTransportFailure();
  engine.reporter.reportTransportFailure();
  for (let i = 0; i < 20; i += 1) {
    if (engine.getSnapshot().unavailable) {
      return;
    }
    await Promise.resolve();
  }
  throw new Error('health confirm did not mark the engine unavailable');
}

describe('OceConnectivityToastBinder', () => {
  beforeEach(() => {
    resetToastStoreForTests();
    vi.useFakeTimers();
  });

  afterEach(() => {
    resetToastStoreForTests();
    vi.useRealTimers();
  });

  test('when an outage lasts three seconds, a manual network toast appears', async () => {
    const baseFetch = vi.fn(async () => {
      throw transportError();
    });

    const engine = new ConnectivityEngine({
      healthCheckUrl: HEALTH,
      baseFetch: baseFetch as typeof fetch,
    });

    const unsubscribe = new OceConnectivityToastBinder(engine).bind();
    await confirmOutage(engine);

    expect(hasToast('oce-network-unavailable')).toBe(false);

    await vi.advanceTimersByTimeAsync(OCE_OUTAGE_TOAST_DEBOUNCE_MS - 1);
    expect(hasToast('oce-network-unavailable')).toBe(false);

    await vi.advanceTimersByTimeAsync(1);
    expect(hasToast('oce-network-unavailable')).toBe(true);
    expect(
      getToastSnapshot().find((t) => t.dedupeKey === 'oce-network-unavailable')?.dismissMode
    ).toBe('manual');

    unsubscribe();
  });

  test('when more requests fail during the wait, the toast still appears three seconds after the outage started', async () => {
    const baseFetch = vi.fn(async () => {
      throw transportError();
    });

    const engine = new ConnectivityEngine({
      healthCheckUrl: HEALTH,
      baseFetch: baseFetch as typeof fetch,
    });

    const unsubscribe = new OceConnectivityToastBinder(engine).bind();
    await confirmOutage(engine);

    await vi.advanceTimersByTimeAsync(2_500);
    engine.reporter.reportTransportFailure();
    engine.reporter.reportTransportFailure();
    await vi.advanceTimersByTimeAsync(500);

    expect(hasToast('oce-network-unavailable')).toBe(true);

    unsubscribe();
  });

  test('when the link returns before three seconds, no network toast appears', async () => {
    const baseFetch = vi.fn(async () => {
      throw transportError();
    });

    const engine = new ConnectivityEngine({
      healthCheckUrl: HEALTH,
      baseFetch: baseFetch as typeof fetch,
    });

    const unsubscribe = new OceConnectivityToastBinder(engine).bind();
    await confirmOutage(engine);

    await vi.advanceTimersByTimeAsync(OCE_OUTAGE_TOAST_DEBOUNCE_MS - 1);
    engine.reporter.reportResponse();

    expect(engine.getSnapshot().unavailable).toBe(false);
    expect(hasToast('oce-network-unavailable')).toBe(false);
    expect(hasToast('oce-network-recovered')).toBe(false);

    await vi.advanceTimersByTimeAsync(OCE_OUTAGE_TOAST_DEBOUNCE_MS);
    expect(hasToast('oce-network-unavailable')).toBe(false);
    expect(hasToast('oce-network-recovered')).toBe(false);

    unsubscribe();
  });

  test('when the network recovers after the outage toast, it dismisses and a success toast auto-closes', async () => {
    const baseFetch = vi.fn(async () => {
      throw transportError();
    });

    const engine = new ConnectivityEngine({
      healthCheckUrl: HEALTH,
      baseFetch: baseFetch as typeof fetch,
    });

    const unsubscribe = new OceConnectivityToastBinder(engine).bind();
    await confirmOutage(engine);

    await vi.advanceTimersByTimeAsync(OCE_OUTAGE_TOAST_DEBOUNCE_MS);
    expect(hasToast('oce-network-unavailable')).toBe(true);

    engine.reporter.reportResponse();
    expect(engine.getSnapshot().unavailable).toBe(false);

    expect(hasToast('oce-network-unavailable')).toBe(false);
    const recovered = getToastSnapshot().find((t) => t.dedupeKey === 'oce-network-recovered');
    expect(recovered?.dismissMode).toBe('auto');
    expect(recovered?.durationMs).toBe(4_000);

    await vi.advanceTimersByTimeAsync(4_000);
    expect(hasToast('oce-network-recovered')).toBe(false);

    unsubscribe();
  });
});