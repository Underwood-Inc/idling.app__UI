---
title: resolveCursorTooltipPosition
description: Viewport-aware fixed coordinates for cursor-anchored rich tooltips
---

# resolveCursorTooltipPosition

Pure layout helper (no React). Places a tooltip next to a pointer, then flips and clamps so it stays in the usable viewport.

## Input

| Field | Notes |
|-------|--------|
| `anchor` | Pointer `x` / `y` in viewport coordinates |
| `tooltip` | Measured `width` / `height` |
| `viewport` | Usable viewport (caller subtracts radio-dock inset) |
| `padding` | Default **8px** from edges |
| `cursorOffset` | Default **10px** gap from the pointer |

## Placement

1. Prefer **below-right** of the cursor
2. Flip **above** if it would clip the bottom; flip **left** if it would clip the right
3. If neither side fits, pin to the larger remaining space and optionally set `maxHeight` / `maxWidth`

## Exports

`resolveCursorTooltipPosition`, plus `CursorTooltipAnchor`, `CursorTooltipSize`, `CursorTooltipViewport`, `ResolveCursorTooltipPositionInput`, `CursorTooltipPosition`.

---

**Sources:** `src/app/components/tooltip/resolveCursorTooltipPosition.ts`
