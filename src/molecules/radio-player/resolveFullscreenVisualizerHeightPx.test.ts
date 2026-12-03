import { describe, expect, test } from 'vitest';
import {
  resolveFullscreenVisualizerBottomInsetPx,
  resolveFullscreenVisualizerHeightPx,
} from './resolveFullscreenVisualizerHeightPx';

describe('resolveFullscreenVisualizerHeightPx', () => {
  test('[radio-viz] uses player top as fixed overlay height', () => {
    expect(resolveFullscreenVisualizerHeightPx({ playerTopPx: 612.4 })).toBe(612);
    expect(resolveFullscreenVisualizerHeightPx({ playerTopPx: -2 })).toBe(0);
  });
});

describe('resolveFullscreenVisualizerBottomInsetPx', () => {
  test('[radio-viz] pins overlay bottom to dock top using layout viewport height', () => {
    expect(
      resolveFullscreenVisualizerBottomInsetPx({
        playerTopPx: 612.4,
        layoutViewportHeightPx: 844,
      })
    ).toBe(232);
    expect(
      resolveFullscreenVisualizerBottomInsetPx({
        playerTopPx: 900,
        layoutViewportHeightPx: 800,
      })
    ).toBe(0);
  });
});