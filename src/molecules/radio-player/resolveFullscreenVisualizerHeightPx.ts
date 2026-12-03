export interface ResolveFullscreenVisualizerHeightPxInput {
  playerTopPx: number;
}

export interface ResolveFullscreenVisualizerBottomInsetPxInput {
  playerTopPx: number;
  layoutViewportHeightPx: number;
}

/** Pixel height of the region above the radio player shell — independent of page content / ads flow. */
export function resolveFullscreenVisualizerHeightPx({
  playerTopPx,
}: ResolveFullscreenVisualizerHeightPxInput): number {
  return Math.max(0, Math.floor(playerTopPx));
}

/** Distance from the layout viewport bottom to the dock top — pairs with `top: 0` for a fixed overlay floor. */
export function resolveFullscreenVisualizerBottomInsetPx({
  playerTopPx,
  layoutViewportHeightPx,
}: ResolveFullscreenVisualizerBottomInsetPxInput): number {
  return Math.max(0, Math.ceil(layoutViewportHeightPx - playerTopPx));
}