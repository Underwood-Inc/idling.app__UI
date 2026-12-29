---
title: useTooltipPosition
description: Viewport-aware tooltip coordinates from trigger and content rects
---

# useTooltipPosition

Positions floating tooltip content relative to trigger element.

## Signature

`useTooltipPosition(tooltipRef, tooltipContentRef, cursorRef?)` — trigger and content refs, optional live pointer ref.

## Return

`{ position: { top, left }, updatePosition }` — `updatePosition()` returns `false` when refs or size are not ready (callers retry with rAF).

## Algorithm

When `cursorRef.current` is set, uses `resolveCursorTooltipPosition` (below-right of the pointer, flip/clamp in the usable viewport).

Otherwise:

1. Prefer below trigger (`triggerRect.bottom + 8px`), horizontally centered on trigger
2. Flip above if insufficient space below and more space above
3. Clamp horizontal to viewport ± **8px** padding
4. Final vertical clamp: if still clipped, pick best of above/below or pin to viewport edge

Subtracts the radio-dock inset from viewport height. Uses `getBoundingClientRect()`; no scroll offset math (fixed overlay).

## Edge cases

Returns `false` if either ref is missing or the panel still has no size. Recomputed on each `updatePosition` call, not on scroll/resize unless caller re-invokes.

---

**Sources:** `src/app/hooks/useTooltipPosition.ts`