/** Fetch header checks only — not HTMLAudioElement. Keep this below encoder-slam territory. */
export const RADIO_PROBE_CONCURRENCY = 2;

/** Catalog checks wait so cold-boot play and playlist resolve run first. */
export const RADIO_CATALOG_PROBE_START_DELAY_MS = 12_000;
export const RADIO_PROBE_MAX_RETRIES = 0;
export const RADIO_PROBE_RETRY_DELAY_MS = 400;
export const RADIO_PROBE_FAILED_STATION_RETRY_DELAY_MS = 1500;

export function isProbeTimeoutReason(reason: string): boolean {
  return reason.startsWith('Timed out waiting');
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export async function mapWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  mapper: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  if (items.length === 0) {
    return [];
  }

  const results: R[] = new Array(items.length);
  let nextIndex = 0;

  async function worker(): Promise<void> {
    while (true) {
      const index = nextIndex;
      nextIndex += 1;
      if (index >= items.length) {
        return;
      }
      results[index] = await mapper(items[index], index);
    }
  }

  const workerCount = Math.min(concurrency, items.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));

  return results;
}
