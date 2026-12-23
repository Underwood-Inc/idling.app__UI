import {
  fetchRadioBackgroundSameOrigin,
  fetchRadioUserSameOrigin,
} from '@widgets/radio-player/radioSameOriginFetchGate';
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

    const fetchFn = background ? fetchRadioBackgroundSameOrigin : fetchRadioUserSameOrigin;
    const response = await fetchFn('/api/user/radio-playback', {
      method: 'PATCH',
      credentials: 'include',
      headers,
      body: JSON.stringify(patch),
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
