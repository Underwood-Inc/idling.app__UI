import { OCE } from '@lib/oce';
import type {
  RadioPlaybackInfo,
  RadioPlaybackPatchInput,
} from './radioPlaybackTypes';

let saveTimer: ReturnType<typeof setTimeout> | null = null;
let pendingPatch: RadioPlaybackPatchInput = {};

/** Immediate PATCH (settings toggles) — not debounced like playback snapshots. */
export async function commitRadioPlaybackPatch(
  patch: RadioPlaybackPatchInput
): Promise<RadioPlaybackInfo | null> {
  const response = await OCE.fetch('/api/user/radio-playback', {
    method: 'PATCH',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(patch),
  });

  if (!response.ok) {
    return null;
  }

  try {
    const data = await response.json();
    const { extractAndProcessWrapperData } = await import(
      '@lib/hooks/useApiWrapperData'
    );
    extractAndProcessWrapperData(data);
    return (data.radioPlaybackInfo as RadioPlaybackInfo | undefined) ?? null;
  } catch {
    return null;
  }
}

export function queueRadioPlaybackPatch(patch: RadioPlaybackPatchInput): void {
  pendingPatch = { ...pendingPatch, ...patch };

  if (saveTimer) {
    clearTimeout(saveTimer);
  }

  saveTimer = setTimeout(() => {
    const payload = pendingPatch;
    pendingPatch = {};
    saveTimer = null;

    void OCE.fetch('/api/user/radio-playback', {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'X-Background-Request': 'true',
      },
      body: JSON.stringify(payload),
    }).then(async (response) => {
      if (!response.ok) {
        return;
      }
      try {
        const data = await response.json();
        const { extractAndProcessWrapperData } = await import(
          '@lib/hooks/useApiWrapperData'
        );
        extractAndProcessWrapperData(data);
      } catch {
        /* best-effort */
      }
    });
  }, 450);
}