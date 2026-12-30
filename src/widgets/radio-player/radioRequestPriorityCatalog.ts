export type RadioRequestPriorityId = 'user' | 'session' | 'background';

export interface RadioRequestPriorityCatalogEntry {
  id: RadioRequestPriorityId;
  rank: number;
}

/**
 * Canon ranks for radio HTTP work. Higher rank preempts lower:
 * play/select aborts account restore; restore aborts catalog probes.
 */
export const RADIO_REQUEST_PRIORITY_CATALOG: readonly RadioRequestPriorityCatalogEntry[] = [
  { id: 'user', rank: 100 },
  { id: 'session', rank: 50 },
  { id: 'background', rank: 10 },
];

export const RADIO_REQUEST_PRIORITY_ORDER: readonly RadioRequestPriorityId[] =
  RADIO_REQUEST_PRIORITY_CATALOG.map((entry) => entry.id);

export function radioRequestPriorityRank(priority: RadioRequestPriorityId): number {
  const entry = RADIO_REQUEST_PRIORITY_CATALOG.find((item) => item.id === priority);
  return entry?.rank ?? 0;
}

export function radioRequestPriorityPreempts(
  incoming: RadioRequestPriorityId,
  running: RadioRequestPriorityId
): boolean {
  return radioRequestPriorityRank(incoming) > radioRequestPriorityRank(running);
}
