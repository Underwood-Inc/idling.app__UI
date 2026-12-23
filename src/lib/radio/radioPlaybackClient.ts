import { getRadioRequestScheduler } from '@widgets/radio-player/getRadioRequestScheduler';
import type {
  RadioPlaybackInfo,
  RadioPlaybackPatchInput,
} from './radioPlaybackTypes';

let saveTimer: ReturnType<typeof setTimeout> | null = null;
let pendingPatch: RadioPlaybackPatchInput = {};

async function patchRadioPlayback(
  patch: RadioPlaybackPatchInput,
  background: boolean
): Promise<RadioPlaybackInfo | null> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (background) {
      headers['X-Background-Request'] = 'true';
    }

    const response = await getRadioRequestScheduler().schedule({
      id: 'radio:playback-save',
      priority: background ? 'background' : 'user',
      run: (signal) =>
        globalThis.fetch('/api/user/radio-playback', {
          method: 'PATCH',
          credentials: 'include',
          signal,
          headers,
          body: JSON.stringify(patch),
        }),
    });

    if (!response.ok) {
      return null;
    }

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

/** Immediate PATCH (settings toggles) — not debounced like playback snapshots. */
export async function commitRadioPlaybackPatch(
  patch: RadioPlaybackPatchInput
): Promise<RadioPlaybackInfo | null> {
  return patchRadioPlayback(patch, false);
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
    void patchRadioPlayback(payload, true);
  }, 450);
}
