import { OCE } from '@lib/oce';
import type { RadioPlaybackPatchInput } from './radioPlaybackTypes';

let saveTimer: ReturnType<typeof setTimeout> | null = null;
let pendingPatch: RadioPlaybackPatchInput = {};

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