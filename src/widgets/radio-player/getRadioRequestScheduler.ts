import { RADIO_PROBE_CONCURRENCY } from './probeConcurrency';
import { createRadioRequestScheduler } from './createRadioRequestScheduler';
import type { RadioRequestScheduler } from './radioRequestScheduler.types';

let radioRequestScheduler: RadioRequestScheduler | null = null;

export function getRadioRequestScheduler(): RadioRequestScheduler {
  if (!radioRequestScheduler) {
    radioRequestScheduler = createRadioRequestScheduler({
      backgroundConcurrency: RADIO_PROBE_CONCURRENCY,
      sessionConcurrency: 1,
      userConcurrency: 2,
    });
  }

  return radioRequestScheduler;
}

export function resetRadioRequestSchedulerForTests(): void {
  radioRequestScheduler?.dispose();
  radioRequestScheduler = null;
}
