import { describe, expect, test } from 'vitest';
import { resolveFullscreenVisualizerHeightPx } from './resolveFullscreenVisualizerHeightPx';

describe('resolveFullscreenVisualizerHeightPx', () => {
  test('[radio-viz] uses player top as fixed overlay height', () => {
    expect(resolveFullscreenVisualizerHeightPx({ playerTopPx: 612.4 })).toBe(612);
    expect(resolveFullscreenVisualizerHeightPx({ playerTopPx: -2 })).toBe(0);
  });
});