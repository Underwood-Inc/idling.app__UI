import { resolveCursorTooltipPosition } from './resolveCursorTooltipPosition';

describe('resolveCursorTooltipPosition', () => {
  test('when the pointer is in open space, the tooltip opens below and to the right of the cursor', () => {
    const result = resolveCursorTooltipPosition({
      anchor: { x: 200, y: 120 },
      tooltip: { width: 240, height: 80 },
      viewport: { width: 1280, height: 800 }
    });

    expect(result.top).toBe(130);
    expect(result.left).toBe(210);
    expect(result.maxHeight).toBeUndefined();
    expect(result.maxWidth).toBeUndefined();
  });

  test('when the pointer sits near the bottom of the viewport, the tooltip flips above the cursor', () => {
    const result = resolveCursorTooltipPosition({
      anchor: { x: 400, y: 760 },
      tooltip: { width: 240, height: 80 },
      viewport: { width: 1280, height: 800 }
    });

    expect(result.top).toBe(670);
    expect(result.left).toBe(410);
  });

  test('when the pointer sits near the right edge, the tooltip opens to the left of the cursor', () => {
    const result = resolveCursorTooltipPosition({
      anchor: { x: 1260, y: 200 },
      tooltip: { width: 240, height: 80 },
      viewport: { width: 1280, height: 800 }
    });

    expect(result.left).toBe(1010);
    expect(result.top).toBe(210);
  });

  test('when a tall tooltip cannot fit above or below, it clamps inside the viewport padding', () => {
    const result = resolveCursorTooltipPosition({
      anchor: { x: 160, y: 40 },
      tooltip: { width: 200, height: 500 },
      viewport: { width: 360, height: 200 },
      padding: 8
    });

    expect(result.top).toBeGreaterThanOrEqual(8);
    expect(result.top + (result.maxHeight ?? 500)).toBeLessThanOrEqual(192);
    expect(result.left).toBeGreaterThanOrEqual(8);
    expect(result.left + (result.maxWidth ?? 200)).toBeLessThanOrEqual(352);
  });
});
