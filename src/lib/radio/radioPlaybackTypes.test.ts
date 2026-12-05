import { describe, expect, test } from 'vitest';
import { mergeRadioPlaybackPatch, parseRadioPlaybackState } from './radioPlaybackTypes';

describe('parseRadioPlaybackState', () => {
  test('when payload has station and timestamp, state is parsed', () => {
    const state = parseRadioPlaybackState({
      stationName: 'Jazz24',
      nowPlaying: { title: 'Song', artist: 'Band', display: null, streamTitle: null },
      volume: 0.5,
      updatedAt: '2026-01-01T00:00:00.000Z',
    });

    expect(state?.stationName).toBe('Jazz24');
    expect(state?.volume).toBe(0.5);
  });
});

describe('mergeRadioPlaybackPatch', () => {
  test('when volume exceeds range, it is clamped to 0–1', () => {
    const merged = mergeRadioPlaybackPatch(null, { volume: 1.5 });
    expect(merged.volume).toBe(1);
  });

  test('when station changes, updatedAt advances', () => {
    const merged = mergeRadioPlaybackPatch(
      {
        stationName: 'A',
        nowPlaying: null,
        volume: null,
        updatedAt: '2020-01-01T00:00:00.000Z',
      },
      { stationName: 'B' }
    );

    expect(merged.stationName).toBe('B');
    expect(merged.updatedAt).not.toBe('2020-01-01T00:00:00.000Z');
  });
});