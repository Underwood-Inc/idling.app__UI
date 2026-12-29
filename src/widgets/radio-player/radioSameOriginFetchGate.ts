import {
  radioBackgroundSameOriginSlotCap,
  RADIO_SAME_ORIGIN_CONNECTION_LIMIT,
  RADIO_USER_RESERVED_SAME_ORIGIN_SLOTS,
} from './radioSameOriginSlotCatalog';

export interface RadioSameOriginFetchInit extends RequestInit {
  signal?: AbortSignal;
}

interface RadioSameOriginSlotState {
  userInFlight: number;
  backgroundInFlight: number;
  waiters: Array<() => void>;
}

const slotState: RadioSameOriginSlotState = {
  userInFlight: 0,
  backgroundInFlight: 0,
  waiters: [],
};

function createAbortError(): DOMException {
  return new DOMException('The operation was aborted.', 'AbortError');
}

function wakeWaiters(): void {
  const pending = slotState.waiters.splice(0);
  pending.forEach((wake) => wake());
}

function totalInFlight(): number {
  return slotState.userInFlight + slotState.backgroundInFlight;
}

function canAcquireUserSlot(): boolean {
  if (slotState.userInFlight < RADIO_USER_RESERVED_SAME_ORIGIN_SLOTS) {
    return true;
  }

  return totalInFlight() < RADIO_SAME_ORIGIN_CONNECTION_LIMIT;
}

function canAcquireBackgroundSlot(): boolean {
  if (slotState.backgroundInFlight >= radioBackgroundSameOriginSlotCap()) {
    return false;
  }

  return totalInFlight() < RADIO_SAME_ORIGIN_CONNECTION_LIMIT;
}

function waitForSlot(
  predicate: () => boolean,
  signal?: AbortSignal
): Promise<void> {
  if (predicate()) {
    return Promise.resolve();
  }

  if (signal?.aborted) {
    return Promise.reject(signal.reason ?? createAbortError());
  }

  return new Promise<void>((resolve, reject) => {
    const onAbort = () => {
      signal?.removeEventListener('abort', onAbort);
      reject(signal?.reason ?? createAbortError());
    };

    const tryAcquire = () => {
      if (!predicate()) {
        return;
      }
      signal?.removeEventListener('abort', onAbort);
      const index = slotState.waiters.indexOf(tryAcquire);
      if (index >= 0) {
        slotState.waiters.splice(index, 1);
      }
      resolve();
    };

    signal?.addEventListener('abort', onAbort, { once: true });
    slotState.waiters.push(tryAcquire);
  });
}

async function acquireUserSlot(signal?: AbortSignal): Promise<() => void> {
  while (!canAcquireUserSlot()) {
    await waitForSlot(() => canAcquireUserSlot(), signal);
  }
  slotState.userInFlight += 1;

  return () => {
    slotState.userInFlight -= 1;
    wakeWaiters();
  };
}

async function acquireBackgroundSlot(signal?: AbortSignal): Promise<() => void> {
  while (!canAcquireBackgroundSlot()) {
    await waitForSlot(() => canAcquireBackgroundSlot(), signal);
  }
  slotState.backgroundInFlight += 1;

  return () => {
    slotState.backgroundInFlight -= 1;
    wakeWaiters();
  };
}

export async function fetchRadioUserSameOrigin(
  input: RequestInfo | URL,
  init?: RadioSameOriginFetchInit
): Promise<Response> {
  const release = await acquireUserSlot(init?.signal);
  try {
    return await globalThis.fetch(input, init);
  } finally {
    release();
  }
}

/** Stream bind / playlist resolve — uses reserved user slots, not background probe slots. */
export async function fetchRadioPlaybackSameOrigin(
  input: RequestInfo | URL,
  init?: RadioSameOriginFetchInit
): Promise<Response> {
  return fetchRadioUserSameOrigin(input, init);
}

export async function fetchRadioBackgroundSameOrigin(
  input: RequestInfo | URL,
  init?: RadioSameOriginFetchInit
): Promise<Response> {
  const release = await acquireBackgroundSlot(init?.signal);
  try {
    return await globalThis.fetch(input, init);
  } finally {
    release();
  }
}

export function resetRadioSameOriginFetchGateForTests(): void {
  slotState.userInFlight = 0;
  slotState.backgroundInFlight = 0;
  slotState.waiters.length = 0;
}

export interface RadioSameOriginFetchGateSnapshot {
  userInFlight: number;
  backgroundInFlight: number;
}

export function readRadioSameOriginFetchGateForTests(): RadioSameOriginFetchGateSnapshot {
  return {
    userInFlight: slotState.userInFlight,
    backgroundInFlight: slotState.backgroundInFlight,
  };
}