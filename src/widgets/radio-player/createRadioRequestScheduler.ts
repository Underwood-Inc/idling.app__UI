import {
  RADIO_REQUEST_PRIORITY_ORDER,
  radioRequestPriorityPreempts,
} from './radioRequestPriorityCatalog';
import type { RadioRequestPriorityId } from './radioRequestPriorityCatalog';
import type {
  CreateRadioRequestSchedulerOptions,
  RadioRequestScheduleInput,
  RadioRequestScheduler,
} from './radioRequestScheduler.types';

interface RadioRequestWaitingJob<T> {
  id: string;
  priority: RadioRequestPriorityId;
  run: (signal: AbortSignal) => Promise<T>;
  resolve: (value: T) => void;
  reject: (reason: unknown) => void;
  settled: boolean;
  externalSignal?: AbortSignal;
}

interface RadioRequestInFlightJob {
  flightId: number;
  id: string;
  priority: RadioRequestPriorityId;
  controller: AbortController;
  preempted: boolean;
  reject: (reason: unknown) => void;
}

const DEFAULT_BACKGROUND_CONCURRENCY = 6;
const DEFAULT_SESSION_CONCURRENCY = 1;
const DEFAULT_USER_CONCURRENCY = 2;

function isAbortError(error: unknown): boolean {
  return (
    (error instanceof DOMException && error.name === 'AbortError') ||
    (error instanceof Error && error.name === 'AbortError')
  );
}

function createAbortError(): DOMException {
  return new DOMException('The operation was aborted.', 'AbortError');
}

function mergeAbortSignals(left?: AbortSignal, right?: AbortSignal): AbortSignal {
  const parts = [left, right].filter((signal): signal is AbortSignal => Boolean(signal));
  if (parts.length === 0) {
    return new AbortController().signal;
  }
  if (parts.length === 1) {
    return parts[0];
  }
  if (typeof AbortSignal.any === 'function') {
    return AbortSignal.any(parts);
  }
  const merged = new AbortController();
  parts.forEach((part) => {
    if (part.aborted) {
      merged.abort(part.reason);
      return;
    }
    part.addEventListener('abort', () => merged.abort(part.reason), { once: true });
  });
  return merged.signal;
}

export function createRadioRequestScheduler(
  options: CreateRadioRequestSchedulerOptions = {}
): RadioRequestScheduler {
  const concurrencyByPriority: Record<RadioRequestPriorityId, number> = {
    user: options.userConcurrency ?? DEFAULT_USER_CONCURRENCY,
    session: options.sessionConcurrency ?? DEFAULT_SESSION_CONCURRENCY,
    background: options.backgroundConcurrency ?? DEFAULT_BACKGROUND_CONCURRENCY,
  };
  const waiting: RadioRequestWaitingJob<unknown>[] = [];
  const inFlight = new Map<number, RadioRequestInFlightJob>();
  let nextFlightId = 1;
  let disposed = false;
  let userPlaybackHold = false;

  const shouldRequeuePreemptedJob = (priority: RadioRequestPriorityId): boolean => {
    if (userPlaybackHold && priority !== 'user') {
      return false;
    }
    return true;
  };

  const countInFlight = (priority: RadioRequestPriorityId): number => {
    let count = 0;
    inFlight.forEach((job) => {
      if (job.priority === priority) {
        count += 1;
      }
    });
    return count;
  };

  const idIsInFlight = (id: string): boolean => {
    for (const job of inFlight.values()) {
      if (job.id === id) {
        return true;
      }
    }
    return false;
  };

  const hasQueuedOrRunning = (priority: RadioRequestPriorityId): boolean => {
    return countInFlight(priority) > 0 || waiting.some((job) => job.priority === priority);
  };

  const abortPreemptedBy = (incoming: RadioRequestPriorityId): void => {
    inFlight.forEach((job) => {
      if (radioRequestPriorityPreempts(incoming, job.priority) && !job.controller.signal.aborted) {
        job.preempted = true;
        job.controller.abort(createAbortError());
      }
    });
  };

  const abortInFlightWithId = (id: string): void => {
    inFlight.forEach((job) => {
      if (job.id === id && !job.controller.signal.aborted) {
        job.preempted = false;
        job.controller.abort(createAbortError());
      }
    });
  };

  const pump = (): void => {
    if (disposed) {
      return;
    }

    const highestActive = RADIO_REQUEST_PRIORITY_ORDER.find((priority) =>
      hasQueuedOrRunning(priority)
    );
    if (highestActive) {
      abortPreemptedBy(highestActive);
    }

    const startNext = (priority: RadioRequestPriorityId): void => {
      const cap = concurrencyByPriority[priority];
      while (countInFlight(priority) < cap) {
        const index = waiting.findIndex(
          (job) => job.priority === priority && !idIsInFlight(job.id)
        );
        if (index < 0) {
          return;
        }
        const job = waiting.splice(index, 1)[0];
        if (!job) {
          return;
        }
        void startJob(job);
      }
    };

    for (const priority of RADIO_REQUEST_PRIORITY_ORDER) {
      if (userPlaybackHold && priority !== 'user') {
        continue;
      }

      const blockedByHigher = RADIO_REQUEST_PRIORITY_ORDER.some(
        (candidate) =>
          radioRequestPriorityPreempts(candidate, priority) && hasQueuedOrRunning(candidate)
      );
      if (blockedByHigher) {
        break;
      }
      startNext(priority);
    }
  };

  const startJob = async <T>(job: RadioRequestWaitingJob<T>): Promise<void> => {
    const settleResolve = (value: T): void => {
      if (job.settled) {
        return;
      }
      job.settled = true;
      job.resolve(value);
    };
    const settleReject = (reason: unknown): void => {
      if (job.settled) {
        return;
      }
      job.settled = true;
      job.reject(reason);
    };

    if (job.externalSignal?.aborted) {
      settleReject(job.externalSignal.reason ?? createAbortError());
      pump();
      return;
    }

    const flightId = nextFlightId;
    nextFlightId += 1;
    const controller = new AbortController();
    const flight: RadioRequestInFlightJob = {
      flightId,
      id: job.id,
      priority: job.priority,
      controller,
      preempted: false,
      reject: settleReject,
    };
    inFlight.set(flightId, flight);

    const onExternalAbort = () => {
      flight.preempted = false;
      controller.abort(job.externalSignal?.reason ?? createAbortError());
    };
    job.externalSignal?.addEventListener('abort', onExternalAbort, { once: true });

    try {
      const result = await job.run(mergeAbortSignals(controller.signal, job.externalSignal));
      settleResolve(result);
    } catch (error) {
      const current = inFlight.get(flightId);
      const wasPreempted = current?.preempted === true && !job.externalSignal?.aborted;

      if (
        wasPreempted &&
        isAbortError(error) &&
        !disposed &&
        shouldRequeuePreemptedJob(job.priority)
      ) {
        job.settled = false;
        waiting.unshift(job as RadioRequestWaitingJob<unknown>);
      } else {
        settleReject(error);
      }
    } finally {
      job.externalSignal?.removeEventListener('abort', onExternalAbort);
      inFlight.delete(flightId);
      pump();
    }
  };

  return {
    schedule<T>(input: RadioRequestScheduleInput<T>): Promise<T> {
      if (disposed || input.signal?.aborted) {
        return Promise.reject(createAbortError());
      }

      return new Promise<T>((resolve, reject) => {
        const existingIndex = waiting.findIndex((job) => job.id === input.id);
        if (existingIndex >= 0) {
          const existing = waiting.splice(existingIndex, 1)[0];
          existing?.reject(createAbortError());
        }

        abortInFlightWithId(input.id);

        waiting.push({
          id: input.id,
          priority: input.priority,
          run: input.run as (signal: AbortSignal) => Promise<unknown>,
          resolve: resolve as (value: unknown) => void,
          reject,
          settled: false,
          externalSignal: input.signal,
        });

        abortPreemptedBy(input.priority);
        pump();
      });
    },
    preemptBackground(): void {
      abortPreemptedBy('user');
      pump();
    },
    beginUserPlayback(): void {
      userPlaybackHold = true;
      abortPreemptedBy('user');
      pump();
    },
    endUserPlayback(): void {
      if (!userPlaybackHold) {
        return;
      }
      userPlaybackHold = false;
      pump();
    },
    dispose(): void {
      disposed = true;
      const abortError = createAbortError();
      waiting.splice(0).forEach((job) => {
        if (!job.settled) {
          job.settled = true;
          job.reject(abortError);
        }
      });
      inFlight.forEach((job) => {
        job.preempted = false;
        job.reject(abortError);
        job.controller.abort(abortError);
      });
      inFlight.clear();
    },
  };
}
