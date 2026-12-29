---
title: LinkTooltip
description: URL hover preview with cache, extended preview, and optional ctrl-click modal
---

# LinkTooltip

Wraps a link trigger; fetches Open Graph–style preview data through tooltip hooks and renders `TooltipContent` in a portal.

## Props

| Prop | Default |
|------|---------|
| `url` | required |
| `enableExtendedPreview` | `false` |
| `enableCtrlClick` | `false` — enables `TooltipModal` iframe path |
| `cacheDuration` | passed to `useTooltipCache` |
| `isInsideParagraph` | layout wrapper |
| `className` | on trigger |

## Hooks composed

`useTooltipState`, `useTooltipCache`, `useTooltipPosition` (cursor ref), `useTooltipHandlers`; respects `useSession` for authenticated preview endpoints. Pointer coords are preserved across hide/show. After cache clear, `shouldFetchRef` is reset so the next hover can fetch again. Placement waits until the panel has a size so it does not appear at `{0,0}`.

## Modal path

When `enableCtrlClick`, `TooltipModal` portals a controllable iframe preview with fullscreen and control chrome.

---

**Sources:** `src/app/components/tooltip/LinkTooltip.tsx`, `src/app/components/tooltip/TooltipContent.tsx`, `src/app/hooks/useTooltipCache.ts`