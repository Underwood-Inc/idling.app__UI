---
title: InteractiveTooltip
description: Portal tooltip for rich ReactNode content with hover, click, or controlled modes
---

# InteractiveTooltip

General-purpose tooltip used by timestamps and in-content hints.

## Props (`InteractiveTooltipProps`)

| Prop | Notes |
|------|-------|
| `content` | `ReactNode` panel |
| `delay` | default `300` |
| `triggerOnClick` / `triggerOnRightClick` | Non-hover open paths |
| `show` | Controlled visibility |
| `onShow` / `onClose` | Lifecycle callbacks |
| `isInsideParagraph` | `span` wrapper when true |
| `className` | Wrapper modifier |

## Behavior

Renders panel via `createPortal` to `document.body`. Pointer `clientX` / `clientY` is kept in a ref (enter + move) and frozen when the tooltip opens, then placed with `resolveCursorTooltipPosition` (flip/clamp in the usable viewport, including the radio-dock inset). Hidden until that measure succeeds so a stale `{0,0}` panel never flashes. ResizeObserver re-measures if content size changes. On coarse pointers (`hover: none`), favors click/tap patterns. Supports programmatic `closeTooltip` when uncontrolled.

---

**Sources:** `src/app/components/tooltip/InteractiveTooltip.tsx`