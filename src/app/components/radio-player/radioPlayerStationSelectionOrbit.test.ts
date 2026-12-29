import type { RadioStreamLoadPhase } from '@widgets/radio-player/radioPlayer.types';
import {
  RADIO_STATION_SELECTION_ORBIT_MIN_MS,
  resolveRadioStationSelectionFinished,
  resolveRadioStationSelectionOrbitVisible,
  type RadioStationSelectionOrbitState,
} from './radioPlayerStationSelectionOrbit';

function orbitState(
  overrides: Partial<RadioStationSelectionOrbitState> = {}
): RadioStationSelectionOrbitState {
  return {
    selectionActive: true,
    streamLoadPhase: 'loading',
    engineIsPlaying: false,
    resumePlayback: true,
    selectionStartedAtMs: 1_000,
    nowMs: 1_000,
    ...overrides,
  };
}

describe('resolveRadioStationSelectionOrbitVisible', () => {
  test('when the listener picked a station and the stream is still binding, the orbit stays visible', () => {
    expect(
      resolveRadioStationSelectionOrbitVisible(
        orbitState({ streamLoadPhase: 'loading', engineIsPlaying: false })
      )
    ).toBe(true);
  });

  test('when the playlist resolves quickly but audio has not started, the orbit stays visible', () => {
    expect(
      resolveRadioStationSelectionOrbitVisible(
        orbitState({
          streamLoadPhase: 'ready',
          engineIsPlaying: false,
          resumePlayback: true,
          nowMs: 1_000 + RADIO_STATION_SELECTION_ORBIT_MIN_MS,
        })
      )
    ).toBe(true);
  });

  test('when audio is playing and the minimum feedback window elapsed, the orbit hides', () => {
    expect(
      resolveRadioStationSelectionOrbitVisible(
        orbitState({
          streamLoadPhase: 'ready',
          engineIsPlaying: true,
          nowMs: 1_000 + RADIO_STATION_SELECTION_ORBIT_MIN_MS,
        })
      )
    ).toBe(false);
  });

  test('when audio is playing but the minimum window has not elapsed, the orbit remains briefly', () => {
    expect(
      resolveRadioStationSelectionOrbitVisible(
        orbitState({
          streamLoadPhase: 'ready',
          engineIsPlaying: true,
          nowMs: 1_000 + 50,
        })
      )
    ).toBe(true);
  });

  test('when selection failed, the orbit does not linger', () => {
    const phase: RadioStreamLoadPhase = 'error';
    expect(
      resolveRadioStationSelectionOrbitVisible(
        orbitState({ streamLoadPhase: phase, engineIsPlaying: false })
      )
    ).toBe(false);
  });
});

describe('resolveRadioStationSelectionFinished', () => {
  test('when bind finished but the engine is not playing yet, selection loading continues', () => {
    expect(
      resolveRadioStationSelectionFinished(
        orbitState({
          streamLoadPhase: 'ready',
          engineIsPlaying: false,
          nowMs: 1_000 + RADIO_STATION_SELECTION_ORBIT_MIN_MS,
        })
      )
    ).toBe(false);
  });

  test('when audio is playing and the minimum window elapsed, selection loading may end', () => {
    expect(
      resolveRadioStationSelectionFinished(
        orbitState({
          streamLoadPhase: 'ready',
          engineIsPlaying: true,
          nowMs: 1_000 + RADIO_STATION_SELECTION_ORBIT_MIN_MS,
        })
      )
    ).toBe(true);
  });

  test('when resume is off and bind is ready after the minimum window, selection loading may end', () => {
    expect(
      resolveRadioStationSelectionFinished(
        orbitState({
          streamLoadPhase: 'ready',
          engineIsPlaying: false,
          resumePlayback: false,
          nowMs: 1_000 + RADIO_STATION_SELECTION_ORBIT_MIN_MS,
        })
      )
    ).toBe(true);
  });
});