import type { RadioStreamLoadPhase } from '@widgets/radio-player/radioPlayer.types';

/** Keep the orbit visible briefly so fast binds still read as feedback. */
export const RADIO_STATION_SELECTION_ORBIT_MIN_MS = 320;

export interface RadioStationSelectionOrbitState {
  selectionActive: boolean;
  streamLoadPhase: RadioStreamLoadPhase;
  engineIsPlaying: boolean;
  resumePlayback: boolean;
  selectionStartedAtMs: number;
  nowMs: number;
}

export function resolveRadioStationSelectionOrbitVisible(
  state: RadioStationSelectionOrbitState
): boolean {
  if (!state.selectionActive) {
    return false;
  }

  const minElapsed =
    state.nowMs - state.selectionStartedAtMs >= RADIO_STATION_SELECTION_ORBIT_MIN_MS;

  if (state.streamLoadPhase === 'error') {
    return false;
  }

  if (state.streamLoadPhase === 'loading') {
    return true;
  }

  if (state.resumePlayback && !state.engineIsPlaying) {
    return true;
  }

  return !minElapsed;
}

export function resolveRadioStationSelectionFinished(
  state: RadioStationSelectionOrbitState
): boolean {
  if (!state.selectionActive) {
    return false;
  }

  if (state.streamLoadPhase === 'error') {
    return true;
  }

  if (state.streamLoadPhase === 'loading') {
    return false;
  }

  if (state.resumePlayback && !state.engineIsPlaying) {
    return false;
  }

  return state.nowMs - state.selectionStartedAtMs >= RADIO_STATION_SELECTION_ORBIT_MIN_MS;
}