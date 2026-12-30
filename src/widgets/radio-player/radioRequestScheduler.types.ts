import type { RadioRequestPriorityId } from './radioRequestPriorityCatalog';

export interface RadioRequestScheduleInput<T> {
  id: string;
  priority: RadioRequestPriorityId;
  run: (signal: AbortSignal) => Promise<T>;
  /** Caller cancel — does not requeue. */
  signal?: AbortSignal;
}

export interface RadioRequestScheduler {
  schedule<T>(input: RadioRequestScheduleInput<T>): Promise<T>;
  /** Abort background work (legacy name — also aborts session). Prefer beginUserPlayback while audio is binding/starting. */
  preemptBackground(): void;
  /** User chose play/select — hold session/background until endUserPlayback. */
  beginUserPlayback(): void;
  endUserPlayback(): void;
  dispose(): void;
}

export interface CreateRadioRequestSchedulerOptions {
  backgroundConcurrency?: number;
  sessionConcurrency?: number;
  userConcurrency?: number;
}
