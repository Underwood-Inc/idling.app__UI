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
  preemptBackground(): void;
  dispose(): void;
}

export interface CreateRadioRequestSchedulerOptions {
  backgroundConcurrency?: number;
  sessionConcurrency?: number;
  userConcurrency?: number;
}
